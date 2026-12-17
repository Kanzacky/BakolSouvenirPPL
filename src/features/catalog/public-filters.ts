import type {
  PublicFilterGroup,
  PublicProductFilters,
  PublicProductSort,
} from "./public-types";

const sorts = new Set<PublicProductSort>([
  "newest",
  "name_asc",
  "price_asc",
  "price_desc",
]);

const PAGE_SIZE = 12;

function parsePriceValue(value: string | string[] | undefined) {
  const raw = firstValue(value)?.trim();

  if (!raw) {
    return null;
  }

  const parsed = Number(raw);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }

  return Math.floor(parsed);
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}


function normalizeValue(value: string) {
  return value.trim().toLowerCase().replace(/\\s+/g, " ");
}

function findGroup(groups: PublicFilterGroup[], query: string) {
  const normalizedQuery = normalizeValue(query);

  return groups.find((group) => {
    if (normalizeValue(group.key) === normalizedQuery) {
      return true;
    }

    return normalizeValue(group.label) === normalizedQuery;
  });
}

function findOption(group: PublicFilterGroup, query: string) {
  const normalizedQuery = normalizeValue(query);

  return group.options.find((option) => {
    if (normalizeValue(option.slug) === normalizedQuery) {
      return true;
    }

    return normalizeValue(option.label) === normalizedQuery;
  });
}

export function parsePublicProductFilters(
  params: Record<string, string | string[] | undefined>,
  groups: PublicFilterGroup[],
): PublicProductFilters {
  const rawQ = (firstValue(params.q) ?? "").trim().slice(0, 300);
  const selections: Record<string, string[]> = {};
  const textParts: string[] = [];

  for (const segment of rawQ.split(";")) {
    const trimmed = segment.trim();

    if (!trimmed) {
      continue;
    }

    const colonIndex = trimmed.indexOf(":");

    if (colonIndex > 0) {
      const groupQuery = trimmed.slice(0, colonIndex).trim();
      const valueQuery = trimmed.slice(colonIndex + 1).trim();
      const group = findGroup(groups, groupQuery);

      if (group && valueQuery) {
        const option = findOption(group, valueQuery);

        if (option) {
          if (!selections[group.key]) {
            selections[group.key] = [];
          }

          if (group.type === "SINGLE_SELECT") {
            selections[group.key] = [option.slug];
          } else if (!selections[group.key].includes(option.slug)) {
            selections[group.key].push(option.slug);
          }

          continue;
        }
      }
    }

    textParts.push(trimmed);
  }

  const textQuery = textParts.join(" ").trim().slice(0, 100);

  const rawSort = firstValue(params.sort);
  const rawPage = Number(firstValue(params.page) ?? "1");
  let minPrice = parsePriceValue(params.minPrice);
  let maxPrice = parsePriceValue(params.maxPrice);

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  return {
    q: rawQ.slice(0, 300),
    textQuery,
    selections,
    sort:
      rawSort && sorts.has(rawSort as PublicProductSort)
        ? (rawSort as PublicProductSort)
        : "newest",
    minPrice,
    maxPrice,
    page:
      Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1,
    pageSize: PAGE_SIZE,
  };
}

type CatalogHrefOverrides = {
  page?: number;
  sort?: PublicProductSort;
  q?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  selections?: Record<string, string[]>;
};

export function buildCatalogHref(
  filters: PublicProductFilters,
  overrides: CatalogHrefOverrides = {},
) {
  const merged = { ...filters, ...overrides };
  const searchParams = new URLSearchParams();

  if (merged.q) {
    searchParams.set("q", merged.q);
  }

  if (merged.sort !== "newest") {
    searchParams.set("sort", merged.sort);
  }

  if (merged.minPrice !== null) {
    searchParams.set("minPrice", String(merged.minPrice));
  }

  if (merged.maxPrice !== null) {
    searchParams.set("maxPrice", String(merged.maxPrice));
  }

  for (const [key, values] of Object.entries(merged.selections)) {
    for (const value of values) {
      searchParams.append(key, value);
    }
  }

  if (merged.page > 1) {
    searchParams.set("page", String(merged.page));
  }

  const query = searchParams.toString();
  return query ? `/produk?${query}` : "/produk";
}

export function removeCatalogSelection(
  filters: PublicProductFilters,
  groupKey: string,
  optionSlug: string,
) {
  const selections = Object.fromEntries(
    Object.entries(filters.selections)
      .map(([key, values]) => [
        key,
        key === groupKey
          ? values.filter((value) => value !== optionSlug)
          : values,
      ])
      .filter(([, values]) => values.length > 0),
  );

  return buildCatalogHref(filters, { selections, page: 1 });
}

export function removeCatalogFilterToken(
  filters: PublicProductFilters,
  groups: PublicFilterGroup[],
  groupKey: string,
  optionSlug: string,
) {
  const group = groups.find((item) => item.key === groupKey);
  const option = group?.options.find((item) => item.slug === optionSlug);

  const remaining = filters.q
    .split(";")
    .map((segment) => segment.trim())
    .filter((segment) => {
      if (!segment) {
        return false;
      }

      const colonIndex = segment.indexOf(":");

      if (colonIndex <= 0) {
        return true;
      }

      const groupQuery = normalizeValue(segment.slice(0, colonIndex));
      const valueQuery = normalizeValue(segment.slice(colonIndex + 1));
      const groupMatches =
        groupQuery === normalizeValue(groupKey) ||
        (group ? groupQuery === normalizeValue(group.label) : false);
      const valueMatches =
        valueQuery === normalizeValue(optionSlug) ||
        (option ? valueQuery === normalizeValue(option.label) : false);

      return !(groupMatches && valueMatches);
    });

  return buildCatalogHref(filters, { q: remaining.join("; ").trim(), page: 1 });
}

export function removeCatalogTextQuery(
  filters: PublicProductFilters,
  groups: PublicFilterGroup[],
) {
  const remaining = filters.q
    .split(";")
    .map((segment) => segment.trim())
    .filter((segment) => {
      if (!segment) {
        return false;
      }

      const colonIndex = segment.indexOf(":");

      if (colonIndex <= 0) {
        return false;
      }

      const group = findGroup(groups, segment.slice(0, colonIndex).trim());

      return Boolean(group);
    });

  return buildCatalogHref(filters, { q: remaining.join("; ").trim(), page: 1 });
}
