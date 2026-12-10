import { Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, MapPin, PackageCheck, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CategoryTile,
  PageContainer,
  ProductGrid,
} from "@/components/storefront/storefront-shell";
import { brands, categories, copy, products, text } from "@/lib/store-data";
import { useStorefront } from "@/lib/storefront-context";

export function HomePage() {
  const { locale } = useStorefront();
  const featuredProducts = products.filter((product) => product.featured).slice(0, 4);
  const offerProducts = products.filter((product) => product.compareAtPrice).slice(0, 4);

  return (
    <div>
      <section className="store-hero text-primary-foreground">
        <img
          className="store-hero__image"
          src="/images/storefront-hero.png"
          alt={locale === "ta" ? "சமையலறையில் எஃகு பாத்திரங்கள்" : "Cookware and stainless-steel tableware in a home kitchen"}
          fetchPriority="high"
        />
        <div className="store-hero__veil" aria-hidden="true" />
        <div className="store-hero__content">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground/80">
              {text(locale, "welcome")}
            </p>
            <h1 className="max-w-xl text-4xl font-semibold leading-tight sm:text-5xl">
              {text(locale, "heroTitle")}
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-6 text-primary-foreground/90 sm:text-base sm:leading-7">
              {text(locale, "heroBody")}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild variant="secondary" size="lg">
                <Link to="/shop">
                  {text(locale, "shopNow")}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <span className="text-xs text-primary-foreground/80">
                {locale === "ta" ? "மாதிரி கடை அனுபவம்" : "Illustrative demo storefront"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <PageContainer>
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">{text(locale, "curatedNote")}</p>
          <Button asChild variant="link" className="h-auto px-0 text-foreground">
            <Link to="/shop">
              {text(locale, "viewAll")}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <CategoryTile key={category.slug} {...category} />
          ))}
        </div>
      </PageContainer>

      <section className="store-section border-y border-border bg-card" id="favorites">
        <PageContainer>
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground">
                {text(locale, "featuredCollection")}
              </p>
              <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">
                {text(locale, "featuredHeading")}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {locale === "ta" ? "இந்த மாதிரி பட்டியலில் தேர்ந்தெடுத்த பொருட்கள்" : "A curated selection from this illustrative catalog"}
              </p>
            </div>
            <Button asChild variant="outline">
              <Link to="/shop">{text(locale, "browseRange")}</Link>
            </Button>
          </div>
          <ProductGrid items={featuredProducts} showCategory />
        </PageContainer>
      </section>

      <PageContainer>
        <section className="store-section" id="offers">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground">
                {text(locale, "offer")}
              </p>
              <h2 className="text-2xl font-semibold sm:text-3xl">
                {locale === "ta" ? "சிறப்பு விலைகள் · மாதிரி" : "Special offers · demo prices"}
              </h2>
            </div>
            <Button asChild variant="link" className="h-auto px-0">
              <Link to="/shop">{text(locale, "viewAll")}<ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
          <ProductGrid items={offerProducts} showCategory />
          <p className="mt-4 text-xs text-muted-foreground">{text(locale, "demoDisclaimer")}</p>
        </section>
      </PageContainer>

      <section className="store-section border-y border-border bg-secondary/55">
        <PageContainer>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground">
                {locale === "ta" ? "இந்த மாதிரி தேர்வில்" : "In this demo selection"}
              </p>
              <h2 className="text-2xl font-semibold sm:text-3xl">{text(locale, "trustedBrands")}</h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {brands.map((brand) => (
              <Button asChild key={brand} variant="outline" className="rounded-sm bg-card">
                <Link to="/shop" search={{ brand }}>{brand}</Link>
              </Button>
            ))}
          </div>
        </PageContainer>
      </section>

      <PageContainer>
        <section className="store-section grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground">
              {text(locale, "whyShop")}
            </p>
            <h2 className="text-2xl font-semibold sm:text-3xl">{text(locale, "whyBody")}</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              {locale === "ta"
                ? "பொருட்களை ஒப்பிட்டு, விருப்பத்தில் சேமித்து, மாதிரி ஆர்டர் பயணத்தை முயற்சிக்கலாம்."
                : "Compare products, save favourites, and explore a simulated shopping journey. No real orders or payments are sent."}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="border-t-2 border-accent py-4">
              <PackageCheck className="size-5 text-accent-foreground" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold">{locale === "ta" ? "ஒழுங்கான தேர்வு" : "A considered range"}</h3>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{locale === "ta" ? "சமையல் மற்றும் வீட்டு அத்தியாவசியங்கள்" : "Kitchenware and home essentials together"}</p>
            </div>
            <div className="border-t-2 border-accent py-4">
              <BadgeCheck className="size-5 text-accent-foreground" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold">{locale === "ta" ? "தெளிவான மாதிரி" : "Clear demo details"}</h3>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{locale === "ta" ? "விலை மற்றும் இருப்பு எடுத்துக்காட்டுகள்" : "Illustrative prices and availability"}</p>
            </div>
            <div className="border-t-2 border-accent py-4">
              <Sparkles className="size-5 text-accent-foreground" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold">{locale === "ta" ? "எளிய அனுபவம்" : "A simple experience"}</h3>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{locale === "ta" ? "ஆராயுங்கள், ஒப்பிடுங்கள், சேமியுங்கள்" : "Browse, compare, and save for later"}</p>
            </div>
          </div>
        </section>
      </PageContainer>

      <section className="store-section border-y border-border bg-primary text-primary-foreground">
        <PageContainer>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <MapPin className="mt-1 size-5 shrink-0 text-primary-foreground/80" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground/75">
                  {text(locale, "visitNote")}
                </p>
                <h2 className="mt-2 text-2xl font-semibold">{copy.en.location}</h2>
                <p className="mt-2 text-sm text-primary-foreground/80">{text(locale, "locationPlaceholder")}</p>
              </div>
            </div>
            <Button asChild variant="secondary">
              <Link to="/locations">{text(locale, "locations")}<ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </PageContainer>
      </section>
    </div>
  );
}