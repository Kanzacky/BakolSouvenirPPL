import "server-only";

import { prisma } from "@/lib/prisma";

import { generateOrderAccessToken, generateOrderNumber } from "./order-number";
import type { OrderAmounts } from "./pricing";
import type { AdminOrderRow, OrderStatusView } from "./types";

export async function findActiveProductForOrder(productId: string) {
  return prisma.product.findFirst({
    where: { id: productId, status: "ACTIVE" },
    select: { id: true, name: true, slug: true, price: true },
  });
}

export type PendingOrderItem = {
  productId: string;
  productName: string;
  productSlug: string;
  amounts: OrderAmounts;
  customText: string;
};

export async function createPendingOrder(input: {
  items: PendingOrderItem[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}) {
  const orderNumber = generateOrderNumber();
  const accessToken = generateOrderAccessToken();
  const first = input.items[0];
  const grossAmount = input.items.reduce(
    (sum, item) => sum + item.amounts.grossAmount,
    0,
  );
  const subtotal = input.items.reduce(
    (sum, item) => sum + item.amounts.subtotal,
    0,
  );
  const discountAmount = input.items.reduce(
    (sum, item) => sum + item.amounts.discountAmount,
    0,
  );

  return prisma.order.create({
    data: {
      orderNumber,
      accessToken,
      status: "PENDING",
      currency: "IDR",
      // Kolom lama menyimpan snapshot produk pertama; rincian lengkap di items.
      productId: first.productId,
      productName: first.productName,
      productSlug: first.productSlug,
      unitPrice: first.amounts.unitPrice,
      quantity: first.amounts.quantity,
      subtotal,
      discountAmount,
      grossAmount,
      customText: first.customText || null,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      items: {
        create: input.items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          productSlug: item.productSlug,
          unitPrice: item.amounts.unitPrice,
          quantity: item.amounts.quantity,
          subtotal: item.amounts.subtotal,
          discountAmount: item.amounts.discountAmount,
          grossAmount: item.amounts.grossAmount,
          customText: item.customText || null,
        })),
      },
    },
  });
}

export async function saveSnapToken(
  orderId: string,
  snapToken: string,
  redirectUrl: string,
) {
  await prisma.order.update({
    where: { id: orderId },
    data: { snapToken, redirectUrl },
  });
}

export async function markOrderFailed(orderId: string) {
  await prisma.order.update({
    where: { id: orderId },
    data: { status: "FAILED" },
  });
}

export async function getOrderByNumber(
  orderNumber: string,
  accessToken: string,
): Promise<OrderStatusView | null> {
  if (!accessToken) {
    return null;
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
  });

  if (!order || order.accessToken !== accessToken) {
    return null;
  }

  return {
    orderNumber: order.orderNumber,
    status: order.status,
    productName: order.productName,
    productSlug: order.productSlug,
    unitPrice: order.unitPrice,
    quantity: order.quantity,
    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    grossAmount: order.grossAmount,
    currency: order.currency,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    customText: order.customText,
    midtransPaymentType: order.midtransPaymentType,
    paidAt: order.paidAt,
    createdAt: order.createdAt,
  };
}

export async function listAdminOrders(): Promise<AdminOrderRow[]> {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    productName: order.productName,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    grossAmount: order.grossAmount,
    midtransPaymentType: order.midtransPaymentType,
    paidAt: order.paidAt,
    createdAt: order.createdAt,
  }));
}

export async function getAdminOrderById(id: string) {
  return prisma.order.findUnique({ where: { id } });
}
