import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { ImagePlaceholder } from "@/components/public/image-placeholder";
import { AddToCartButton } from "@/components/catalog/add-to-cart-button";
import { formatRupiah } from "@/features/catalog/service";
import type { PublicProduct } from "@/features/catalog/public-types";

export function ProductCard({ product }: { product: PublicProduct }) {
  const tags =
    product.filterGroups.find((group) => group.key === "tag")?.options ?? [];
  const primaryTag = tags[0];
  const categoryLabel = primaryTag?.label ?? "Produk";

  return (
    <article className="catalog-product-card group flex h-full flex-col">
      <Link href={`/produk/${product.slug}`} className="block">
        <div className="product-image">
          {product.primaryImageUrl ? (
            <img src={product.primaryImageUrl} alt={product.name} loading="lazy" />
          ) : (
            <ImagePlaceholder
              className="h-full w-full"
              label={`Contoh produk ${product.name}`}
              compact
            />
          )}
          {primaryTag ? <span className="product-badge">{primaryTag.label}</span> : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link href={`/produk/${product.slug}`} className="block">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-forest/75">
            {categoryLabel}
          </p>
          <h3 className="mt-2 font-heading text-xl font-semibold leading-snug text-ink group-hover:text-clay">
            {product.name}
          </h3>
        </Link>

        <p className="mt-2 text-lg font-bold text-ink">
          {formatRupiah(product.price)}{" "}
          <span className="text-xs font-medium text-ink/55">/pcs</span>
        </p>

        <div className="mt-4 space-y-2">
          {product.stock > 0 ? (
            <Link
              href={`/checkout?productId=${encodeURIComponent(product.id)}&qty=1`}
              className="flex w-full items-center justify-center gap-2 border border-forest/20 py-2.5 text-xs font-bold text-forest hover:border-forest hover:bg-forest hover:text-white"
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              Beli sekarang
            </Link>
          ) : (
            <span className="flex w-full items-center justify-center gap-2 border border-forest/10 py-2.5 text-xs font-bold text-ink/40">
              Stok habis
            </span>
          )}
          <AddToCartButton productId={product.id} stock={product.stock} />
        </div>
      </div>
    </article>
  );
}
