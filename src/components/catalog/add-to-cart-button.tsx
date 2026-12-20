"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";

import { addToCart } from "@/features/cart/actions";

export function AddToCartButton({ productId, stock = 0 }: { productId: string; stock?: number }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const outOfStock = stock <= 0;

  async function handleAdd() {
    if (outOfStock || pending) return;
    setPending(true);
    const formData = new FormData();
    formData.set("productId", productId);
    formData.set("quantity", "1");
    const result = await addToCart(formData);
    setMessage(result.ok ? "Ditambahkan ke keranjang" : (result.error ?? "Gagal"));
    setPending(false);
  }

  return (
    <div className="flex-1">
      <button
        type="button"
        onClick={handleAdd}
        disabled={outOfStock || pending}
        className="button-secondary w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ShoppingCart className="size-4" aria-hidden="true" />
        {outOfStock ? "Stok habis" : pending ? "Menambahkan..." : "Masuk keranjang"}
      </button>
      {message ? <p className="mt-1 text-center text-xs text-ink/60">{message}</p> : null}
    </div>
  );
}
