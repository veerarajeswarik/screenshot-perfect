import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, MapPin, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { DemoNotice, EmptyState, PageContainer, PageHeading } from "@/components/storefront/storefront-shell";
import { formatRupees, getProduct, products, text } from "@/lib/store-data";
import { useStorefront } from "@/lib/storefront-context";

type Fulfillment = "delivery" | "pickup";
type DemoPayment = "pay-on-delivery" | "pay-at-store";

export function CheckoutPage() {
  const { locale, user, cart, savedAddresses, saveAddress, placeOrder, ready } = useStorefront();
  const navigate = useNavigate();
  const [fulfillment, setFulfillment] = useState<Fulfillment>("delivery");
  const [payment, setPayment] = useState<DemoPayment>("pay-on-delivery");
  const [address, setAddress] = useState("");
  const lines = cart.flatMap((line) => {
    const product = getProduct(products.find((candidate) => candidate.id === line.productId)?.slug ?? "");
    return product ? [{ product, quantity: line.quantity }] : [];
  });
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  useEffect(() => {
    if (!address && savedAddresses.length > 0) setAddress(savedAddresses[0] ?? "");
  }, [address, savedAddresses]);

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      toast.error(text(locale, "loginRequired"));
      return;
    }
    if (fulfillment === "delivery" && !address.trim()) {
      toast.error(locale === "ta" ? "டெலிவரி முகவரியை உள்ளிடுங்கள்." : "Enter a delivery address to continue.");
      return;
    }
    const order = placeOrder({
      total,
      fulfillment,
      address: fulfillment === "delivery" ? address.trim() : (locale === "ta" ? "கடையில் பெறுதல்" : "Store pickup"),
      payment: payment === "pay-on-delivery"
        ? (locale === "ta" ? "பெறும்போது செலுத்துதல் · மாதிரி" : "Pay on delivery · demo")
        : (locale === "ta" ? "கடையில் செலுத்துதல் · மாதிரி" : "Pay at store · demo"),
    });
    if (!order) return;
    if (fulfillment === "delivery") saveAddress(address.trim());
    void navigate({ to: "/order/$orderId", params: { orderId: order.id } });
  }

  if (!ready) {
    return <PageContainer><p className="py-16 text-center text-sm text-muted-foreground">{locale === "ta" ? "ஏற்றுகிறது…" : "Loading your checkout…"}</p></PageContainer>;
  }

  if (lines.length === 0) {
    return (
      <PageContainer>
        <PageHeading title={text(locale, "checkout")} />
        <EmptyState title={text(locale, "cartEmpty")} description={locale === "ta" ? "செக்அவுட்டைத் தொடங்க முதலில் பொருட்களைச் சேர்க்கவும்." : "Add a product to your cart before starting checkout."} action={<Button asChild><Link to="/shop">{text(locale, "continueShopping")}</Link></Button>} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeading title={locale === "ta" ? "மாதிரி செக்அவுட்" : "Demo checkout"} description={text(locale, "demoDisclaimer")} />
      {!user ? (
        <div className="mb-6 border border-border bg-card p-5">
          <p className="text-sm font-medium">{text(locale, "loginRequired")}</p>
          <Button asChild className="mt-4"><Link to="/account" search={{ returnTo: "/checkout" }}>{text(locale, "signIn")}<ArrowRight aria-hidden="true" /></Link></Button>
        </div>
      ) : (
        <form className="grid gap-8 lg:grid-cols-[1fr_21rem]" onSubmit={submitOrder}>
          <div className="space-y-8">
            <section>
              <h2 className="text-lg font-semibold">{locale === "ta" ? "வாடிக்கையாளர்" : "Customer"}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="border border-border bg-card px-4 py-3">
                  <p className="text-xs text-muted-foreground">{text(locale, "name")}</p>
                  <p className="mt-1 text-sm font-medium">{user.name}</p>
                </div>
                <div className="border border-border bg-card px-4 py-3">
                  <p className="text-xs text-muted-foreground">{text(locale, "email")}</p>
                  <p className="mt-1 break-all text-sm font-medium">{user.email}</p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold">{text(locale, "fulfillment")}</h2>
              <RadioGroup value={fulfillment} onValueChange={(value) => {
                if (value === "delivery" || value === "pickup") setFulfillment(value);
              }} className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-start gap-3 border border-border bg-card p-4">
                  <RadioGroupItem value="delivery" className="mt-0.5" />
                  <span><span className="block text-sm font-medium">{text(locale, "delivery")}</span><span className="mt-1 block text-xs text-muted-foreground">{locale === "ta" ? "முகவரி தேவை" : "Address required"}</span></span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 border border-border bg-card p-4">
                  <RadioGroupItem value="pickup" className="mt-0.5" />
                  <span><span className="block text-sm font-medium">{text(locale, "pickup")}</span><span className="mt-1 block text-xs text-muted-foreground">{locale === "ta" ? "கடை உறுதிப்படுத்தல் தேவை" : "Store confirmation required"}</span></span>
                </label>
              </RadioGroup>
              {fulfillment === "delivery" && (
                <div className="mt-4">
                  <label htmlFor="delivery-address" className="mb-2 block text-sm font-medium">{text(locale, "deliveryAddress")}</label>
                  <Textarea id="delivery-address" value={address} onChange={(event) => setAddress(event.target.value)} placeholder={text(locale, "addressPlaceholder")} required />
                  {savedAddresses.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {savedAddresses.map((savedAddress) => (
                        <Button key={savedAddress} type="button" size="sm" variant="outline" onClick={() => setAddress(savedAddress)}>
                          <MapPin aria-hidden="true" />{savedAddress}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            <section>
              <h2 className="text-lg font-semibold">{text(locale, "paymentMethod")}</h2>
              <DemoNotice>{text(locale, "demoPayment")}</DemoNotice>
              <RadioGroup value={payment} onValueChange={(value) => {
                if (value === "pay-on-delivery" || value === "pay-at-store") setPayment(value);
              }} className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-start gap-3 border border-border bg-card p-4">
                  <RadioGroupItem value="pay-on-delivery" className="mt-0.5" />
                  <span className="text-sm font-medium">{text(locale, "payOnDelivery")}</span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 border border-border bg-card p-4">
                  <RadioGroupItem value="pay-at-store" className="mt-0.5" />
                  <span className="text-sm font-medium">{locale === "ta" ? "கடையில் செலுத்துதல் · மாதிரி மட்டும்" : "Pay at store · demo only"}</span>
                </label>
              </RadioGroup>
            </section>
          </div>

          <aside className="h-fit border border-border bg-card p-5">
            <h2 className="text-lg font-semibold">{locale === "ta" ? "ஆர்டர் சுருக்கம்" : "Order summary"}</h2>
            <div className="mt-4 space-y-3 border-b border-border pb-4">
              {lines.map(({ product, quantity }) => (
                <div key={product.id} className="flex justify-between gap-3 text-sm">
                  <span className="min-w-0">{locale === "ta" ? product.tamilName : product.name} <span className="text-muted-foreground">× {quantity}</span></span>
                  <span className="shrink-0">{formatRupees(product.price * quantity)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between gap-4 py-4 font-semibold">
              <span>{text(locale, "estimatedTotal")}</span><span>{formatRupees(total)}</span>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">{text(locale, "demoTotalNote")}</p>
            <Button className="mt-5 w-full" type="submit"><Check aria-hidden="true" />{text(locale, "placeOrder")}</Button>
            <p className="mt-3 text-center text-[11px] leading-5 text-muted-foreground">{locale === "ta" ? "கார்டு விவரங்கள் கேட்கப்படாது." : "No card details are collected."}</p>
          </aside>
        </form>
      )}
    </PageContainer>
  );
}

export function OrderPage({ orderId }: { orderId: string }) {
  const { locale, orders, ready } = useStorefront();
  const order = orders.find((candidate) => candidate.id === orderId);

  if (!ready) return <PageContainer><p className="py-16 text-center text-sm text-muted-foreground">{locale === "ta" ? "ஏற்றுகிறது…" : "Loading order details…"}</p></PageContainer>;
  if (!order) {
    return <PageContainer><EmptyState title={locale === "ta" ? "ஆர்டர் கிடைக்கவில்லை" : "Order not found"} description={text(locale, "noOrders")} action={<Button asChild><Link to="/account">{text(locale, "myAccount")}</Link></Button>} /></PageContainer>;
  }

  const placedDate = new Date(order.placedAt).toLocaleDateString(locale === "ta" ? "ta-IN" : "en-IN", { dateStyle: "long" });

  return (
    <PageContainer>
      <section className="mx-auto max-w-2xl border border-border bg-card p-6 sm:p-9">
        <span className="grid size-12 place-items-center bg-secondary text-accent-foreground"><Check aria-hidden="true" /></span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground">{text(locale, "orderPlaced")}</p>
        <h1 className="mt-2 text-3xl font-semibold">{locale === "ta" ? "மாதிரி ஆர்டர் உறுதி" : "Demo order confirmed"}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{text(locale, "orderDisclaimer")}</p>
        <dl className="mt-7 divide-y divide-border border-y border-border">
          <DetailRow label={text(locale, "orderCode")} value={order.id} />
          <DetailRow label={locale === "ta" ? "தேதி" : "Placed"} value={placedDate} />
          <DetailRow label={text(locale, "fulfillment")} value={order.fulfillment === "pickup" ? text(locale, "pickup") : text(locale, "delivery")} />
          <DetailRow label={text(locale, "paymentMethod")} value={order.payment} />
          <DetailRow label={text(locale, "estimatedTotal")} value={formatRupees(order.total)} />
        </dl>
        <div className="mt-6">
          <h2 className="text-sm font-semibold">{locale === "ta" ? "பொருட்கள்" : "Items"}</h2>
          <ul className="mt-3 space-y-2">
            {order.items.map((line) => {
              const product = products.find((candidate) => candidate.id === line.productId);
              return product ? <li key={line.productId} className="flex justify-between gap-3 text-sm"><span>{locale === "ta" ? product.tamilName : product.name} × {line.quantity}</span><span>{formatRupees(product.price * line.quantity)}</span></li> : null;
            })}
          </ul>
        </div>
        <Button asChild className="mt-7"><Link to="/account">{text(locale, "myOrders")}<ArrowRight aria-hidden="true" /></Link></Button>
      </section>
    </PageContainer>
  );
}

export function ReservationPage({ reservationId }: { reservationId: string }) {
  const { locale, reservations, ready } = useStorefront();
  const reservation = reservations.find((candidate) => candidate.id === reservationId);
  const product = reservation ? products.find((candidate) => candidate.id === reservation.productId) : undefined;

  if (!ready) return <PageContainer><p className="py-16 text-center text-sm text-muted-foreground">{locale === "ta" ? "ஏற்றுகிறது…" : "Loading reservation…"}</p></PageContainer>;
  if (!reservation || !product) {
    return <PageContainer><EmptyState title={locale === "ta" ? "முன்பதிவு கிடைக்கவில்லை" : "Reservation not found"} description={text(locale, "noReservations")} action={<Button asChild><Link to="/shop">{text(locale, "continueShopping")}</Link></Button>} /></PageContainer>;
  }

  return (
    <PageContainer>
      <section className="mx-auto max-w-2xl border border-border bg-card p-6 sm:p-9">
        <span className="grid size-12 place-items-center bg-secondary text-accent-foreground"><ShoppingBag aria-hidden="true" /></span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-accent-foreground">{text(locale, "reserve")}</p>
        <h1 className="mt-2 text-3xl font-semibold">{locale === "ta" ? "மாதிரி முன்பதிவு கோரிக்கை" : "Demo reservation request"}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{text(locale, "reserveConfirm")}</p>
        <div className="mt-6 flex items-center gap-4 border-y border-border py-5">
          <div className="size-20 shrink-0 bg-secondary/45"><img src={product.image} alt={locale === "ta" ? product.tamilName : product.name} className="h-full w-full object-contain p-2" /></div>
          <div><p className="text-xs text-muted-foreground">{product.brand}</p><p className="mt-1 text-sm font-medium">{locale === "ta" ? product.tamilName : product.name}</p><p className="mt-1 text-xs text-muted-foreground">{locale === "ta" ? "குறிப்பு" : "Reference"}: {reservation.id}</p></div>
        </div>
        <DemoNotice>{text(locale, "branchNote")}</DemoNotice>
        <Button asChild className="mt-7"><Link to="/account">{text(locale, "reservations")}<ArrowRight aria-hidden="true" /></Link></Button>
      </section>
    </PageContainer>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return <div className="grid grid-cols-[minmax(7rem,0.75fr)_1fr] gap-4 py-3 text-sm"><dt className="text-muted-foreground">{label}</dt><dd className="break-words font-medium">{value}</dd></div>;
}