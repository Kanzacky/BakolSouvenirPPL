import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { CheckoutForm } from "@/components/catalog/checkout-form";
import { getCurrentUser } from "@/features/auth/dal";
import { prisma } from "@/lib/prisma";
import { computeOrderAmounts } from "@/features/payment/pricing";

export const instant = false;
export const metadata: Metadata = { title: "Checkout" };

type SearchParams = Promise<{ productId?: string; qty?: string; items?: string | string[] }>;

export default async function CheckoutPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const user = await getCurrentUser();
  const sp = await searchParams;

  const rawItems = sp.items;
  const itemIds = (Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : []).filter(Boolean);
  const productId = typeof sp.productId === "string" ? sp.productId : "";
  const qty = Math.max(1, Math.floor(Number(sp.qty || 1)));

  const nextPath = productId
    ? `/checkout?productId=${encodeURIComponent(productId)}&qty=${qty}`
    : itemIds.length
      ? `/checkout?${itemIds.map((id) => `items=${encodeURIComponent(id)}`).join("&")}`
      : "/checkout";

  if (!user || user.role !== "CUSTOMER") {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  let mode: "cart" | "single" | null = null;
  let lineItems: Array<{
    key: string;
    productId: string;
    name: string;
    slug: string;
    price: number;
    quantity: number;
    stock: number;
    imageUrl: string | null;
    customText: string;
  }> = [];

  if (itemIds.length > 0) {
    mode = "cart";
    const cartItems = await prisma.cartItem.findMany({
      where: { id: { in: itemIds }, userId: user.id },
      include: { product: { include: { images: { where: { isPrimary: true }, take: 1 } } } },
    });
    // preserve requested order
    const byId = new Map(cartItems.map((c) => [c.id, c]));
    lineItems = itemIds.flatMap((id) => {
      const c = byId.get(id);
      if (!c) return [];
      return [{
        key: c.id,
        productId: c.product.id,
        name: c.product.name,
        slug: c.product.slug,
        price: c.product.price,
        quantity: c.quantity,
        stock: c.product.stock,
        imageUrl: c.product.images[0]?.url ?? null,
        customText: c.customText ?? "",
      }];
    });
  } else if (productId) {
    mode = "single";
    const product = await prisma.product.findUnique({
      where: { id: productId, status: "ACTIVE" },
      include: { images: { where: { isPrimary: true }, take: 1 } },
    });
    if (product) {
      lineItems = [{
        key: product.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        quantity: Math.min(qty, Math.max(product.stock, 1)),
        stock: product.stock,
        imageUrl: product.images[0]?.url ?? null,
        customText: "",
      }];
    }
  }

  const summary = lineItems.reduce(
    (acc, item) => {
      const a = computeOrderAmounts(item.price, item.quantity);
      acc.subtotal += a.subtotal;
      acc.discountAmount += a.discountAmount;
      acc.grossAmount += a.grossAmount;
      return acc;
    },
    { subtotal: 0, discountAmount: 0, grossAmount: 0 },
  );

  return (
    <section className="page-wrap py-10 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="eyebrow">Checkout</p>
          <h1 className="mt-3 font-heading text-4xl font-semibold text-ink sm:text-5xl">Checkout</h1>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-ink/60">
            <Link href="/keranjang" className="hover:text-forest">Keranjang</Link>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-ink">Detail pemesan</span>
            <span aria-hidden="true">/</span>
            <span>Pembayaran Midtrans</span>
          </div>
        </div>

        {lineItems.length === 0 ? (
          <div className="border border-mustard/40 bg-white p-8 text-center">
            <p className="text-ink/65">Tidak ada produk untuk di-checkout.</p>
            <Link href="/produk" className="button-primary mt-5">Lihat katalog</Link>
          </div>
        ) : (
          <CheckoutForm
            mode={mode ?? "single"}
            items={lineItems}
            summary={summary}
            defaultRecipientName={user.name}
            defaultEmail={user.email}
            defaultPhone={""}
          />
        )}
      </div>
    </section>
  );
}
