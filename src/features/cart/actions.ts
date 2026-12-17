"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/features/auth/dal";

export async function addToCart(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") {
    return { ok: false, error: "Silakan login terlebih dahulu." };
  }

  const productId = formData.get("productId")?.toString();
  const quantity = Number(formData.get("quantity") || 1);
  const customText = formData.get("customText")?.toString() || null;

  if (!productId) {
    return { ok: false, error: "Produk tidak valid." };
  }

  const product = await prisma.product.findUnique({
    where: { id: productId, status: "ACTIVE" },
  });

  if (!product) {
    return { ok: false, error: "Produk tidak ditemukan atau tidak aktif." };
  }

  await prisma.cartItem.upsert({
    where: {
      userId_productId: {
        userId: user.id,
        productId,
      },
    },
    update: {
      quantity: { increment: quantity },
      customText: customText || undefined,
    },
    create: {
      userId: user.id,
      productId,
      quantity,
      customText,
    },
  });

  revalidatePath("/keranjang");
  return { ok: true };
}

export async function getCartItems() {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") {
    return [];
  }

  return prisma.cartItem.findMany({
    where: { userId: user.id },
    include: {
      product: {
        include: {
          images: {
            where: { isPrimary: true },
            take: 1,
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function removeCartItem(cartItemId: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") return;

  await prisma.cartItem.deleteMany({ where: { id: cartItemId, userId: user.id } });
  revalidatePath("/keranjang");
}

export async function updateCartItem(cartItemId: string, quantity: number, customText?: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") {
    return { ok: false, error: "Silakan login terlebih dahulu." };
  }

  await prisma.cartItem.update({
    where: { id: cartItemId, userId: user.id },
    data: { quantity, customText: customText ?? undefined },
  });

  revalidatePath("/keranjang");
  return { ok: true };
}

