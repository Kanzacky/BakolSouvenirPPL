"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";

import { sendAdminMessage } from "@/features/chat/actions";

type Msg = { id: string; senderRole: "CUSTOMER" | "ADMIN"; body: string; createdAt: string | Date };

export function AdminChatReply({ conversationId, initialMessages }: { conversationId: string; initialMessages: Msg[] }) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [text, setText] = useState("");
  const [pending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);
  const tempIdRef = useRef(0);
  const router = useRouter();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length]);

  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const res = await fetch(`/api/chat/messages?conversationId=${encodeURIComponent(conversationId)}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { messages?: Msg[] };
        if (data.messages) setMessages(data.messages);
      } catch {}
    }, 3000);
    return () => clearInterval(t);
  }, [conversationId]);

  function send() {
    const value = text.trim();
    if (!value || pending) return;
    setText("");
    tempIdRef.current += 1;
    const optimistic: Msg = { id: `tmp-${tempIdRef.current}`, senderRole: "ADMIN", body: value, createdAt: new Date().toISOString() };
    setMessages((m) => [...m, optimistic]);
    startTransition(async () => {
      const r = await sendAdminMessage(conversationId, value);
      if (!r.ok) {
        setMessages((m) => m.filter((x) => x.id !== optimistic.id));
        setText(value);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="border bg-card">
      <div className="max-h-[60vh] space-y-3 overflow-y-auto bg-muted/20 p-5">
        {messages.map((m) => {
          const mine = m.senderRole === "ADMIN";
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] px-4 py-3 text-sm ${mine ? "bg-[#12544f] text-white" : "border bg-white text-foreground"}`}>
                <p className="whitespace-pre-wrap">{m.body}</p>
                <p className={`mt-1 text-[11px] ${mine ? "text-white/70" : "text-muted-foreground"}`}>{new Date(m.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form className="flex gap-2 border-t p-4" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Balas pesan..." className="min-w-0 flex-1 border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-ring" maxLength={2000} />
        <button type="submit" disabled={pending || !text.trim()} className="inline-flex items-center gap-2 bg-[#12544f] px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          <Send className="size-4" /> Kirim
        </button>
      </form>
    </div>
  );
}
