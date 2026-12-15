"use client";

import Link from "next/link";
import { Heart, Plus } from "lucide-react";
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

  return (
    <div className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-linen">
        <Link href={`/produit/${product.slug}`} className="absolute inset-0" aria-label={name}>
          <SmartImage
            src={product.images[0]}
            alt={name}
            label={product.name}
            loading={priority ? "eager" : "lazy"}
            className={`absolute inset-0 size-full transition duration-700 ease-[var(--ease-soft)] group-hover:scale-[1.04] ${
              product.images[1] ? "group-hover:opacity-0" : ""
            }`}
          />
          {product.images[1] && (
            <SmartImage
              src={product.images[1]}
              alt=""
              label={product.name}
              className="absolute inset-0 size-full opacity-0 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
            />
          )}
        </Link>
        <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {off > 0 && (
            <span className="rounded-full bg-clay px-2.5 py-1 text-[11px] font-bold text-white">-{off}%</span>
          )}
          {isNew && !off && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink backdrop-blur">
              {dict.new}
            </span>
          )}
          {soldOut && (
            <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-bold text-white">
              {dict.outOfStock}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => toggleWish(product.id)}
          aria-label={dict.wishlist}
          aria-pressed={wished}
          className="absolute end-3 top-3 grid size-9 place-items-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition hover:scale-110"
        >
          <Heart className={`size-4 ${wished ? "fill-clay text-clay" : ""}`} />
        </button>
        {!soldOut && (
          <button
            type="button"
            onClick={() =>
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
              })
            }
            aria-label={dict.addToCart}
            className="absolute bottom-3 end-3 grid size-10 place-items-center rounded-full bg-ink text-cream shadow-lg transition duration-300 hover:bg-clay md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
          >
            <Plus className="size-5" />
          </button>
        )}
      </div>

      <div className="mt-3.5 flex flex-1 flex-col gap-1 px-0.5">
        <Link href={`/produit/${product.slug}`} className="line-clamp-2 text-[15px] font-medium leading-snug hover:text-clay">
          {name}
        </Link>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
          <span className="font-semibold text-ink">{formatPrice(product.price, lang)}</span>
          {off > 0 && (
            <span className="text-sm text-stone line-through">{formatPrice(product.compareAtPrice!, lang)}</span>
          )}
        </div>
        {product.colors.length > 1 && (
          <p className="text-xs text-stone">
            {product.colors.length} {lang === "ar" ? "ألوان" : "coloris"}
          </p>
        )}
      </div>
    </div>
  );
}
