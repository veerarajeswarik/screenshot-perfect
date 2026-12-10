import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Heart, Minus, Plus, Store } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DemoNotice,
  EmptyState,
  PageContainer,
  ProductGrid,
} from "@/components/storefront/storefront-shell";
import { formatRupees, getCategoryName, getProduct, products, text } from "@/lib/store-data";
import { useStorefront } from "@/lib/storefront-context";

export function ProductPage({ slug }: { slug: string }) {
  const { locale, addToCart, wishlist, toggleWishlist, reserveProduct } = useStorefront();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const product = getProduct(slug);

  if (!product) {
    return (
      <PageContainer>
        <EmptyState
          title={locale === "ta" ? "பொருள் கிடைக்கவில்லை" : "Product not found"}
          description={locale === "ta" ? "வேறு பொருட்களைப் பாருங்கள்." : "Browse the catalog to find another item."}
          action={<Button asChild><Link to="/shop">{text(locale, "continueShopping")}</Link></Button>}
        />
      </PageContainer>
    );
  }

  const name = locale === "ta" ? product.tamilName : product.name;
  const description = locale === "ta" ? product.tamilDescription : product.description;
  const isSaved = wishlist.includes(product.id);
  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  const stockLabel = product.stock === "limited"
    ? text(locale, "stockLimited")
    : product.stock === "unavailable"
      ? text(locale, "stockUnavailable")
      : text(locale, "stockAvailable");

  return (
    <div>
      <PageContainer>
        <Button asChild variant="link" className="mb-5 h-auto px-0 text-muted-foreground">
          <Link to="/shop"><ArrowLeft aria-hidden="true" />{text(locale, "continueShopping")}</Link>
        </Button>
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="aspect-square max-h-[42rem] overflow-hidden bg-secondary/45">
            <img src={product.image} alt={name} className="h-full w-full object-contain p-6 sm:p-10" fetchPriority="high" />
          </div>
          <div className="flex flex-col">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground">{product.brand}</p>
            <p className="mt-2 text-sm text-muted-foreground">{getCategoryName(locale, product.category)}</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">{name}</h1>
            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-semibold">{formatRupees(product.price)}</span>
              {product.compareAtPrice && <span className="text-sm text-muted-foreground line-through">{formatRupees(product.compareAtPrice)}</span>}
              {product.compareAtPrice && <span className="text-xs font-medium text-accent-foreground">{text(locale, "offer")}</span>}
            </div>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">{description}</p>
            <div className="mt-5 flex items-center gap-2 text-sm">
              <span className={`size-2 rounded-full ${product.stock === "unavailable" ? "bg-destructive" : "bg-accent"}`} aria-hidden="true" />
              <span>{stockLabel}</span>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                <Button type="button" size="icon" variant="outline" className="size-10" aria-label={locale === "ta" ? "அளவைக் குறைக்க" : "Decrease quantity"} disabled={quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))}>
                  <Minus aria-hidden="true" />
                </Button>
                <Input className="h-10 w-16 text-center" type="number" min="1" inputMode="numeric" value={quantity} aria-label={text(locale, "quantity")} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))} />
                <Button type="button" size="icon" variant="outline" className="size-10" aria-label={locale === "ta" ? "அளவை அதிகரிக்க" : "Increase quantity"} onClick={() => setQuantity((current) => current + 1)}>
                  <Plus aria-hidden="true" />
                </Button>
              </div>
              <Button className="min-w-40 flex-1 sm:flex-none" disabled={product.stock === "unavailable"} onClick={() => {
                addToCart(product.id, quantity);
                toast.success(text(locale, "added"));
              }}>
                {text(locale, "addToCart")}
              </Button>
              <Button variant="outline" size="icon" aria-label={isSaved ? (locale === "ta" ? "விருப்பத்திலிருந்து நீக்கு" : "Remove from wishlist") : text(locale, "saveItem")} onClick={() => toggleWishlist(product.id)}>
                <Heart className={isSaved ? "fill-current text-accent-foreground" : ""} aria-hidden="true" />
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button variant="outline" disabled={product.stock === "unavailable"} onClick={() => {
                const reservation = reserveProduct(product.id);
                void navigate({ to: "/reservation/$reservationId", params: { reservationId: reservation.id } });
              }}>
                <Store aria-hidden="true" />{text(locale, "reserve")}
              </Button>
            </div>
            <DemoNotice>
              {text(locale, "branchNote")} {text(locale, "demoDisclaimer")}
            </DemoNotice>
            <section className="mt-8 border-t border-border pt-6">
              <h2 className="text-base font-semibold">{text(locale, "specifications")}</h2>
              <dl className="mt-4 divide-y divide-border">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="grid grid-cols-[minmax(7rem,0.7fr)_1fr] gap-4 py-3 text-sm">
                    <dt className="text-muted-foreground">{spec.label}</dt>
                    <dd className="font-medium">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>
      </PageContainer>
      {related.length > 0 && (
        <section className="border-t border-border bg-card">
          <PageContainer>
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-semibold">{locale === "ta" ? "இதுபோன்ற பொருட்கள்" : "Related products"}</h2>
              <Button asChild variant="link"><Link to="/shop">{text(locale, "viewAll")}</Link></Button>
            </div>
            <ProductGrid items={related} />
          </PageContainer>
        </section>
      )}
    </div>
  );
}