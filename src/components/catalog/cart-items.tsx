"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";

import { formatRupiah } from "@/lib/format";
import { removeCartItem, updateCartItem } from "@/features/cart/actions";
import { computeOrderAmounts } from "@/features/payment/pricing";

type CartItem = {
  id: string;
  quantity: number;
  customText: string | null;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    stock: number;
    images: { url: string; alt: string | null }[];
  };
};

export function CartItems({ items }: { items: CartItem[] }) {
  const [cart, setCart] = useState(items);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set(items.map((i) => i.id)));

  const selectedItems = useMemo(() => cart.filter((i) => selectedIds.has(i.id)), [cart, selectedIds]);
  const subtotal = selectedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountAmount = selectedItems.reduce((sum, item) => {
    const a = computeOrderAmounts(item.product.price, item.quantity);
    return sum + a.discountAmount;
  }, 0);
  const total = subtotal - discountAmount;

  async function changeQuantity(item: CartItem, delta: number) {
    const next = Math.max(1, Math.min(item.product.stock || 1, item.quantity + delta));
    setCart((current) => current.map((entry) => (entry.id === item.id ? { ...entry, quantity: next } : entry)));
    await updateCartItem(item.id, next);
  }

  async function remove(item: CartItem) {
    await removeCartItem(item.id);
    setCart((current) => current.filter((entry) => entry.id !== item.id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(item.id);
      return next;
    });
  }

  function toggle(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const checkoutHref = selectedItems.length
    ? `/checkout?${selectedItems.map((i) => `items=${encodeURIComponent(i.id)}`).join("&")}`
    : "/checkout";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div>
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-sm text-ink/60">
            Belum siap checkout?{" "}
            <Link href="/produk" className="font-medium text-forest underline underline-offset-4 hover:text-clay">
              Lanjut belanja
            </Link>
          </p>
          <p className="text-sm text-ink/55">{cart.length} item</p>
        </div>

        <div className="space-y-4">
          {cart.map((item) => {
            const isSelected = selectedIds.has(item.id);
            const outOfStock = item.product.stock <= 0;
            const overStock = item.quantity > item.product.stock;
            return (
              <div key={item.id} className={`flex gap-4 border bg-white p-4 ${isSelected ? "border-forest/35" : "border-mustard/35"}`}>
                <label className="flex items-start pt-1">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggle(item.id)}
                    aria-label={`Pilih ${item.product.name}`}
                    className="size-4 accent-forest"
                  />
                </label>

                <div className="h-28 w-24 shrink-0 overflow-hidden bg-sand/40">
                  {item.product.images[0]?.url ? (
                    <img src={item.product.images[0].url} alt={item.product.images[0].alt ?? item.product.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-ink/35">Produk</div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/produk/${item.product.slug}`} className="font-heading text-lg font-semibold text-ink hover:text-clay">
                        {item.product.name}
                      </Link>
                      <p className="mt-1 text-sm text-ink/55">{formatRupiah(item.product.price)} / pcs</p>
                      {outOfStock ? <p className="mt-1 text-xs font-medium text-red-600">Stok habis</p> : null}
                      {overStock && !outOfStock ? <p className="mt-1 text-xs font-medium text-amber-700">Jumlah melebihi stok ({item.product.stock})</p> : null}
                    </div>
                    <p className="shrink-0 font-heading text-xl font-semibold text-clay">
                      {formatRupiah(item.product.price * item.quantity)}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                    <div className="flex items-center border border-forest/20">
                      <button type="button" onClick={() => changeQuantity(item, -1)} className="grid size-9 place-items-center text-ink/70 hover:bg-cream disabled:opacity-40" aria-label="Kurangi jumlah" disabled={item.quantity <= 1}>
                        <Minus className="size-4" />
                      </button>
                      <span className="min-w-10 text-center text-sm font-medium">{item.quantity}</span>
                      <button type="button" onClick={() => changeQuantity(item, 1)} className="grid size-9 place-items-center text-ink/70 hover:bg-cream disabled:opacity-40" aria-label="Tambah jumlah" disabled={item.quantity >= item.product.stock}>
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <button type="button" onClick={() => remove(item)} className="inline-flex items-center gap-1 text-sm text-ink/55 underline underline-offset-4 hover:text-red-600">
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <aside className="border border-mustard/40 bg-white p-6 lg:sticky lg:top-28">
        <h2 className="font-heading text-2xl font-semibold text-ink">Ringkasan Pesanan</h2>
        <div className="mt-6 space-y-4 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-ink/70">Subtotal</span>
            <span className="font-medium text-ink">{formatRupiah(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-ink/70">Diskon kuantitas</span>
            <span className="font-medium text-ink">{discountAmount > 0 ? `- ${formatRupiah(discountAmount)}` : "-"}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-ink/70">Pengiriman</span>
            <span className="text-right text-ink/55">Dikonfirmasi via WhatsApp</span>
          </div>
          <div className="border-t border-mustard/30 pt-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-medium text-ink">Total</span>
              <span className="font-heading text-2xl font-semibold text-clay">{formatRupiah(total)}</span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs leading-5 text-ink/50">
          {selectedItems.length} produk dipilih. Harga final dihitung ulang di server.
        </p>

        {selectedItems.length > 0 ? (
          <Link href={checkoutHref} className="button-primary mt-6 w-full justify-center">
            Lanjut ke checkout
          </Link>
        ) : (
          <button type="button" disabled className="button-primary mt-6 w-full justify-center opacity-50">
            Pilih produk dulu
          </button>
        )}
      </aside>
    </div>
  );
}
