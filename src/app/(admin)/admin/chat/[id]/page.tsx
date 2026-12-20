import { notFound } from "next/navigation";
import { connection } from "next/server";

import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/features/auth/dal";
import { getAdminConversation } from "@/features/chat/actions";
import { AdminChatReply } from "@/components/chat/admin-chat-reply";

export const instant = false;
export const metadata = { title: "Detail Chat" };

export default async function AdminChatDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  await requireAdmin();
  const { id } = await params;
  const convo = await getAdminConversation(id);
  if (!convo) notFound();

  return (
    <div className="space-y-6">
      <PageHeader title={`Chat: ${convo.customer.name}`} description={convo.customer.email} />
      <AdminChatReply
        conversationId={convo.id}
        initialMessages={convo.messages.map((m) => ({ id: m.id, senderRole: m.senderRole, body: m.body, createdAt: m.createdAt }))}
      />
    </div>
  );
}
