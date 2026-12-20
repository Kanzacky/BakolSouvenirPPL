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
  const quantity = Math.max(1, Math.floor(Number(formData.get("quantity") || 1)));
  const customText = formData.get("customText")?.toString() || null;

  if (!productId) {
    return { ok: false, error: "Produk tidak valid." };
  }

  const product = await prisma.product.findUnique({
    where: { id: productId, status: "ACTIVE" },
    select: { id: true, stock: true },
  });

  if (!product) {
    return { ok: false, error: "Produk tidak ditemukan atau tidak aktif." };
  }
  if (product.stock <= 0) {
    return { ok: false, error: "Stok produk habis." };
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
    select: { quantity: true },
  });
  const nextQty = Math.min(product.stock, (existing?.quantity ?? 0) + quantity);
  if (nextQty <= 0) return { ok: false, error: "Stok tidak mencukupi." };

  await prisma.cartItem.upsert({
    where: { userId_productId: { userId: user.id, productId } },
    update: { quantity: nextQty, customText: customText || undefined },
    create: { userId: user.id, productId, quantity: Math.min(quantity, product.stock), customText },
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

  const item = await prisma.cartItem.findFirst({
    where: { id: cartItemId, userId: user.id },
    include: { product: { select: { stock: true } } },
  });
  if (!item) return { ok: false, error: "Item tidak ditemukan." };

  const nextQty = Math.max(1, Math.min(Math.floor(quantity), item.product.stock || 1));
  await prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity: nextQty, customText: customText ?? undefined },
  });

  revalidatePath("/keranjang");
  return { ok: true, quantity: nextQty };
}

