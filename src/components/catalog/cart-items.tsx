"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/lib/format";
import { removeCartItem, updateCartItem } from "@/features/cart/actions";
import { OrderPaymentDialog } from "@/components/catalog/order-payment-dialog";
import { checkoutCart } from "@/features/payment/actions";
import type { PublicProduct } from "@/features/catalog/public-types";

type CartItem = {
  id: string;
  quantity: number;
  customText: string | null;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    images: { url: string; alt: string | null }[];
  };
};

function toPublicProduct(product: CartItem["product"]): PublicProduct {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: "",
    price: product.price,
    primaryImageUrl: product.images[0]?.url ?? null,
    images: product.images.map((image) => ({ ...image, isPrimary: true, sortOrder: 0 })),
    filterGroups: [],
  };
}

export function CartItems({ items }: { items: CartItem[] }) {
  const [cart, setCart] = useState(items);
  const router = useRouter();
  const [checkout, setCheckout] = useState<{ product: PublicProduct; quantity: number; id: string } | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  // Sync selectedIds dengan cart yang masih ada
  useEffect(() => {
    setSelectedIds(new Set(cart.map((item) => item.id)));
  }, [cart]);

  async function changeQuantity(item: CartItem, delta: number) {
    const quantity = Math.max(1, item.quantity + delta);
    setCart((current) => current.map((entry) => entry.id === item.id ? { ...entry, quantity } : entry));
    await updateCartItem(item.id, quantity);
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

  async function handleCheckout() {
    if (selectedIds.size === 0) return;

    const idsArray = Array.from(selectedIds);
    setLoadingCheckout(true);
    try {
      const result = await checkoutCart(idsArray, ""); // phone optional; kosongkan

      if (!result.ok) {
        // Perlu pesan error? abaikan atau fallback.
        return;
      }

      // Buka Midtrans Snap
      try {
        // loadSnapJs client-side; dialog dipicu di sini karena checkoutCart sudah membuat Order+Snap
        // kita gunakan pattern yang sama dengan OrderPaymentDialog tapi tanpa dialog (membuka langsung)
        const { loadSnapJs } = await import("@/lib/snap");
        await loadSnapJs();

        if (!window.snap) {
          throw new Error("snap.js tidak tersedia");
        }

        window.snap.pay(result.snapToken, {
          onSuccess: () => {
            setCheckout(null);
            setSelectedIds(new Set());
            router.push(`/pesanan/${result.orderNumber}?token=${encodeURIComponent(result.accessToken)}`);
          },
          onPending: () => {
            setCheckout(null);
            setSelectedIds(new Set());
            router.push(`/pesanan/${result.orderNumber}?token=${encodeURIComponent(result.accessToken)}`);
          },
          onError: () => {
            // pesan error tampilkan di UI atau fallback redirect
          },
          onClose: () => {
            // pesanan tetap PENDING
          },
        });
      } catch (snapError) {
        console.error("[midtrans] gagal membuka Snap", snapError);
        window.location.href = result.redirectUrl;
      }
    } finally {
      setLoadingCheckout(false);
    }
  }

  return (
    <>
      <div className="space-y-3">
        {cart.map((item) => {
          const isSelected = selectedIds.has(item.id);
          return (
            <div
              key={item.id}
              className={`flex flex-wrap items-center justify-between gap-4 border ${isSelected ? "border-mustard" : "border-mustard/40"} bg-white ${isSelected ? "p-4 bg-cream" : "p-4"} p-4`}
            >
              <div className="min-w-0">
                <Link href={`/produk/${item.product.slug}`} className="font-semibold text-ink hover:text-clay">
                  {item.product.name}
                </Link>
                <p className="text-sm text-ink/60">{formatRupiah(item.product.price)} /pcs</p>
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" onClick={() => changeQuantity(item, -1)} className="size-8 border border-forest/20" aria-label="Kurangi jumlah">−</button>
                  <span className="min-w-8 text-center">{item.quantity}</span>
                  <button type="button" onClick={() => changeQuantity(item, 1)} className="size-8 border border-forest/20" aria-label="Tambah jumlah">+</button>
                </div>
              </div>
              <div className="text-right flex items-baseline">
                <p className="font-semibold text-clay">{formatRupiah(item.product.price * item.quantity)}</p>
                <label className="checkbox checkbox-primary mr-2">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {
                      setSelectedIds((prev) => {
                        const next = new Set(prev);
                        if (next.has(item.id)) {
                          next.delete(item.id);
                        } else {
                          next.add(item.id);
                        }
                        return next;
                      });
                    }}
                  />
                  <span className="text-xs text-forest">Pilih</span>
                </label>
                <button type="button" onClick={() => remove(item)} className="text-xs text-red-600 hover:underline">
                  Hapus
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-mustard/40 pt-4 font-semibold">
        <div>
          <span>Total sementara</span>
          <span>{selectedIds.size} produk</span>
          <span className="font-heading text-2xl text-clay">{formatRupiah(total)}</span>
        </div>
        <div>
          <button
            disabled={selectedIds.size === 0 || loadingCheckout}
            onClick={handleCheckout}
            className="button-primary"
          >
            {loadingCheckout
              ? "Memproses..."
              : selectedIds.size === 1
                ? "Checkout 1 produk"
                : `Checkout ${selectedIds.size} produk`}
          </button>
        </div>
      </div>
      {checkout ? (
        <OrderPaymentDialog
          product={checkout.product}
          initialQuantity={checkout.quantity}
          open
          onOpenChange={(open) => { if (!open) setCheckout(null); }}
        />
      ) : null}
    </>
  );
}
