"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/features/auth/dal";
import { prisma } from "@/lib/prisma";

import { createSnapTransaction, isMidtransConfigured } from "./midtrans";
import { checkOrderRateLimit } from "./order-rate-limit";
import {
  createPendingOrder,
  findActiveProductForOrder,
  markOrderFailed,
  saveSnapToken,
  type PendingOrderItem,
} from "./orders";
import { computeOrderAmounts } from "./pricing";
import type { CreateOrderResult } from "./types";
import { flattenFieldErrors, orderSchema, readOrderFormData } from "./validation";

async function getClientIp(): Promise<string> {
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return headerList.get("x-real-ip")?.trim() || "unknown";
}

async function requireCustomer() {
  const user = await getCurrentUser();

  if (!user || user.role !== "CUSTOMER") {
    return null;
  }

  return user;
}

async function rateLimited() {
  const ip = await getClientIp();
  return !checkOrderRateLimit(`order:${ip}`).allowed;
}

// Membuat order PENDING (bisa banyak produk) lalu meminta snap token.
// Harga & total SELALU dihitung ulang di server dari produk di database.
async function placeOrder(args: {
  items: PendingOrderItem[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  purchasedCartIds?: string[];
}): Promise<CreateOrderResult> {
  if (!isMidtransConfigured()) {
    return {
      ok: false,
      error:
        "Pembayaran belum dikonfigurasi. Hubungi pengelola toko atau coba lagi nanti.",
    };
  }

  if (await rateLimited()) {
    return {
      ok: false,
      error: "Terlalu banyak permintaan. Coba lagi sebentar.",
    };
  }

  const grossAmount = args.items.reduce(
    (sum, item) => sum + item.amounts.grossAmount,
    0,
  );

  if (args.items.length === 0 || grossAmount < 1) {
    return { ok: false, error: "Total pembayaran tidak valid." };
  }

  const order = await createPendingOrder({
    items: args.items,
    customerName: args.customerName,
    customerEmail: args.customerEmail,
    customerPhone: args.customerPhone,
  });

  try {
    const snap = await createSnapTransaction({
      orderNumber: order.orderNumber,
      items: args.items,
      grossAmount,
      customerName: args.customerName,
      customerEmail: args.customerEmail,
      customerPhone: args.customerPhone,
    });

    await saveSnapToken(order.id, snap.token, snap.redirectUrl);

    if (args.purchasedCartIds?.length) {
      await prisma.cartItem.deleteMany({
        where: { id: { in: args.purchasedCartIds } },
      });
      revalidatePath("/keranjang");
    }

    return {
      ok: true,
      orderNumber: order.orderNumber,
      accessToken: order.accessToken,
      snapToken: snap.token,
      redirectUrl: snap.redirectUrl,
      grossAmount,
    };
  } catch (error) {
    console.error("[midtrans] gagal membuat transaksi Snap", error);
    await markOrderFailed(order.id).catch(() => undefined);

    return {
      ok: false,
      error:
        "Gagal menghubungi payment gateway. Pesanan belum diproses; coba lagi.",
    };
  }
}

// Checkout beberapa item keranjang sekaligus (gaya Shopee).
export async function checkoutCart(
  cartItemIds: string[],
  customerPhone: string,
): Promise<CreateOrderResult> {
  const user = await requireCustomer();

  if (!user) {
    return {
      ok: false,
      error: "Silakan masuk sebagai pelanggan sebelum memesan.",
      requiresAuth: true,
    };
  }

  if (!Array.isArray(cartItemIds) || cartItemIds.length === 0) {
    return { ok: false, error: "Pilih minimal satu produk untuk checkout." };
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { id: { in: cartItemIds }, userId: user.id },
    include: { product: true },
  });

  if (cartItems.length !== cartItemIds.length) {
    return { ok: false, error: "Ada item keranjang yang tidak ditemukan." };
  }

  const items: PendingOrderItem[] = cartItems.map((entry) => ({
    productId: entry.product.id,
    productName: entry.product.name,
    productSlug: entry.product.slug,
    amounts: computeOrderAmounts(entry.product.price, entry.quantity),
    customText: entry.customText ?? "",
  }));

  return placeOrder({
    items,
    customerName: user.name,
    customerEmail: user.email,
    customerPhone,
    purchasedCartIds: cartItemIds,
  });
}

// Checkout satu produk langsung dari halaman katalog.
export async function createOrderAndSnapToken(
  formData: FormData,
): Promise<CreateOrderResult> {
  const parsed = orderSchema.safeParse(readOrderFormData(formData));

  if (!parsed.success) {
    return {
      ok: false,
      error: "Periksa kembali isian pesanan Anda.",
      fieldErrors: flattenFieldErrors(parsed.error),
    };
  }

  const user = await requireCustomer();

  if (!user) {
    return {
      ok: false,
      error: "Silakan masuk sebagai pelanggan sebelum memesan.",
      requiresAuth: true,
    };
  }

  const product = await findActiveProductForOrder(parsed.data.productId);

  if (!product) {
    return { ok: false, error: "Produk tidak ditemukan atau tidak aktif." };
  }

  // Teks custom disimpan apa adanya (tanpa mengubah harga).
  return placeOrder({
    items: [
      {
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        amounts: computeOrderAmounts(product.price, parsed.data.quantity),
        customText: parsed.data.customText,
      },
    ],
    customerName: user.name,
    customerEmail: user.email,
    customerPhone: parsed.data.customerPhone,
  });
}
