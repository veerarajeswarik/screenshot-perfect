import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/storefront/home-page";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta(
      "Kitchen essentials for everyday living",
      "Explore a bilingual demo catalog of cookware, stainless-steel vessels, appliances, and home essentials in Karur, Tamil Nadu.",
    ),
  }),
  component: HomePage,
});
