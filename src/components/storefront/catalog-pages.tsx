import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  EmptyState,
  PageContainer,
  PageHeading,
  ProductGrid,
} from "@/components/storefront/storefront-shell";
import {
  filterAndSortProducts,
  type CatalogAvailability,
  type CatalogSort,
} from "@/lib/catalog";
import {
  brands,
  categories,
  formatRupees,
  getCategoryName,
  products,
  text,
} from "@/lib/store-data";
import { useStorefront } from "@/lib/storefront-context";

type ShopSearch = {
  q?: string;
  category?: string;
  brand?: string;
  maxPrice?: string;
  availability?: CatalogAvailability;
  sort?: CatalogSort;
};

export function CatalogPage({ search }: { search: ShopSearch }) {
  const { locale } = useStorefront();
  const [query, setQuery] = useState(search.q ?? "");
  const [category, setCategory] = useState(search.category ?? "");
  const [brand, setBrand] = useState(search.brand ?? "");
  const [maxPrice, setMaxPrice] = useState(search.maxPrice ?? "");
  const [availability, setAvailability] = useState<CatalogAvailability>(search.availability ?? "all");
  const [sort, setSort] = useState<CatalogSort>(search.sort ?? "featured");
  const [visibleCount, setVisibleCount] = useState(8);

  useEffect(() => {
    setQuery(search.q ?? "");
    setCategory(search.category ?? "");
    setBrand(search.brand ?? "");
    setMaxPrice(search.maxPrice ?? "");
    setAvailability(search.availability ?? "all");
    setSort(search.sort ?? "featured");
    setVisibleCount(8);
  }, [search.q, search.category, search.brand, search.maxPrice, search.availability, search.sort]);

  const filtered = useMemo(() => filterAndSortProducts(products, {
    query,
    category: category || undefined,
    brand: brand || undefined,
    maxPrice: maxPrice.trim() ? Number(maxPrice) : undefined,
    availability,
    sort,
  }), [query, category, brand, maxPrice, availability, sort]);

  function clearFilters() {
    setQuery("");
    setCategory("");
    setBrand("");
    setMaxPrice("");
    setAvailability("all");
    setSort("featured");
    setVisibleCount(8);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <PageContainer>
      <PageHeading
        eyebrow={text(locale, "allProducts")}
        title={locale === "ta" ? "சமையலறை மற்றும் வீட்டு பொருட்கள்" : "Kitchenware & home essentials"}
        description={text(locale, "demoDisclaimer")}
      >
        <span className="text-sm text-muted-foreground">{filtered.length} {text(locale, "results")}</span>
      </PageHeading>

      <form className="mb-8 grid gap-4 border-b border-border pb-6 sm:grid-cols-2 lg:grid-cols-3" onSubmit={submitSearch}>
        <label className="grid gap-1.5 text-xs font-medium text-foreground">
          {text(locale, "searchPlaceholder")}
          <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={text(locale, "searchPlaceholder")} />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-foreground">
          {text(locale, "category")}
          <Select value={category || "all"} onValueChange={(value) => setCategory(value === "all" ? "" : value)}>
            <SelectTrigger aria-label={text(locale, "category")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{text(locale, "allProducts")}</SelectItem>
              {categories.map((item) => <SelectItem key={item.slug} value={item.slug}>{locale === "ta" ? item.tamilName : item.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-foreground">
          {text(locale, "brand")}
          <Select value={brand || "all"} onValueChange={(value) => setBrand(value === "all" ? "" : value)}>
            <SelectTrigger aria-label={text(locale, "brand")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{locale === "ta" ? "அனைத்து பிராண்டுகள்" : "All brands"}</SelectItem>
              {brands.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
            </SelectContent>
          </Select>
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-foreground">
          {text(locale, "priceRange")}
          <Input type="number" min="0" inputMode="numeric" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder={locale === "ta" ? "அதிகபட்ச விலை (₹)" : "Maximum price (₹)"} aria-label={locale === "ta" ? "அதிகபட்ச விலை" : "Maximum price"} />
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-foreground">
          {text(locale, "availability")}
          <Select value={availability} onValueChange={(value) => {
            if (value === "all" || value === "available" || value === "limited" || value === "unavailable") setAvailability(value);
          }}>
            <SelectTrigger aria-label={text(locale, "availability")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{locale === "ta" ? "அனைத்து நிலைகள்" : "All availability"}</SelectItem>
              <SelectItem value="available">{text(locale, "stockAvailable")}</SelectItem>
              <SelectItem value="limited">{text(locale, "stockLimited")}</SelectItem>
              <SelectItem value="unavailable">{text(locale, "stockUnavailable")}</SelectItem>
            </SelectContent>
          </Select>
        </label>
        <label className="grid gap-1.5 text-xs font-medium text-foreground">
          {text(locale, "sortBy")}
          <Select value={sort} onValueChange={(value) => {
            if (value === "featured" || value === "price-asc" || value === "price-desc" || value === "newest") setSort(value);
          }}>
            <SelectTrigger aria-label={text(locale, "sortBy")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">{text(locale, "relevance")}</SelectItem>
              <SelectItem value="price-asc">{text(locale, "priceLowHigh")}</SelectItem>
              <SelectItem value="price-desc">{text(locale, "priceHighLow")}</SelectItem>
              <SelectItem value="newest">{text(locale, "newest")}</SelectItem>
            </SelectContent>
          </Select>
        </label>
        <div className="flex items-end sm:col-span-2 lg:col-span-3">
          <Button type="button" variant="ghost" onClick={clearFilters}>{text(locale, "clearFilters")}</Button>
        </div>
      </form>

      {filtered.length > 0 ? (
        <>
          <ProductGrid items={filtered.slice(0, visibleCount)} showCategory />
          {visibleCount < filtered.length && (
            <div className="mt-8 flex justify-center">
              <Button variant="outline" onClick={() => setVisibleCount((count) => count + 8)}>
                {locale === "ta" ? "மேலும் பார்க்க" : "Load more"}
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title={text(locale, "noResults")}
          description={locale === "ta" ? "தேடல் அல்லது வடிகட்டிகளை மாற்றிப் பாருங்கள்." : "Try changing your search or filters."}
          action={<Button variant="outline" onClick={clearFilters}>{text(locale, "clearFilters")}</Button>}
        />
      )}
    </PageContainer>
  );
}

export function WishlistPage() {
  const { locale, wishlist } = useStorefront();
  const savedProducts = products.filter((product) => wishlist.includes(product.id));

  return (
    <PageContainer>
      <PageHeading title={text(locale, "wishlist")} description={locale === "ta" ? "பிறகு பார்க்க சேமித்த பொருட்கள்." : "Products you have saved to revisit."} />
      {savedProducts.length > 0 ? (
        <ProductGrid items={savedProducts} showCategory />
      ) : (
        <EmptyState
          title={text(locale, "emptyWishlist")}
          description={locale === "ta" ? "பொருட்களில் உள்ள இதயக் குறியைத் தேர்ந்தெடுத்து இங்கே சேமிக்கவும்." : "Use the heart on a product to keep it here."}
          action={<Button asChild><Link to="/shop">{text(locale, "browseRange")}</Link></Button>}
        />
      )}
    </PageContainer>
  );
}

export function CartPage() {
  const { locale, cart, removeFromCart, setCartQuantity } = useStorefront();
  const lines = cart.flatMap((line) => {
    const product = products.find((candidate) => candidate.id === line.productId);
    return product ? [{ product, quantity: line.quantity }] : [];
  });
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  return (
    <PageContainer>
      <PageHeading title={text(locale, "yourCart")} description={text(locale, "demoTotalNote")} />
      {lines.length === 0 ? (
        <EmptyState
          title={text(locale, "cartEmpty")}
          description={locale === "ta" ? "பொருட்களைப் பார்த்து உங்கள் கூடையில் சேர்க்கலாம்." : "Explore the collection and add something useful."}
          action={<Button asChild><Link to="/shop">{text(locale, "continueShopping")}</Link></Button>}
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_21rem]">
          <div className="divide-y divide-border border-y border-border">
            {lines.map(({ product, quantity }) => (
              <article key={product.id} className="grid grid-cols-[5.5rem_1fr] gap-4 py-5 sm:grid-cols-[7rem_1fr_auto] sm:items-center">
                <Link to="/product/$slug" params={{ slug: product.slug }} className="aspect-square overflow-hidden bg-secondary/45">
                  <img src={product.image} alt={locale === "ta" ? product.tamilName : product.name} className="h-full w-full object-contain p-2" />
                </Link>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{product.brand} · {getCategoryName(locale, product.category)}</p>
                  <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-1 block text-sm font-medium leading-5 text-foreground hover:underline">
                    {locale === "ta" ? product.tamilName : product.name}
                  </Link>
                  <p className="mt-2 text-sm font-semibold">{formatRupees(product.price)}</p>
                  <div className="mt-3 flex items-center gap-1 sm:hidden">
                    <QuantityButton label={locale === "ta" ? "குறைக்க" : "Decrease quantity"} icon="minus" onClick={() => setCartQuantity(product.id, Math.max(1, quantity - 1))} />
                    <Input className="h-8 w-14 text-center" type="number" min="1" value={quantity} aria-label={`${text(locale, "quantity")}: ${product.name}`} onChange={(event) => setCartQuantity(product.id, Math.max(1, Number(event.target.value) || 1))} />
                    <QuantityButton label={locale === "ta" ? "அதிகரிக்க" : "Increase quantity"} icon="plus" onClick={() => setCartQuantity(product.id, quantity + 1)} />
                  </div>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
                  <div className="hidden items-center gap-1 sm:flex">
                    <QuantityButton label={locale === "ta" ? "குறைக்க" : "Decrease quantity"} icon="minus" onClick={() => setCartQuantity(product.id, Math.max(1, quantity - 1))} />
                    <Input className="h-8 w-14 text-center" type="number" min="1" value={quantity} aria-label={`${text(locale, "quantity")}: ${product.name}`} onChange={(event) => setCartQuantity(product.id, Math.max(1, Number(event.target.value) || 1))} />
                    <QuantityButton label={locale === "ta" ? "அதிகரிக்க" : "Increase quantity"} icon="plus" onClick={() => setCartQuantity(product.id, quantity + 1)} />
                  </div>
                  <p className="text-sm font-semibold">{formatRupees(product.price * quantity)}</p>
                  <Button variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground" onClick={() => removeFromCart(product.id)}>
                    <Trash2 aria-hidden="true" />{text(locale, "remove")}
                  </Button>
                </div>
              </article>
            ))}
          </div>
          <aside className="h-fit border border-border bg-card p-5">
            <h2 className="text-lg font-semibold">{text(locale, "estimatedTotal")}</h2>
            <div className="mt-5 flex justify-between gap-4 border-b border-border pb-4 text-sm">
              <span className="text-muted-foreground">{text(locale, "subtotal")}</span>
              <span className="font-medium">{formatRupees(total)}</span>
            </div>
            <div className="flex justify-between gap-4 py-4 text-base font-semibold">
              <span>{text(locale, "estimatedTotal")}</span>
              <span>{formatRupees(total)}</span>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">{text(locale, "demoTotalNote")}</p>
            <Button asChild className="mt-5 w-full">
              <Link to="/checkout">{text(locale, "checkout")}<ArrowRight aria-hidden="true" /></Link>
            </Button>
            <Button asChild variant="link" className="mt-2 w-full">
              <Link to="/shop">{text(locale, "continueShopping")}</Link>
            </Button>
          </aside>
        </div>
      )}
    </PageContainer>
  );
}

function QuantityButton({ label, icon, onClick }: { label: string; icon: "minus" | "plus"; onClick: () => void }) {
  const Icon = icon === "minus" ? Minus : Plus;
  return <Button type="button" variant="outline" size="icon" className="size-8" aria-label={label} onClick={onClick}><Icon className="size-3.5" /></Button>;
}

export function SavedItemsLink() {
  const { locale, wishlist } = useStorefront();
  return (
    <Button asChild variant="outline">
      <Link to="/wishlist"><Heart aria-hidden="true" />{text(locale, "wishlist")} ({wishlist.length})<ShoppingBag aria-hidden="true" /></Link>
    </Button>
  );
}