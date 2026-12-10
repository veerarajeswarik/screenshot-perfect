import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Heart,
  Menu,
  PackageCheck,
  Search,
  ShoppingBag,
  Store,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStorefront } from "@/lib/storefront-context";
import {
  categories,
  copy,
  formatRupees,
  getCategoryName,
  type CopyKey,
  type StoreProduct,
  text,
} from "@/lib/store-data";

export function StorefrontShell({ children }: { children: ReactNode }) {
  const { locale } = useStorefront();
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <div className={locale === "ta" ? "font-tamil" : "font-sans"}>
      <AnnouncementBar />
      <StoreHeader />
      <main>{children}</main>
      <StoreFooter />
    </div>
  );
}

function AnnouncementBar() {
  const { locale } = useStorefront();
  return (
    <div className="bg-primary text-primary-foreground">
      <div className="mx-auto flex min-h-9 max-w-7xl items-center justify-between gap-3 px-4 text-xs sm:px-6 lg:px-8">
        <span>{text(locale, "location")}</span>
        <span className="hidden text-right opacity-85 sm:block">{text(locale, "demoDisclaimer")}</span>
        <span className="sm:hidden">{locale === "ta" ? "மாதிரி கடை" : "Demo storefront"}</span>
      </div>
    </div>
  );
}

