import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CartItems } from "@/components/catalog/cart-items";
import { getCurrentUser } from "@/features/auth/dal";
import { getCartItems } from "@/features/cart/actions";

export const instant = false;
export const metadata: Metadata = { title: "Keranjang" };

export default async function CartPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") redirect("/login?next=/keranjang");

  const items = await getCartItems();

  return (
    <section className="page-wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <p className="eyebrow">Belanja</p>
          <h1 className="mt-3 font-heading text-4xl font-semibold text-ink">Keranjang</h1>
        </div>
        {items.length === 0 ? (
          <div className="border border-mustard/40 bg-white p-8 text-center">
            <p className="text-ink/60">Keranjang masih kosong.</p>
            <Link href="/produk" className="button-primary mt-5">Lihat katalog</Link>
          </div>
        ) : (
          <CartItems key={items.map((i) => `${i.id}:${i.quantity}`).join("|")} items={items} />
        )}
      </div>
    </section>
  );
}
