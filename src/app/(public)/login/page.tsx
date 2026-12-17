import type { Metadata } from "next";
import Link from "next/link";

import { LoginForm } from "@/components/auth/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { loginCustomer } from "@/features/auth/actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Masuk",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const query = await searchParams;
  const next = typeof query.next === "string" ? query.next : undefined;
  const registerHref = next
    ? `/register?next=${encodeURIComponent(next)}`
    : "/register";

  return (
    <section className="page-wrap flex min-h-[70vh] items-center justify-center py-12 sm:py-16">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <p className="eyebrow">Akun pelanggan</p>
          <h1 className="mt-3 font-heading text-3xl font-semibold text-ink sm:text-4xl">
            Masuk
          </h1>
          <p className="mt-2 text-sm text-ink/60">
            Masuk untuk memesan dan membayar produk.
          </p>
        </div>

        <Card className="border border-mustard/40">
          <CardHeader>
            <CardTitle className="font-heading text-xl text-ink">
              Masuk ke akun Anda
            </CardTitle>
            <CardDescription>
              Gunakan email dan password yang Anda daftarkan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <LoginForm
              action={loginCustomer}
              next={next}
              emailPlaceholder="email@contoh.com"
            />
            <p className="text-center text-sm text-ink/60">
              Belum punya akun?{" "}
              <Link
                href={registerHref}
                className="font-semibold text-forest hover:underline"
              >
                Daftar
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
