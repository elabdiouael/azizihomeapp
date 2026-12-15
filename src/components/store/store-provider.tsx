"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import type { Dict, Lang } from "@/lib/i18n";

export type CartItem = {
  id: number;
  slug: string;
  name: string;
  nameAr?: string | null;
  image?: string | null;
  price: number;
  qty: number;
  color?: string | null;
  stock: number;
};

export type PublicSettings = {
  storeName: string;
  whatsapp: string;
  shippingFee: number;
  freeShippingThreshold: number;
};

type Ctx = {
  lang: Lang;
  dict: Dict;
  settings: PublicSettings;
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: CartItem, opts?: { open?: boolean }) => void;
  setQty: (id: number, color: string | null | undefined, qty: number) => void;
  remove: (id: number, color: string | null | undefined) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  wishlist: number[];
  toggleWish: (id: number) => void;
  hydrated: boolean;
};

const StoreContext = createContext<Ctx | null>(null);

const CART_KEY = "azizi_cart_v1";
const WISH_KEY = "azizi_wish_v1";

const sameLine = (a: CartItem, id: number, color?: string | null) =>
  a.id === id && (a.color ?? "") === (color ?? "");

export function StoreProvider({
  children,
  lang,
  dict,
  settings,
}: {
  children: React.ReactNode;
  lang: Lang;
  dict: Dict;
  settings: PublicSettings;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      const w = JSON.parse(localStorage.getItem(WISH_KEY) || "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
      if (Array.isArray(c)) setItems(c);
      if (Array.isArray(w)) setWishlist(w);
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  const add = useCallback((item: CartItem, opts?: { open?: boolean }) => {
    setItems((prev) => {
      const existing = prev.find((p) => sameLine(p, item.id, item.color));
      if (existing) {
        return prev.map((p) =>
          sameLine(p, item.id, item.color)
            ? { ...p, ...item, qty: Math.min(p.qty + item.qty, Math.max(item.stock, 1)) }
            : p,
        );
      }
      return [...prev, { ...item, qty: Math.min(item.qty, Math.max(item.stock, 1)) }];
    });
    if (opts?.open !== false) setCartOpen(true);
  }, []);

  // close the drawer whenever the route changes (e.g. "buy now" → /commande)
  const pathname = usePathname();
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync UI with navigation
    setCartOpen(false);
  }, [pathname]);

  const setQty = useCallback((id: number, color: string | null | undefined, qty: number) => {
    setItems((prev) =>
      prev
        .map((p) => (sameLine(p, id, color) ? { ...p, qty: Math.max(0, Math.min(qty, p.stock || qty)) } : p))
        .filter((p) => p.qty > 0),
    );
  }, []);

  const remove = useCallback((id: number, color: string | null | undefined) => {
    setItems((prev) => prev.filter((p) => !sameLine(p, id, color)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const toggleWish = useCallback((id: number) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      dict,
      settings,
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: items.reduce((s, i) => s + i.qty * i.price, 0),
      add,
      setQty,
      remove,
      clear,
      cartOpen,
      setCartOpen,
      wishlist,
      toggleWish,
      hydrated,
    }),
    [lang, dict, settings, items, add, setQty, remove, clear, cartOpen, wishlist, toggleWish, hydrated],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
