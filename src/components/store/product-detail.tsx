"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Heart, Ruler, Package, Truck, HandCoins, Share2 } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { WhatsAppIcon } from "@/components/icons";
import { QtyControl } from "./cart-drawer";
import { useStore } from "./store-provider";
import { discountPercent, formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";

export type DetailProduct = {
  id: number;
  slug: string;
  name: string;
  nameAr: string | null;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  images: string[];
  colors: string[];
  dimensions: string | null;
  material: string | null;
  sku: string | null;
  categoryName: string | null;
};

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [""];
  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {list.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto md:w-20 md:flex-col">
          {list.map((src, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-cream transition ${
                i === active ? "ring-clay" : "ring-transparent opacity-70 hover:opacity-100"
              }`}
              aria-label={`Image ${i + 1}`}
            >
              <SmartImage src={src} alt="" label={name} className="absolute inset-0 size-full" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-3xl bg-linen">
        <SmartImage key={active} src={list[active]} alt={name} label={name} loading="eager" className="absolute inset-0 size-full animate-fade-up" />
      </div>
    </div>
  );
}

export function ProductBuyBox({ product }: { product: DetailProduct }) {
  const { lang, dict, add, wishlist, toggleWish, settings } = useStore();
  const router = useRouter();
  const [color, setColor] = useState(product.colors[0] ?? null);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [copied, setCopied] = useState(false);
  const name = lang === "ar" && product.nameAr ? product.nameAr : product.name;
  const off = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.stock <= 0;
  const wished = wishlist.includes(product.id);

  const line = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    nameAr: product.nameAr,
    image: product.images[0],
    price: product.price,
    qty,
    color,
    stock: product.stock,
  };

  const onAdd = () => {
    add(line);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  const onBuyNow = () => {
    add(line, { open: false });
    router.push("/commande");
  };

  const openWhatsapp = () => {
    const text = `${t(dict, "whatsappHello", { store: settings.storeName })}\n• ${product.name}${color ? ` (${color})` : ""} × ${qty} — ${formatPrice(product.price * qty)}\n${window.location.href}`;
    window.open(`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
      } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } catch {}
    }
  };

  return (
    <div>
      {product.categoryName && <p className="eyebrow mb-3">{product.categoryName}</p>}
      <h1 className="font-display text-4xl font-medium leading-[1.05] md:text-5xl">{name}</h1>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="text-3xl font-semibold">{formatPrice(product.price, lang)}</span>
        {off > 0 && (
          <>
            <span className="text-lg text-stone line-through">{formatPrice(product.compareAtPrice!, lang)}</span>
            <span className="rounded-full bg-clay px-2.5 py-1 text-xs font-bold text-white">-{off}%</span>
          </>
        )}
      </div>

      <p className={`mt-3 flex items-center gap-2 text-sm font-medium ${soldOut ? "text-rose-700" : product.stock <= 3 ? "text-amber-700" : "text-olive"}`}>
        <span className={`size-2 rounded-full ${soldOut ? "bg-rose-600" : product.stock <= 3 ? "bg-amber-500" : "bg-emerald-600"}`} />
        {soldOut ? dict.outOfStock : product.stock <= 3 ? t(dict, "lowStock", { n: product.stock }) : dict.inStock}
      </p>

      {product.colors.length > 0 && (
        <div className="mt-8">
          <p className="mb-3 text-sm">
            <span className="font-semibold">{dict.color} :</span> <span className="text-ink-soft">{color}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition ${
                  c === color ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white hover:border-ink"
                }`}
              >
                {c === color && <Check className="size-3.5" />}
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {!soldOut && (
        <div className="mt-8 flex gap-3">
          <QtyControl size="lg" value={qty} max={product.stock} onChange={(v) => setQty(Math.max(1, Math.min(v, product.stock)))} />
          <button onClick={onAdd} className="btn btn-outline h-12 min-w-0 flex-1 px-4 py-0">
            {justAdded ? (
              <>
                <Check className="size-4" /> {dict.added}
              </>
            ) : (
              dict.addToCart
            )}
          </button>
          <button
            onClick={() => toggleWish(product.id)}
            aria-label={dict.wishlist}
            aria-pressed={wished}
            className="grid size-12 shrink-0 place-items-center rounded-full border border-ink/15 bg-white transition hover:border-ink active:scale-95"
          >
            <Heart className={`size-5 ${wished ? "fill-clay text-clay" : ""}`} />
          </button>
        </div>
      )}

      <div className="mt-3 grid gap-3">
        {!soldOut && (
          <button onClick={onBuyNow} className="btn btn-clay h-14 text-base">
            {dict.buyNow} — {formatPrice(product.price * qty, lang)}
          </button>
        )}
        <button onClick={openWhatsapp} className="btn h-12 bg-[#25D366] text-white hover:bg-[#1ebe5b]">
          <WhatsAppIcon className="size-5" /> {dict.orderWhatsapp}
        </button>
      </div>

      <div className="mt-8 grid grid-cols-2 overflow-hidden rounded-2xl border border-ink/8 bg-white/60 text-[13px] leading-snug">
        <div className="flex items-center gap-3 p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-linen text-clay"><Truck className="size-4" /></span>
          <span className="font-medium">{dict.benefitDelivery}</span>
        </div>
        <div className="flex items-center gap-3 border-s border-ink/8 p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-linen text-clay"><HandCoins className="size-4" /></span>
          <span className="font-medium">{dict.cod}</span>
        </div>
      </div>

      <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
        {product.description && (
          <details open className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
              {dict.description}
              <span className="text-xl text-stone transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-ink-soft">{product.description}</p>
          </details>
        )}
        {(product.dimensions || product.material || product.sku) && (
          <details className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
              {dict.details}
              <span className="text-xl text-stone transition group-open:rotate-45">+</span>
            </summary>
            <dl className="mt-4 space-y-3 text-sm">
              {product.dimensions && (
                <div className="flex gap-3">
                  <Ruler className="size-4 shrink-0 text-clay" />
                  <dt className="font-medium">{dict.dimensions} :</dt>
                  <dd className="text-ink-soft">{product.dimensions}</dd>
                </div>
              )}
              {product.material && (
                <div className="flex gap-3">
                  <Package className="size-4 shrink-0 text-clay" />
                  <dt className="font-medium">{dict.material} :</dt>
                  <dd className="text-ink-soft">{product.material}</dd>
                </div>
              )}
              {product.sku && <p className="text-xs text-stone">SKU : {product.sku}</p>}
            </dl>
          </details>
        )}
      </div>
      <button onClick={share} className="mt-5 inline-flex items-center gap-2 text-sm text-stone hover:text-ink">
        {copied ? <Check className="size-4 text-olive" /> : <Share2 className="size-4" />}
        {copied ? (lang === "ar" ? "تم نسخ الرابط" : "Lien copié") : dict.share}
      </button>

      {/* Mobile sticky buy bar */}
      {!soldOut && (
        <div className="buy-bar fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-ink/10 bg-cream/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(31_27_23/0.06)] backdrop-blur md:hidden">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-stone">{name}</p>
            <p className="whitespace-nowrap font-semibold tabular-nums">{formatPrice(product.price * qty, lang)}</p>
          </div>
          <button onClick={onBuyNow} className="btn btn-clay shrink-0 px-6 py-3">{dict.buyNow}</button>
        </div>
      )}
    </div>
  );
}
