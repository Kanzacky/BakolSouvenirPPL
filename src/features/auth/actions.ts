"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

import { hashPassword, verifyPassword } from "./password";
import {
  checkLoginRateLimit,
  resetLoginRateLimit,
} from "./rate-limit";
import {
  createSession,
  deleteExpiredSessions,
  destroySession,
} from "./session";
import { loginSchema, registerSchema, safeNextPath } from "./validation";

export type LoginState = {
  error?: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
};

export type RegisterState = {
  error?: string;
  fieldErrors?: {
    name?: string[];
    email?: string[];
    password?: string[];
    confirmPassword?: string[];
  };
};

async function getRequestMeta() {
  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for");
  const ipAddress =
    forwardedFor?.split(",")[0]?.trim() ??
    requestHeaders.get("x-real-ip") ??
    "unknown";

  return {
    ipAddress: ipAddress.slice(0, 45),
    userAgent: requestHeaders.get("user-agent")?.slice(0, 255),
  };
}

async function signIn(
  formData: FormData,
  requiredRole: "ADMIN" | "CUSTOMER",
  fallbackPath: string,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const meta = await getRequestMeta();
  const rateLimitKey = `${parsed.data.email}:${meta.ipAddress}`;
  const rateLimit = checkLoginRateLimit(rateLimitKey);

  if (!rateLimit.allowed) {
    const minutes = Math.max(
      1,
      Math.ceil((rateLimit.retryAfterMs ?? 0) / 60000),
    );

    return {
      error: `Terlalu banyak percobaan login. Coba lagi dalam ${minutes} menit.`,
    };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: {
      id: true,
      passwordHash: true,
      isActive: true,
      role: true,
    },
  });

  const isValid =
    user?.isActive &&
    (await verifyPassword(parsed.data.password, user.passwordHash));

  if (!isValid) {
    return {
      error: "Email atau password salah.",
    };
  }

  if (user.role !== requiredRole) {
    return {
      error:
        requiredRole === "ADMIN"
          ? "Akun ini bukan akun admin."
          : "Akun admin harus masuk lewat halaman admin.",
    };
  }

  resetLoginRateLimit(rateLimitKey);
  await deleteExpiredSessions();
  await createSession(user.id, meta);
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  redirect(safeNextPath(formData.get("next"), fallbackPath));
}

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  return signIn(formData, "ADMIN", "/admin/produk");
}

export async function loginCustomer(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  return signIn(formData, "CUSTOMER", "/produk");
}

export async function register(
  _previousState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const meta = await getRequestMeta();
  const rateLimitKey = `register:${meta.ipAddress}`;
  const rateLimit = checkLoginRateLimit(rateLimitKey);

  if (!rateLimit.allowed) {
    return {
      error: "Terlalu banyak percobaan pendaftaran. Coba lagi nanti.",
    };
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });

  if (existing) {
    return {
      fieldErrors: { email: ["Email sudah terdaftar. Silakan masuk."] },
    };
  }

  let user: { id: string };

  try {
    user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash: await hashPassword(parsed.data.password),
        role: "CUSTOMER",
      },
      select: { id: true },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return {
        fieldErrors: { email: ["Email sudah terdaftar. Silakan masuk."] },
      };
    }

    throw error;
  }

  resetLoginRateLimit(rateLimitKey);
  await deleteExpiredSessions();
  await createSession(user.id, meta);

  redirect(safeNextPath(formData.get("next"), "/produk"));
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function logoutCustomer() {
  await destroySession();
  redirect("/");
}
