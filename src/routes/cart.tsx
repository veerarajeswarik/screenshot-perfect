import { createFileRoute } from "@tanstack/react-router";

import { CartPage } from "@/components/storefront/catalog-pages";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: pageMeta("Shopping cart", "Review demo cart items and their illustrative totals before simulated checkout.") }),
  component: CartPage,
});