function StoreHeader() {
  const { locale, setLocale, cart, wishlist } = useStorefront();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void navigate({ to: "/shop", search: query.trim() ? { q: query.trim() } : {} });
    setMenuOpen(false);
  }

  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6 lg:gap-6 lg:px-8">
        <Button
          className="lg:hidden"
          variant="ghost"
          size="icon"
          aria-label={locale === "ta" ? "மெனு" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Menu />
        </Button>
        <Link to="/" className="flex min-w-0 items-center gap-2.5 text-foreground" aria-label="Ravi Eversilver Mart home">
          <span className="grid size-10 shrink-0 place-items-center bg-primary text-primary-foreground">
            <Store className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block whitespace-nowrap text-sm font-bold sm:text-base">Ravi Eversilver</span>
            <span className="block text-xs text-muted-foreground">Mart · Karur</span>
          </span>
        </Link>

        <form className="relative ml-auto hidden max-w-xl flex-1 md:block" onSubmit={submitSearch} role="search">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            aria-label={text(locale, "searchPlaceholder")}
            className="h-11 rounded-sm border-border bg-secondary/60 pl-10 pr-20"
            placeholder={text(locale, "searchPlaceholder")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Button type="submit" size="sm" className="absolute right-1 top-1 h-9 rounded-sm px-3">
            {locale === "ta" ? "தேடு" : "Search"}
          </Button>
        </form>

        <div className="ml-auto flex items-center gap-0.5 md:ml-0 md:gap-1">
          <Button variant="ghost" size="sm" className="hidden px-2 text-xs sm:inline-flex" onClick={() => setLocale(locale === "en" ? "ta" : "en")}>
            {locale === "en" ? "தமிழ்" : "English"}
          </Button>
          <Button variant="ghost" size="icon" className="sm:hidden" aria-label={locale === "en" ? "Switch language" : "மொழியை மாற்று"} onClick={() => setLocale(locale === "en" ? "ta" : "en")}>
            <span className="text-[11px] font-semibold">{locale === "en" ? "த" : "EN"}</span>
          </Button>
          <Button asChild variant="ghost" size="icon" className="relative" aria-label={text(locale, "wishlist")}>
            <Link to="/wishlist">
              <Heart />
              {wishlist.length > 0 && <span className="absolute right-0 top-0 grid size-4 place-items-center rounded-full bg-accent text-[10px] text-accent-foreground">{wishlist.length}</span>}
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="relative" aria-label={text(locale, "cart")}>
            <Link to="/cart">
              <ShoppingBag />
              {cartCount > 0 && <span className="absolute right-0 top-0 grid size-4 place-items-center rounded-full bg-accent text-[10px] text-accent-foreground">{cartCount}</span>}
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label={text(locale, "account")}>
            <Link to="/account"><UserRound /></Link>
          </Button>
        </div>
      </div>

      <form className="relative mx-4 mb-3 md:hidden" onSubmit={submitSearch} role="search">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          aria-label={text(locale, "searchPlaceholder")}
          className="h-10 rounded-sm bg-secondary/60 pl-10 pr-16"
          placeholder={text(locale, "searchPlaceholder")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button type="submit" size="icon" variant="ghost" className="absolute right-1 top-0.5" aria-label={locale === "ta" ? "தேடு" : "Search"}><Search /></Button>
      </form>

      <nav className={`${menuOpen ? "block" : "hidden"} border-t border-border lg:block`} aria-label={locale === "ta" ? "முக்கிய வழிசெலுத்தல்" : "Main navigation"}>
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-2 text-sm sm:px-6 lg:flex-row lg:items-center lg:gap-7 lg:px-8">
          <Link to="/shop" className="py-2 font-semibold text-foreground hover:text-accent-foreground" onClick={() => setMenuOpen(false)}>{text(locale, "shop")}</Link>
          {categories.slice(0, 5).map((category) => (
            <Link key={category.slug} to="/shop" search={{ category: category.slug }} className="py-2 text-muted-foreground transition-colors hover:text-foreground" onClick={() => setMenuOpen(false)}>
              {locale === "ta" ? category.tamilName : category.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

function StoreFooter() {
  const { locale } = useStorefront();
  const footerLinks: { to: string; key: CopyKey }[] = [
    { to: "/about", key: "about" },
    { to: "/locations", key: "locations" },
    { to: "/contact", key: "contact" },
    { to: "/faq", key: "faq" },
    { to: "/privacy", key: "privacy" },
    { to: "/terms", key: "terms" },
  ];
  return (
    <footer className="mt-16 border-t border-border bg-secondary/45">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Link to="/" className="text-lg font-bold text-foreground">Ravi Eversilver Mart</Link>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{text(locale, "locationPlaceholder")}</p>
          <p className="mt-4 max-w-lg text-xs leading-5 text-muted-foreground">{text(locale, "demoDisclaimer")}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">{locale === "ta" ? "கடையை ஆராயுங்கள்" : "Explore"}</h2>
          <div className="mt-3 grid gap-2 text-sm text-muted-foreground">
            <Link to="/shop" className="hover:text-foreground">{text(locale, "allProducts")}</Link>
            <Link to="/account" className="hover:text-foreground">{text(locale, "myAccount")}</Link>
            <Link to="/cart" className="hover:text-foreground">{text(locale, "cart")}</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-foreground">{locale === "ta" ? "தகவல்" : "Information"}</h2>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-muted-foreground">
            {footerLinks.map(({ to, key }) => <Link key={key} to={to} className="hover:text-foreground">{text(locale, key)}</Link>)}
          </div>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} Ravi Eversilver Mart</span>
          <span>{locale === "ta" ? "விளக்கத்திற்கான மாதிரி கடை அனுபவம்" : "Illustrative demo storefront · No live orders or payments"}</span>
        </div>
      </div>
    </footer>
  );
}

export function PageHeading({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold leading-tight text-foreground sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export function ProductCard({ product, showCategory = false }: { product: StoreProduct; showCategory?: boolean }) {
  const { locale, wishlist, toggleWishlist, addToCart } = useStorefront();
  const saved = wishlist.includes(product.id);
  const productName = locale === "ta" ? product.tamilName : product.name;
  return (
    <article className="group min-w-0 border border-border bg-background transition-shadow hover:shadow-md">
      <div className="relative">
        <Link to="/product/$slug" params={{ slug: product.slug }} className="block aspect-square overflow-hidden bg-secondary/35" aria-label={productName}>
          <img src={product.image} alt={productName} loading="lazy" className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.03]" />
        </Link>
        {product.compareAtPrice && <Badge className="absolute left-3 top-3 rounded-sm bg-accent text-accent-foreground">{locale === "ta" ? "சலுகை" : "Offer"}</Badge>}
        <Button variant="secondary" size="icon" className="absolute right-2 top-2 bg-background/90" aria-label={saved ? (locale === "ta" ? "விருப்பத்திலிருந்து நீக்கு" : "Remove from wishlist") : text(locale, "saveItem")} onClick={() => toggleWishlist(product.id)}>
          <Heart className={saved ? "fill-current text-accent-foreground" : ""} />
        </Button>
      </div>
      <div className="flex min-h-36 flex-col p-3 sm:p-4">
        {showCategory && <p className="mb-1 text-[11px] text-muted-foreground">{getCategoryName(locale, product.category)}</p>}
        <p className="text-xs text-muted-foreground">{product.brand}</p>
        <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-1 line-clamp-2 min-h-10 text-sm font-medium leading-5 text-foreground hover:underline">{productName}</Link>
        <div className="mt-auto flex flex-wrap items-baseline gap-2 pt-3">
          <span className="font-semibold text-foreground">{formatRupees(product.price)}</span>
          {product.compareAtPrice && <span className="text-xs text-muted-foreground line-through">{formatRupees(product.compareAtPrice)}</span>}
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground">{product.stock === "limited" ? text(locale, "stockLimited") : product.stock === "unavailable" ? text(locale, "stockUnavailable") : text(locale, "stockAvailable")}</span>
          <Button size="sm" variant="outline" disabled={product.stock === "unavailable"} className="h-8 shrink-0 rounded-sm px-2.5 text-xs" onClick={() => { addToCart(product.id); toast.success(text(locale, "added")); }}>
            <ShoppingBag className="size-3.5" />{product.stock === "unavailable" ? (locale === "ta" ? "இல்லை" : "Unavailable") : (locale === "ta" ? "சேர்" : "Add")}
          </Button>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ items, showCategory = false }: { items: StoreProduct[]; showCategory?: boolean }) {
  return <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{items.map((product) => <ProductCard key={product.id} product={product} showCategory={showCategory} />)}</div>;
}

export function CategoryTile({ slug, name, tamilName, image }: { slug: string; name: string; tamilName: string; image?: string }) {
  const { locale } = useStorefront();
  return (
    <Link to="/shop" search={{ category: slug }} className="group flex items-center gap-3 border-b border-border py-3 text-foreground transition-colors hover:border-primary sm:flex-col sm:items-stretch sm:border sm:p-3">
      <div className="aspect-[4/3] w-20 shrink-0 overflow-hidden bg-secondary/35 sm:w-full">
        {image ? <img src={image} alt="" loading="lazy" className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105" /> : <PackageCheck className="m-auto size-9 text-muted-foreground" />}
      </div>
      <div className="flex min-w-0 flex-1 items-center justify-between gap-2 sm:items-start">
        <span className="text-sm font-medium leading-5">{locale === "ta" ? tamilName : name}</span>
        <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center border border-dashed border-border px-6 py-12 text-center">
      <span className="mb-4 grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground"><ShoppingBag className="size-5" /></span>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function DemoNotice({ children }: { children: ReactNode }) {
  return <div className="border-l-2 border-accent bg-secondary/55 px-4 py-3 text-sm leading-6 text-muted-foreground">{children}</div>;
}

export function PageContainer({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">{children}</div>;
}