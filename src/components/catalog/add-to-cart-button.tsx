"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";

import { addToCart } from "@/features/cart/actions";

export function AddToCartButton({ productId }: { productId: string }) {
  const [message, setMessage] = useState<string | null>(null);

  async function handleAdd() {
    const formData = new FormData();
    formData.set("productId", productId);
    formData.set("quantity", "1");
    const result = await addToCart(formData);
    setMessage(result.ok ? "Ditambahkan" : (result.error ?? "Gagal"));
  }

  return (
    <div className="flex-1">
      <button type="button" onClick={handleAdd} className="button-secondary w-full justify-center">
        <ShoppingCart className="size-4" aria-hidden="true" />
        Masuk keranjang
      </button>
      {message ? <p className="mt-1 text-center text-xs text-ink/60">{message}</p> : null}
    </div>
  );
}
