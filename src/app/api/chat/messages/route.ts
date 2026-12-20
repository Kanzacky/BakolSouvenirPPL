import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/features/auth/dal";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const conversationId = request.nextUrl.searchParams.get("conversationId");
  if (!conversationId) return NextResponse.json({ error: "Missing conversationId" }, { status: 400 });

  const convo = await prisma.chatConversation.findFirst({
    where: { id: conversationId, ...(user.role === "ADMIN" ? {} : { customerUserId: user.id }) },
    select: { id: true },
  });
  if (!convo) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const messages = await prisma.chatMessage.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    take: 200,
    select: { id: true, senderRole: true, body: true, createdAt: true },
  });

  return NextResponse.json({ messages });
}
