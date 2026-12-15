"use client";

import Link from "next/link";
import { Heart, Plus, ShoppingBag } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { useStore } from "./store-provider";
import { discountPercent, formatPrice } from "@/lib/format";

export type { CardProduct } from "@/lib/card";
import type { CardProduct } from "@/lib/card";


export function ProductCard({ product, priority }: { product: CardProduct; priority?: boolean }) {
  const { lang, dict, add, wishlist, toggleWish } = useStore();
  const name = lang === "ar" && product.nameAr ? product.nameAr : product.name;
  const off = discountPercent(product.price, product.compareAtPrice);
  const isNew = !!product.isNew;
  const wished = wishlist.includes(product.id);
  const soldOut = product.stock <= 0;

  const addToCart = () =>
    add({
      id: product.id,
      slug: product.slug,
      name: product.name,
      nameAr: product.nameAr,
      image: product.images[0],
      price: product.price,
      qty: 1,
      color: product.colors[0] ?? null,
      stock: product.stock,
    });

  return (
    <div className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-linen">
        <Link href={`/produit/${product.slug}`} className="absolute inset-0" aria-label={name}>
          <SmartImage
            src={product.images[0]}
            alt={name}
            label={product.name}
            loading={priority ? "eager" : "lazy"}
            className={`absolute inset-0 size-full transition duration-[900ms] ease-[var(--ease-soft)] group-hover:scale-[1.05] ${
              product.images[1] ? "md:group-hover:opacity-0" : ""
            } ${soldOut ? "opacity-70 grayscale-[30%]" : ""}`}
          />
          {product.images[1] && (
            <SmartImage
              src={product.images[1]}
              alt=""
              label={product.name}
              className="absolute inset-0 hidden size-full opacity-0 transition duration-[900ms] ease-[var(--ease-soft)] group-hover:scale-[1.05] group-hover:opacity-100 md:block"
            />
          )}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/25 to-transparent opacity-0 transition duration-500 md:group-hover:opacity-100" />
        </Link>
        <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {off > 0 && (
            <span className="rounded-full bg-clay px-2.5 py-1 text-[11px] font-bold tracking-wide text-white">-{off}%</span>
          )}
          {isNew && !off && (
            <span className="rounded-full bg-cream/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-ink backdrop-blur">
              {dict.new}
            </span>
          )}
          {soldOut && (
            <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-bold text-white">
              {dict.outOfStock}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => toggleWish(product.id)}
          aria-label={dict.wishlist}
          aria-pressed={wished}
          className="absolute end-3 top-3 grid size-9 place-items-center rounded-full bg-cream/90 text-ink shadow-sm backdrop-blur transition hover:scale-110 active:scale-95"
        >
          <Heart className={`size-4 transition ${wished ? "fill-clay text-clay" : ""}`} />
        </button>
        {!soldOut && (
          <>
            {/* mobile: compact round button */}
            <button
              type="button"
              onClick={addToCart}
              aria-label={dict.addToCart}
              className="absolute bottom-3 end-3 grid size-10 place-items-center rounded-full bg-ink text-cream shadow-lg transition active:scale-95 md:hidden"
            >
              <Plus className="size-5" />
            </button>
            {/* desktop: full-width bar that slides up on hover */}
            <button
              type="button"
              onClick={addToCart}
              className="absolute inset-x-3 bottom-3 hidden h-11 items-center justify-center gap-2 rounded-full bg-cream/95 text-sm font-semibold text-ink shadow-lg backdrop-blur transition duration-500 ease-[var(--ease-soft)] hover:bg-ink hover:text-cream md:flex md:translate-y-[140%] md:group-focus-within:translate-y-0 md:group-hover:translate-y-0"
            >
              <ShoppingBag className="size-4" /> {dict.addToCart}
            </button>
          </>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-1.5 px-0.5">
        <Link href={`/produit/${product.slug}`} className="line-clamp-2 min-h-[2.75em] text-[15px] font-medium leading-snug transition hover:text-clay">
          {name}
        </Link>
        <div>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold tabular-nums text-ink">{formatPrice(product.price, lang)}</span>
            {off > 0 && (
              <span className="text-[13px] tabular-nums text-stone line-through">{formatPrice(product.compareAtPrice!, lang)}</span>
            )}
          </div>
          <p className="mt-1 h-4 text-[11px] font-medium uppercase leading-4 tracking-wider text-stone">
            {product.colors.length > 1 && `${product.colors.length} ${lang === "ar" ? "ألوان" : "coloris"}`}
          </p>
        </div>
      </div>
    </div>
  );
}
