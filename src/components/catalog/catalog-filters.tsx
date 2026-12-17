"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildCatalogHref,
  removeCatalogFilterToken,
  removeCatalogTextQuery,
} from "@/features/catalog/public-filters";
import type {
  PublicFilterGroup,
  PublicProductFilters,
  PublicProductSort,
} from "@/features/catalog/public-types";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/lib/format";

const sortOptions: { value: PublicProductSort; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "name_asc", label: "Nama A-Z" },
  { value: "price_asc", label: "Harga terendah" },
  { value: "price_desc", label: "Harga tertinggi" },
];

const PRICE_SLIDER_MAX = 500000;
const PRICE_SLIDER_STEP = 5000;

const panelClassName =
  "absolute z-20 mt-1 w-full overflow-auto border border-forest/10 bg-white shadow-lg";
const optionClassName =
  "flex w-full items-center justify-between px-3 py-2 text-left text-sm";
const optionActiveClassName = "bg-forest text-white";
const optionIdleClassName = "text-ink hover:bg-cream";

function normalizeValue(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function clampPrice(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function formatPriceLabel(minPrice: number | null, maxPrice: number | null) {
  if (minPrice !== null && maxPrice !== null) {
    return `${formatRupiah(minPrice)} - ${formatRupiah(maxPrice)}`;
  }

  if (minPrice !== null) {
    return `>= ${formatRupiah(minPrice)}`;
  }

  if (maxPrice !== null) {
    return `<= ${formatRupiah(maxPrice)}`;
  }

  return "Semua harga";
}

type OpenPanel = "search" | "sort" | "price" | null;

export function CatalogFilters({
  groups,
  filters,
}: {
  groups: PublicFilterGroup[];
  filters: PublicProductFilters;
}) {
  const [query, setQuery] = useState(filters.q);
  const [sort, setSort] = useState<PublicProductSort>(filters.sort);
  const [minPrice, setMinPrice] = useState(
    filters.minPrice !== null ? String(filters.minPrice) : "",
  );
  const [maxPrice, setMaxPrice] = useState(
    filters.maxPrice !== null ? String(filters.maxPrice) : "",
  );
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions = groups.flatMap((group) =>
    group.options.map((option) => ({
      group,
      option,
      value: `${group.label}:${option.slug};`,
    })),
  );

  const currentSegment = query.split(";").pop()?.trim() ?? "";
  const normalizedSegment = normalizeValue(currentSegment);
  const filteredSuggestions = suggestions.filter((item) => {
    if (!normalizedSegment) {
      return true;
    }

    return (
      normalizeValue(item.value).includes(normalizedSegment) ||
      normalizeValue(item.option.label).includes(normalizedSegment) ||
      normalizeValue(item.group.label).includes(normalizedSegment)
    );
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenPanel(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeFilters = groups.flatMap((group) =>
    (filters.selections[group.key] ?? []).flatMap((slug) => {
      const option = group.options.find((item) => item.slug === slug);
      return option ? [{ group, option }] : [];
    }),
  );

  function handleSelectSuggestion(suggestion: (typeof suggestions)[number]) {
    setQuery((current) => {
      const segments = current.split(";");
      segments.pop();
      const kept = segments.map((segment) => segment.trim()).filter(Boolean);
      kept.push(suggestion.value.trim());
      return `${kept.join("; ")}; `;
    });
    setOpenPanel(null);
  }

  function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (openPanel !== "search" || filteredSuggestions.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((current) =>
        current >= filteredSuggestions.length - 1 ? 0 : current + 1,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((current) =>
        current <= 0 ? filteredSuggestions.length - 1 : current - 1,
      );
    } else if (event.key === "Enter" && filteredSuggestions[highlightedIndex]) {
      event.preventDefault();
      handleSelectSuggestion(filteredSuggestions[highlightedIndex]);
    } else if (event.key === "Escape") {
      setOpenPanel(null);
    }
  }

  const minPriceNumber = minPrice === "" ? null : Number(minPrice);
  const maxPriceNumber = maxPrice === "" ? null : Number(maxPrice);
  const sliderMin =
    minPriceNumber !== null && Number.isFinite(minPriceNumber)
      ? clampPrice(minPriceNumber, 0, PRICE_SLIDER_MAX)
      : 0;
  const sliderMax =
    maxPriceNumber !== null && Number.isFinite(maxPriceNumber)
      ? clampPrice(maxPriceNumber, 0, PRICE_SLIDER_MAX)
      : PRICE_SLIDER_MAX;
  const sliderLow = Math.min(sliderMin, sliderMax);
  const sliderHigh = Math.max(sliderMin, sliderMax);

  const selectedSortLabel =
    sortOptions.find((option) => option.value === sort)?.label ?? "Terbaru";
  const hasPriceFilter = filters.minPrice !== null || filters.maxPrice !== null;

  return (
    <div className="space-y-4">
      <form
        action="/produk"
        method="get"
        className="border border-forest/10 bg-white p-4 shadow-sm sm:p-5 lg:p-6"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end" ref={containerRef}>
          <div className="relative flex-1 space-y-1.5">
            <label htmlFor="catalog-q" className="text-sm font-medium text-ink">
              Cari produk
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink/45"
                aria-hidden="true"
              />
              <Input
                id="catalog-q"
                name="q"
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setHighlightedIndex(0);
                  setOpenPanel("search");
                }}
                onFocus={() => setOpenPanel("search")}
                onKeyDown={handleSearchKeyDown}
                placeholder="Cari produk atau kategori..."
                className="border-forest/15 pl-9"
                autoComplete="off"
              />
            </div>

            {openPanel === "search" && filteredSuggestions.length > 0 ? (
              <div className={cn(panelClassName, "max-h-64")}>
                {filteredSuggestions.map((suggestion, index) => (
                  <button
                    key={`${suggestion.group.key}:${suggestion.option.slug}`}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleSelectSuggestion(suggestion)}
                    className={cn(
                      optionClassName,
                      index === highlightedIndex
                        ? optionActiveClassName
                        : optionIdleClassName,
                    )}
                  >
                    <span>{suggestion.value}</span>
                    <span className="text-xs opacity-70">
                      {suggestion.option.label}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="relative space-y-1.5">
            <span id="catalog-sort-label" className="text-sm font-medium text-ink">
              Urutkan
            </span>
            <input type="hidden" name={sort === "newest" ? undefined : "sort"} value={sort} />
            <button
              type="button"
              aria-labelledby="catalog-sort-label"
              aria-haspopup="listbox"
              aria-expanded={openPanel === "sort"}
              onClick={() =>
                setOpenPanel((current) => (current === "sort" ? null : "sort"))
              }
              className="flex h-8 w-full items-center justify-between gap-2 rounded-lg border border-forest/15 bg-transparent px-2.5 text-sm text-ink outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 lg:w-44"
            >
              <span className="truncate">{selectedSortLabel}</span>
              <ChevronDown className="size-4 shrink-0 text-ink/45" aria-hidden="true" />
            </button>

            {openPanel === "sort" ? (
              <div className={cn(panelClassName, "max-h-64 lg:w-44")} role="listbox" aria-labelledby="catalog-sort-label">
                {sortOptions.map((option) => {
                  const active = option.value === sort;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setSort(option.value);
                        setOpenPanel(null);
                      }}
                      className={cn(
                        optionClassName,
                        active ? optionActiveClassName : optionIdleClassName,
                      )}
                    >
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className="relative space-y-1.5">
            <span id="catalog-price-label" className="text-sm font-medium text-ink">
              Rentang harga
            </span>
            <button
              type="button"
              aria-labelledby="catalog-price-label"
              aria-haspopup="dialog"
              aria-expanded={openPanel === "price"}
              onClick={() =>
                setOpenPanel((current) => (current === "price" ? null : "price"))
              }
              className="flex h-8 w-full items-center justify-between gap-2 rounded-lg border border-forest/15 bg-transparent px-2.5 text-sm text-ink outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 lg:w-56"
            >
              <span className="truncate">
                {formatPriceLabel(
                  minPrice === "" || !Number.isFinite(Number(minPrice)) ? null : Number(minPrice),
                  maxPrice === "" || !Number.isFinite(Number(maxPrice)) ? null : Number(maxPrice),
                )}
              </span>
              <ChevronDown className="size-4 shrink-0 text-ink/45" aria-hidden="true" />
            </button>

            {openPanel === "price" ? (
              <div className={cn(panelClassName, "w-full p-3 lg:w-72")}>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-ink/70">Min (Rp)</span>
                    <input
                      type="number"
                      name={minPrice === "" ? undefined : "minPrice"}
                      min={0}
                      step={1000}
                      inputMode="numeric"
                      value={minPrice}
                      onChange={(event) => setMinPrice(event.target.value)}
                      placeholder="0"
                      className="h-8 w-full rounded-lg border border-forest/15 bg-transparent px-2.5 text-sm text-ink outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-ink/70">Max (Rp)</span>
                    <input
                      type="number"
                      name={maxPrice === "" ? undefined : "maxPrice"}
                      min={0}
                      step={1000}
                      inputMode="numeric"
                      value={maxPrice}
                      onChange={(event) => setMaxPrice(event.target.value)}
                      placeholder="500000"
                      className="h-8 w-full rounded-lg border border-forest/15 bg-transparent px-2.5 text-sm text-ink outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    />
                  </label>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="relative h-5">
                    <div className="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-forest/10" />
                    <div
                      className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-forest"
                      style={{
                        left: `${(sliderLow / PRICE_SLIDER_MAX) * 100}%`,
                        right: `${100 - (sliderHigh / PRICE_SLIDER_MAX) * 100}%`,
                      }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={PRICE_SLIDER_MAX}
                      step={PRICE_SLIDER_STEP}
                      value={sliderLow}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        setMinPrice(String(Math.min(next, sliderHigh)));
                      }}
                      aria-label="Harga minimum"
                      className="price-range-slider absolute inset-0 w-full"
                    />
                    <input
                      type="range"
                      min={0}
                      max={PRICE_SLIDER_MAX}
                      step={PRICE_SLIDER_STEP}
                      value={sliderHigh}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        setMaxPrice(String(Math.max(next, sliderLow)));
                      }}
                      aria-label="Harga maksimum"
                      className="price-range-slider absolute inset-0 w-full"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-ink/60">
                    <span>{formatRupiah(sliderLow)}</span>
                    <span>{formatRupiah(sliderHigh)}</span>
                  </div>
                </div>

                <p className="mt-3 text-xs text-ink/55">
                  Geser slider atau isi nominal, lalu klik Terapkan.
                </p>
              </div>
            ) : null}
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="bg-forest text-white hover:bg-clay">
              <SlidersHorizontal data-icon="inline-start" aria-hidden="true" />
              Terapkan
            </Button>
            <Button asChild variant="outline" className="border-mustard text-ink">
              <Link href="/produk">
                <RotateCcw data-icon="inline-start" aria-hidden="true" />
                Reset
              </Link>
            </Button>
          </div>
        </div>

        <p className="mt-4 text-xs leading-5 text-ink/60">
          Ketik atau pilih saran untuk menambahkan syntax filter, contoh:
          <span className="ml-1 font-medium text-ink">
            tag produk:souvenir; warna:merah; bahan:kulit;
          </span>
        </p>
      </form>

      {filters.textQuery || activeFilters.length > 0 || hasPriceFilter ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink/60">Filter aktif:</span>

          {filters.textQuery ? (
            <Badge asChild variant="outline" className="border-mustard/60 text-ink">
              <Link
                href={removeCatalogTextQuery(filters, groups)}
                aria-label={`Hapus pencarian ${filters.textQuery}`}
              >
                Cari: {filters.textQuery}
                <X aria-hidden="true" />
              </Link>
            </Badge>
          ) : null}

          {hasPriceFilter ? (
            <Badge asChild variant="outline" className="border-mustard/60 text-ink">
              <Link
                href={buildCatalogHref(filters, { minPrice: null, maxPrice: null, page: 1 })}
                aria-label="Hapus filter harga"
              >
                Harga: {formatPriceLabel(filters.minPrice, filters.maxPrice)}
                <X aria-hidden="true" />
              </Link>
            </Badge>
          ) : null}

          {activeFilters.map(({ group, option }) => (
            <Badge
              key={`${group.key}:${option.slug}`}
              asChild
              variant="secondary"
              className="bg-cream text-ink"
            >
              <Link
                href={removeCatalogFilterToken(filters, groups, group.key, option.slug)}
                aria-label={`Hapus filter ${group.label}: ${option.label}`}
              >
                {group.label}: {option.label}
                <X aria-hidden="true" />
              </Link>
            </Badge>
          ))}

          <Link
            href="/produk"
            className="text-sm text-ink/60 underline-offset-4 hover:text-ink hover:underline"
          >
            Hapus semua
          </Link>
        </div>
      ) : null}
    </div>
  );
}
