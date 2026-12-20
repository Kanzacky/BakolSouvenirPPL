import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { MessageCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/features/auth/dal";
import { listCustomerOrders } from "@/features/payment/orders";
import { ORDER_STATUS_LABEL } from "@/features/payment/types";
import { formatDateTime, formatRupiah } from "@/lib/format";

export const instant = false;
export const metadata: Metadata = { title: "Riwayat Pesanan" };

function statusVariant(status: string) {
  if (status === "PAID") return "bg-forest text-white hover:bg-forest";
  if (status === "FAILED" || status === "CANCELLED" || status === "EXPIRED") return "bg-red-100 text-red-700 hover:bg-red-100";
  return "bg-cream text-ink hover:bg-cream";
}

export default async function PesananHistoryPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") redirect("/login?next=/pesanan");

  const orders = await listCustomerOrders(user.email);

  return (
    <section className="page-wrap py-10 sm:py-14">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <p className="eyebrow">Akun</p>
          <h1 className="mt-3 font-heading text-4xl font-semibold text-ink">Riwayat Pesanan</h1>
          <p className="mt-2 text-sm text-ink/60">Daftar pesanan Anda. Klik chat pada produk untuk bertanya sesuai konteks produk.</p>
        </div>

        {orders.length === 0 ? (
          <div className="border border-mustard/40 bg-white p-8 text-center">
            <p className="text-ink/60">Belum ada pesanan.</p>
            <Link href="/produk" className="button-primary mt-5">Mulai belanja</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="border border-mustard/40 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-clay">Pesanan</p>
                    <p className="mt-1 font-semibold text-ink">{order.orderNumber}</p>
                    <p className="mt-1 text-xs text-ink/55">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <Badge className={statusVariant(order.status)}>{ORDER_STATUS_LABEL[order.status] ?? order.status}</Badge>
                    <p className="mt-2 font-heading text-xl font-semibold text-clay">{formatRupiah(order.grossAmount)}</p>
                  </div>
                </div>

                <div className="mt-4 divide-y divide-mustard/20 border-t border-mustard/20">
                  {(order.items.length > 0 ? order.items : [{ id: order.id, productId: order.productId, productName: order.productName, productSlug: order.productSlug, quantity: order.quantity, grossAmount: order.grossAmount }]).map((item) => (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="font-medium text-ink">{item.productName}</p>
                        <p className="text-sm text-ink/55">{item.quantity} pcs · {formatRupiah(item.grossAmount)}</p>
                      </div>
                      {item.productId ? (
                        <Link
                          href={`/chat?product=${encodeURIComponent(item.productId)}`}
                          className="inline-flex items-center gap-2 border border-forest/20 px-3 py-2 text-xs font-semibold text-forest hover:border-forest hover:bg-forest hover:text-white"
                        >
                          <MessageCircle className="size-4" aria-hidden="true" />
                          Chat produk ini
                        </Link>
                      ) : null}
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href={`/pesanan/${order.orderNumber}?token=${encodeURIComponent(order.accessToken)}`} className="button-secondary !min-h-10 !px-4 !py-2 text-sm">
                    Lihat detail
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
