import { createFileRoute } from "@tanstack/react-router";

import { ProductPage } from "@/components/storefront/product-page";
import { getProduct } from "@/lib/store-data";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => {
    const product = getProduct(params.slug);
    return {
      meta: pageMeta(
        product?.name ?? "Product details",
        product?.description ?? "View kitchenware and home essentials in the Ravi Eversilver Mart demo catalog.",
      ),
    };
  },
  component: ProductRoute,
});

function ProductRoute() {
  const { slug } = Route.useParams();
  return <ProductPage slug={slug} />;
}