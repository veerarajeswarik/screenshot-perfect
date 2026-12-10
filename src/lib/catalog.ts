import type { StoreProduct } from "@/lib/store-data";

export type CatalogSort = "featured" | "price-asc" | "price-desc" | "newest";
export type CatalogAvailability = "all" | StoreProduct["stock"];

export type CatalogFilters = {
  query?: string;
  category?: string;
  brand?: string;
  maxPrice?: number;
  availability?: CatalogAvailability;
  sort?: CatalogSort;
};

export function filterAndSortProducts(items: StoreProduct[], filters: CatalogFilters = {}): StoreProduct[] {
  const query = filters.query?.trim().toLocaleLowerCase();
  const filtered = items.filter((product) => {
    const searchable = [
      product.name,
      product.tamilName,
      product.brand,
      product.category,
      product.description,
      product.tamilDescription,
    ].join(" ").toLocaleLowerCase();

    return (!query || searchable.includes(query))
      && (!filters.category || product.category === filters.category)
      && (!filters.brand || product.brand === filters.brand)
      && (filters.maxPrice === undefined || !Number.isFinite(filters.maxPrice) || product.price <= filters.maxPrice)
      && (!filters.availability || filters.availability === "all" || product.stock === filters.availability);
  });

  if (filters.sort === "price-asc") return filtered.sort((left, right) => left.price - right.price);
  if (filters.sort === "price-desc") return filtered.sort((left, right) => right.price - left.price);
  if (filters.sort === "newest") return filtered.sort((left, right) => Number(Boolean(right.newest)) - Number(Boolean(left.newest)));
  if (filters.sort === "featured") return filtered.sort((left, right) => Number(Boolean(right.featured)) - Number(Boolean(left.featured)));
  return filtered;
}