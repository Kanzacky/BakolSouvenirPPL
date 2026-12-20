import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { ChatClient } from "@/components/chat/chat-client";
import { getCurrentUser } from "@/features/auth/dal";
import { getOrCreateConversation, getMyConversation } from "@/features/chat/actions";

export const instant = false;
export const metadata: Metadata = { title: "Live Chat" };

type SearchParams = Promise<{ product?: string }>;

export default async function ChatPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const user = await getCurrentUser();
  const sp = await searchParams;
  const next = sp.product ? `/chat?product=${encodeURIComponent(sp.product)}` : "/chat";
  if (!user || user.role !== "CUSTOMER") redirect(`/login?next=${encodeURIComponent(next)}`);

  const productId = typeof sp.product === "string" ? sp.product : undefined;
  const conversationId = await getOrCreateConversation(productId);
  if (!conversationId) redirect(`/login?next=${encodeURIComponent(next)}`);

  const convo = await getMyConversation();
  const product = convo?.product
    ? {
        id: convo.product.id,
        name: convo.product.name,
        slug: convo.product.slug,
        price: convo.product.price,
        stock: convo.product.stock,
        imageUrl: convo.product.images[0]?.url ?? null,
      }
    : null;

  const messages = (convo?.messages ?? []).map((m) => ({
    id: m.id,
    senderRole: m.senderRole,
    body: m.body,
    createdAt: m.createdAt,
  }));

  return (
    <section className="page-wrap py-10 sm:py-14">
      <div className="mb-6">
        <p className="eyebrow">Layanan</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold text-ink sm:text-5xl">Live Chat</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/60">Tanyakan stok, custom desain, estimasi produksi, atau detail pesanan langsung ke admin toko.</p>
      </div>
      <ChatClient conversationId={conversationId} initialMessages={messages} product={product} />
    </section>
  );
}
