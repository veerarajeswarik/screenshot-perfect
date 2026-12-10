import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import type { Locale } from "@/lib/store-data";

type CartLine = { productId: string; quantity: number };
type DemoUser = { name: string; email: string };
type Fulfillment = "delivery" | "pickup";
type DemoOrder = {
  id: string;
  placedAt: string;
  items: CartLine[];
  total: number;
  fulfillment: Fulfillment;
  address: string;
  payment: string;
};
type DemoReservation = { id: string; productId: string; createdAt: string };
type DemoInquiry = { id: string; name: string; email: string; message: string; createdAt: string };
type StoreState = {
  locale: Locale;
  cart: CartLine[];
  wishlist: string[];
  user: DemoUser | null;
  orders: DemoOrder[];
  reservations: DemoReservation[];
  savedAddresses: string[];
  inquiries: DemoInquiry[];
};
type PlaceOrderInput = { total: number; fulfillment: Fulfillment; address: string; payment: string };
type StorefrontValue = StoreState & {
  addToCart: (productId: string, quantity?: number) => void;
  setCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  setLocale: (locale: Locale) => void;
  signIn: (user: DemoUser) => void;
  signOut: () => void;
  placeOrder: (input: PlaceOrderInput) => DemoOrder | null;
  reserveProduct: (productId: string) => DemoReservation;
  saveAddress: (address: string) => void;
  saveInquiry: (input: Omit<DemoInquiry, "id" | "createdAt">) => void;
  ready: boolean;
};

const STORAGE_KEY = "ravi-eversilver-demo-v1";
const initialState: StoreState = {
  locale: "en",
  cart: [],
  wishlist: [],
  user: null,
  orders: [],
  reservations: [],
  savedAddresses: [],
  inquiries: [],
};

const StorefrontContext = createContext<StorefrontValue | null>(null);

function parseSavedState(value: string): StoreState {
  const parsed: unknown = JSON.parse(value);
  if (typeof parsed !== "object" || parsed === null) return initialState;
  const candidate = parsed as Partial<StoreState>;
  return {
    locale: candidate.locale === "ta" ? "ta" : "en",
    cart: Array.isArray(candidate.cart) ? candidate.cart : [],
    wishlist: Array.isArray(candidate.wishlist) ? candidate.wishlist : [],
    user: candidate.user ?? null,
    orders: Array.isArray(candidate.orders) ? candidate.orders : [],
    reservations: Array.isArray(candidate.reservations) ? candidate.reservations : [],
    savedAddresses: Array.isArray(candidate.savedAddresses) ? candidate.savedAddresses : [],
    inquiries: Array.isArray(candidate.inquiries) ? candidate.inquiries : [],
  };
}

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(initialState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setState(parseSavedState(saved));
    } catch {
      setState(initialState);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The demo remains usable if browser storage is unavailable or full.
    }
  }, [ready, state]);

  const value = useMemo<StorefrontValue>(() => ({
    ...state,
    addToCart: (productId, quantity = 1) => setState((current) => {
      const existing = current.cart.find((line) => line.productId === productId);
      if (existing) {
        return { ...current, cart: current.cart.map((line) => line.productId === productId ? { ...line, quantity: line.quantity + quantity } : line) };
      }
      return { ...current, cart: [...current.cart, { productId, quantity }] };
    }),
    setCartQuantity: (productId, quantity) => setState((current) => ({
      ...current,
      cart: quantity < 1 ? current.cart.filter((line) => line.productId !== productId) : current.cart.map((line) => line.productId === productId ? { ...line, quantity } : line),
    })),
    removeFromCart: (productId) => setState((current) => ({ ...current, cart: current.cart.filter((line) => line.productId !== productId) })),
    clearCart: () => setState((current) => ({ ...current, cart: [] })),
    toggleWishlist: (productId) => setState((current) => ({
      ...current,
      wishlist: current.wishlist.includes(productId) ? current.wishlist.filter((id) => id !== productId) : [...current.wishlist, productId],
    })),
    setLocale: (locale) => setState((current) => ({ ...current, locale })),
    signIn: (user) => setState((current) => ({ ...current, user })),
    signOut: () => setState((current) => ({ ...current, user: null })),
    placeOrder: (input) => {
      if (state.cart.length === 0) return null;
      const order: DemoOrder = {
        id: `REM-${Date.now().toString().slice(-7)}`,
        placedAt: new Date().toISOString(),
        items: state.cart.map((line) => ({ ...line })),
        total: input.total,
        fulfillment: input.fulfillment,
        address: input.address,
        payment: input.payment,
      };
      setState((current) => ({ ...current, orders: [order, ...current.orders], cart: [] }));
      return order;
    },
    reserveProduct: (productId) => {
      const reservation: DemoReservation = { id: `RSV-${Date.now().toString().slice(-6)}`, productId, createdAt: new Date().toISOString() };
      setState((current) => ({ ...current, reservations: [reservation, ...current.reservations] }));
      return reservation;
    },
    saveAddress: (address) => setState((current) => ({ ...current, savedAddresses: [address, ...current.savedAddresses.filter((saved) => saved !== address)] })),
    saveInquiry: (input) => setState((current) => ({
      ...current,
      inquiries: [{ ...input, id: `INQ-${Date.now().toString().slice(-6)}`, createdAt: new Date().toISOString() }, ...current.inquiries],
    })),
    ready,
  }), [ready, state]);

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}

export function useStorefront(): StorefrontValue {
  const context = useContext(StorefrontContext);
  if (!context) throw new Error("useStorefront must be used within StorefrontProvider");
  return context;
}