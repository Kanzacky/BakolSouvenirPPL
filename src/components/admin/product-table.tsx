import Link from "next/link";
import { PackageOpen } from "lucide-react";

import { ProductRowActions } from "@/components/admin/product-row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime, formatRupiah } from "@/features/catalog/service";
import type { AdminProductRow, AdminProductStatus } from "@/features/catalog/types";

const statusLabel: Record<AdminProductStatus, string> = {
  DRAFT: "Draft",
  ACTIVE: "Aktif",
  ARCHIVED: "Diarsipkan",
};

const statusClass: Record<AdminProductStatus, string> = {
  DRAFT: "bg-[#f7f3ec] text-[#092328] ring-1 ring-inset ring-[#d8d2c6]",
  ACTIVE: "bg-[#e0ebe1] text-[#12544f]",
  ARCHIVED: "bg-[#ece5dd] text-[#1a4241]",
};

const statusDotClass: Record<AdminProductStatus, string> = {
  DRAFT: "bg-[#d8d2c6]",
  ACTIVE: "bg-[#2a835f]",
  ARCHIVED: "bg-[#1a4241]",
};

export function ProductTable({ products }: { products: AdminProductRow[] }) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-6">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageOpen aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Belum ada produk yang cocok</EmptyTitle>
            <EmptyDescription>
              Ubah kata kunci atau filter, atau tambahkan produk baru.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link href="/admin/produk/new">Tambah produk</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return (
    <div className="overflow-hidden border border-border bg-card shadow-[0_2px_6px_rgb(9_35_40/0.045)]">
      <div className="border-b border-border px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-2xl font-medium tracking-tight text-foreground">
            Daftar produk
          </h2>
          <Badge variant="outline" className="text-muted-foreground">
            {products.length} produk
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Lihat dan kelola produk pada halaman ini.
        </p>
      </div>
      <div className="overflow-x-auto">
        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow>
              <TableHead>Produk</TableHead>
              <TableHead className="w-36">Harga</TableHead>
              <TableHead className="w-24">Stok</TableHead>
              <TableHead className="w-28">Status</TableHead>
              <TableHead>Tag</TableHead>
              <TableHead className="w-40">Diperbarui</TableHead>
              <TableHead className="w-24 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {product.primaryImageUrl ? (
                      <img
                        src={product.primaryImageUrl}
                        alt={product.name}
                        className="h-10 w-10 rounded-md object-cover"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <Link
                        href={`/admin/produk/${product.id}/edit`}
                        className="font-medium hover:underline"
                      >
                        {product.name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        /{product.slug}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {formatRupiah(product.price)}
                </TableCell>
                <TableCell className="text-sm">
                  <span className={product.stock > 0 ? "text-foreground" : "font-medium text-destructive"}>
                    {product.stock}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge className={statusClass[product.status]}>
                    <span
                      aria-hidden="true"
                      className={`mr-1.5 inline-block size-1.5 ${statusDotClass[product.status]}`}
                    />
                    {statusLabel[product.status]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {product.tags.length === 0 ? (
                      <span className="text-xs text-muted-foreground">
                        Tanpa tag
                      </span>
                    ) : (
                      product.tags.map((tag) => (
                        <Badge key={tag.id} variant="outline">
                          {tag.label}
                        </Badge>
                      ))
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDateTime(product.updatedAt)}
                </TableCell>
                <TableCell>
                  <ProductRowActions
                    productId={product.id}
                    productName={product.name}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
