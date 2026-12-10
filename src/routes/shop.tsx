import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { CatalogPage } from "@/components/storefront/catalog-pages";
import { pageMeta } from "@/lib/page-meta";

const shopSearch = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  maxPrice: z.string().optional(),
  availability: z.enum(["all", "available", "limited", "unavailable"]).optional(),
  sort: z.enum(["featured", "price-asc", "price-desc", "newest"]).optional(),
});

export const Route = createFileRoute("/shop")({
  validateSearch: shopSearch,
  head: () => ({ meta: pageMeta("Shop kitchenware and home essentials", "Browse the illustrative Ravi Eversilver Mart catalog with search, category, brand, price, availability, and sorting controls.") }),
  component: ShopRoute,
});

function ShopRoute() {
  return <CatalogPage search={Route.useSearch()} />;
}