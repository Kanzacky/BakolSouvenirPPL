"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Send, Store } from "lucide-react";
import { useRouter } from "next/navigation";

import { sendCustomerMessage } from "@/features/chat/actions";
import { formatRupiah } from "@/lib/format";

type Msg = { id: string; senderRole: "CUSTOMER" | "ADMIN"; body: string; createdAt: string | Date };
type Product = { id: string; name: string; slug: string; price: number; stock: number; imageUrl: string | null } | null;

const quickReplies = ["Tanya minimum pesanan", "Cek waktu produksi", "Minta penawaran"];

export function ChatClient({
  conversationId,
  initialMessages,
  product,
}: {
  conversationId: string;
  initialMessages: Msg[];
  product: Product;
}) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [text, setText] = useState("");
  const [pending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);
  const tempIdRef = useRef(0);
  const router = useRouter();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length]);

  // Polling realtime (3s) - sederhana dan stabil untuk 1 deployment Node.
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

  function send(body: string) {
    const value = body.trim();
    if (!value || pending) return;
    setText("");
    tempIdRef.current += 1;
    const optimistic: Msg = { id: `tmp-${tempIdRef.current}`, senderRole: "CUSTOMER", body: value, createdAt: new Date().toISOString() };
    setMessages((m) => [...m, optimistic]);
    startTransition(async () => {
      const r = await sendCustomerMessage(conversationId, value);
      if (!r.ok) {
        setMessages((m) => m.filter((x) => x.id !== optimistic.id));
        setText(value);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="grid border border-mustard/40 bg-white lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-h-[70vh] flex-col border-b border-mustard/30 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-4 border-b border-mustard/30 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center bg-cream text-forest"><Store className="size-5" /></div>
            <div>
              <p className="font-heading text-lg font-semibold text-ink">Admin Toko</p>
              <p className="flex items-center gap-2 text-xs text-ink/55"><span className="inline-block size-2 rounded-full bg-green-500" />Online</p>
            </div>
          </div>
          <Link href="/produk" className="button-secondary !min-h-10 !px-4 !py-2 text-xs">Lihat Katalog</Link>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-[#f8f7f5] px-5 py-5">
          <div className="flex items-center gap-3 text-xs text-ink/45">
            <div className="h-px flex-1 bg-mustard/30" /><span>Hari ini</span><div className="h-px flex-1 bg-mustard/30" />
          </div>
          {messages.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink/50">Mulai percakapan dengan admin toko.</p>
          ) : null}
          {messages.map((m) => {
            const mine = m.senderRole === "CUSTOMER";
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] px-4 py-3 text-sm leading-6 ${mine ? "bg-forest text-white" : "border border-mustard/30 bg-white text-ink"}`}>
                  <p className="whitespace-pre-wrap">{m.body}</p>
                  <p className={`mt-1 text-[11px] ${mine ? "text-white/70" : "text-ink/45"}`}>
                    {new Date(m.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-mustard/30 p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {quickReplies.map((q) => (
              <button key={q} type="button" onClick={() => send(q)} className="border border-mustard/40 px-3 py-1.5 text-xs text-ink/70 hover:border-forest hover:text-forest">
                {q}
              </button>
            ))}
          </div>
          <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Tulis pesan ke toko..." className="min-w-0 flex-1 border border-forest/20 bg-[#f8f7f5] px-4 py-3 text-sm text-ink outline-none focus:border-forest" maxLength={2000} />
            <button type="submit" disabled={pending || !text.trim()} className="inline-flex items-center gap-2 bg-forest px-4 py-3 text-sm font-semibold text-white hover:bg-clay disabled:opacity-50">
              <Send className="size-4" /> Kirim
            </button>
          </form>
        </div>
      </div>

      <aside className="p-5">
        <h2 className="font-heading text-xl font-semibold text-ink">Produk yang dibahas</h2>
        {product ? (
          <div className="mt-4 space-y-4">
            <div className="flex gap-3">
              <div className="h-20 w-20 shrink-0 overflow-hidden bg-sand/40">
                {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" /> : null}
              </div>
              <div className="min-w-0">
                <p className="font-heading text-lg font-semibold leading-snug text-ink">{product.name}</p>
                <p className="mt-1 text-sm font-semibold text-clay">{formatRupiah(product.price)}</p>
                <p className="mt-1 text-xs text-ink/55">Stok: {product.stock}</p>
              </div>
            </div>
            <Link href={`/produk/${product.slug}`} className="button-secondary w-full justify-center">Lihat produk</Link>
          </div>
        ) : (
          <p className="mt-4 text-sm leading-6 text-ink/55">Pilih produk dari katalog lalu buka chat untuk menanyakan detail pesanan.</p>
        )}

        <div className="mt-6 border-t border-mustard/30 pt-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest">Info layanan</p>
          <ul className="mt-3 space-y-2 text-sm text-ink/65">
            <li>Minimal pesanan tergantung produk.</li>
            <li>Produksi 5-7 hari kerja setelah desain disetujui.</li>
            <li>Kirim referensi/logo via WhatsApp admin setelah chat.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
