"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireAdmin } from "@/features/auth/dal";

export async function getOrCreateConversation(productId?: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") return null;

  const existing = await prisma.chatConversation.findFirst({
    where: { customerUserId: user.id, status: "OPEN" },
    orderBy: { updatedAt: "desc" },
  });
  if (existing) {
    if (productId && existing.productId !== productId) {
      await prisma.chatConversation.update({ where: { id: existing.id }, data: { productId } }).catch(() => undefined);
    }
    return existing.id;
  }

  const created = await prisma.chatConversation.create({
    data: { customerUserId: user.id, productId: productId || null },
  });
  return created.id;
}

export async function getMyConversation() {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") return null;
  const convo = await prisma.chatConversation.findFirst({
    where: { customerUserId: user.id, status: "OPEN" },
    orderBy: { updatedAt: "desc" },
    include: {
      product: { select: { id: true, name: true, slug: true, price: true, stock: true, images: { where: { isPrimary: true }, take: 1, select: { url: true } } } },
      messages: { orderBy: { createdAt: "asc" }, take: 100 },
    },
  });
  return convo;
}

export async function sendCustomerMessage(conversationId: string, body: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") return { ok: false, error: "Unauthorized" };
  const text = body.trim();
  if (!text) return { ok: false, error: "Pesan kosong." };
  if (text.length > 2000) return { ok: false, error: "Pesan terlalu panjang." };

  const convo = await prisma.chatConversation.findFirst({ where: { id: conversationId, customerUserId: user.id } });
  if (!convo) return { ok: false, error: "Percakapan tidak ditemukan." };

  await prisma.chatMessage.create({
    data: { conversationId, senderId: user.id, senderRole: "CUSTOMER", body: text },
  });
  await prisma.chatConversation.update({ where: { id: conversationId }, data: { lastMessageAt: new Date() } });
  return { ok: true };
}

export async function listMessages(conversationId: string) {
  const user = await getCurrentUser();
  if (!user) return [];
  const convo = await prisma.chatConversation.findFirst({
    where: { id: conversationId, ...(user.role === "ADMIN" ? {} : { customerUserId: user.id }) },
    select: { id: true },
  });
  if (!convo) return [];
  return prisma.chatMessage.findMany({ where: { conversationId }, orderBy: { createdAt: "asc" }, take: 200 });
}

export async function listAdminConversations() {
  await requireAdmin();
  return prisma.chatConversation.findMany({
    orderBy: { lastMessageAt: "desc" },
    take: 50,
    include: {
      customer: { select: { name: true, email: true } },
      product: { select: { name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
}

export async function getAdminConversation(id: string) {
  await requireAdmin();
  return prisma.chatConversation.findUnique({
    where: { id },
    include: {
      customer: { select: { name: true, email: true } },
      product: { select: { id: true, name: true, slug: true, price: true, stock: true, images: { where: { isPrimary: true }, take: 1, select: { url: true } } } },
      messages: { orderBy: { createdAt: "asc" }, take: 200 },
    },
  });
}

export async function sendAdminMessage(conversationId: string, body: string) {
  const admin = await requireAdmin();
  const text = body.trim();
  if (!text) return { ok: false, error: "Pesan kosong." };
  const convo = await prisma.chatConversation.findUnique({ where: { id: conversationId } });
  if (!convo) return { ok: false, error: "Percakapan tidak ditemukan." };
  await prisma.chatMessage.create({ data: { conversationId, senderId: admin.id, senderRole: "ADMIN", body: text } });
  await prisma.chatConversation.update({ where: { id: conversationId }, data: { lastMessageAt: new Date(), adminUserId: admin.id } });
  revalidatePath("/admin/chat");
  return { ok: true };
}
