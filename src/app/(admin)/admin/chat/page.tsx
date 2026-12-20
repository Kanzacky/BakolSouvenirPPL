import Link from "next/link";
import { connection } from "next/server";

import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/features/auth/dal";
import { listAdminConversations } from "@/features/chat/actions";

export const instant = false;
export const metadata = { title: "Chat" };

export default async function AdminChatPage() {
  await connection();
  await requireAdmin();
  const conversations = await listAdminConversations();

  return (
    <div className="space-y-6">
      <PageHeader title="Live Chat" description="Percakapan pelanggan dengan admin toko." />
      <div className="border bg-card">
        {conversations.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">Belum ada percakapan.</p>
        ) : (
          <div className="divide-y">
            {conversations.map((c) => {
              const last = c.messages[0];
              return (
                <Link key={c.id} href={`/admin/chat/${c.id}`} className="block px-5 py-4 hover:bg-muted/30">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{c.customer.name}</p>
                      <p className="text-xs text-muted-foreground">{c.customer.email}{c.product ? ` · ${c.product.name}` : ""}</p>
                      <p className="mt-1 truncate text-sm text-muted-foreground">{last?.body ?? "(belum ada pesan)"}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">{new Date(c.lastMessageAt).toLocaleString("id-ID")}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
