import { createFileRoute } from "@tanstack/react-router";

import { WishlistPage } from "@/components/storefront/catalog-pages";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: pageMeta("Saved favorites", "Review products saved to your local Ravi Eversilver Mart demo wishlist.") }),
  component: WishlistPage,
});