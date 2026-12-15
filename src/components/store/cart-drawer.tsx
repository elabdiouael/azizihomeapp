"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useStore } from "./store-provider";
import { SmartImage } from "@/components/smart-image";
import { formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const { dict, lang, settings } = useStore();
  const threshold = settings.freeShippingThreshold;
  if (!threshold) return null;
  const left = threshold - subtotal;
  const pct = Math.min(100, (subtotal / threshold) * 100);
  return (
    <div className="rounded-xl bg-linen/70 p-3.5">
      <p className="flex items-center gap-2 text-[13px] font-medium">
        <Truck className="size-4 shrink-0 text-clay" />
        {left > 0 ? t(dict, "freeShippingLeft", { n: formatPrice(left, lang) }) : dict.freeShippingReached}
      </p>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-sand">
        <div className="h-full rounded-full bg-clay transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function QtyControl({
  value,
  onChange,
  max,
  size = "sm",
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  size?: "sm" | "lg";
}) {
  const h = size === "lg" ? "h-12" : "h-9";
  const w = size === "lg" ? "w-11" : "w-8";
  return (
    <div className={`inline-flex ${h} items-center rounded-full border border-ink/15 bg-white`}>
      <button type="button" onClick={() => onChange(value - 1)} className={`grid ${h} ${w} place-items-center rounded-s-full hover:text-clay`} aria-label="-">
        <Minus className="size-3.5" />
      </button>
      <span className="min-w-7 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={max != null && value >= max}
        className={`grid ${h} ${w} place-items-center rounded-e-full hover:text-clay disabled:opacity-30`}
        aria-label="+"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function CartDrawer() {
  const { cartOpen, setCartOpen, items, dict, lang, subtotal, setQty, remove } = useStore();

  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={dict.yourCart}>
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
      <aside
        className={`absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-cream shadow-2xl ${
          lang === "ar" ? "animate-slide-in-rtl" : "animate-slide-in"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-ink/5 px-5">
          <h2 className="font-display text-2xl font-semibold">
            {dict.yourCart} <span className="text-base text-stone">({items.reduce((s, i) => s + i.qty, 0)})</span>
          </h2>
          <button onClick={() => setCartOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-linen" aria-label={dict.close}>
            <X className="size-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="grid size-20 place-items-center rounded-full bg-linen">
              <ShoppingBag className="size-8 text-stone" />
            </div>
            <p className="text-ink-soft">{dict.emptyCart}</p>
            <Link href="/boutique" onClick={() => setCartOpen(false)} className="btn btn-primary">
              {dict.continueShopping}
            </Link>
          </div>
        ) : (
          <>
            <div className="px-5 pt-4">
              <FreeShippingBar subtotal={subtotal} />
            </div>
            <ul className="flex-1 divide-y divide-ink/5 overflow-y-auto px-5">
              {items.map((item) => {
                const name = lang === "ar" && item.nameAr ? item.nameAr : item.name;
                return (
                  <li key={`${item.id}-${item.color}`} className="flex gap-4 py-4">
                    <Link href={`/produit/${item.slug}`} onClick={() => setCartOpen(false)} className="shrink-0">
                      <SmartImage src={item.image} alt={name} label={item.name} className="size-24 rounded-xl" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/produit/${item.slug}`} onClick={() => setCartOpen(false)} className="line-clamp-2 text-sm font-medium hover:text-clay">
                          {name}
                        </Link>
                        <button onClick={() => remove(item.id, item.color)} className="shrink-0 p-1 text-stone hover:text-clay" aria-label={dict.remove}>
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      {item.color && <p className="mt-0.5 text-xs text-stone">{dict.color}: {item.color}</p>}
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <QtyControl value={item.qty} max={item.stock} onChange={(v) => setQty(item.id, item.color, v)} />
                        <span className="text-sm font-semibold">{formatPrice(item.price * item.qty, lang)}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="space-y-3 border-t border-ink/5 bg-white/60 p-5">
              <div className="flex items-center justify-between">
                <span className="text-ink-soft">{dict.subtotal}</span>
                <span className="text-lg font-semibold">{formatPrice(subtotal, lang)}</span>
              </div>
              <Link href="/commande" onClick={() => setCartOpen(false)} className="btn btn-primary w-full py-4">
                {dict.checkout}
              </Link>
              <p className="text-center text-xs text-stone">{dict.secureOrder}</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
