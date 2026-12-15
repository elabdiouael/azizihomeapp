import Link from "next/link";
import type { Metadata } from "next";
import { SlidersHorizontal } from "lucide-react";
import { getDict } from "@/lib/lang";
import { getCategoriesWithCounts, searchProducts } from "@/lib/data";
import { ProductCard } from "@/components/store/product-card";
import { toCard } from "@/lib/card";
import { AutoSubmitSelect } from "@/components/store/auto-submit-select";
import { loc, t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Boutique" };

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = str(sp.q).trim();
  const cat = str(sp.cat);
  const sort = str(sp.sort) || "newest";
  const min = str(sp.min);
  const max = str(sp.max);
  const promo = str(sp.promo) === "1";
  const instock = str(sp.instock) === "1";
  const page = Number(str(sp.page)) || 1;

  const [{ lang, dict }, categories, result] = await Promise.all([
    getDict(),
    getCategoriesWithCounts(),
    searchProducts({
      q: q || undefined,
      cat: cat || undefined,
      sort,
      min: min ? Number(min) : undefined,
      max: max ? Number(max) : undefined,
      promo,
      instock,
      page,
    }),
  ]);

  const current = categories.find((c) => c.slug === cat);
  const title = current ? loc(current, "name", lang) : q ? `« ${q} »` : promo ? dict.sale : dict.shop;

  const buildHref = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const base: Record<string, string | undefined> = {
      q: q || undefined,
      cat: cat || undefined,
      sort: sort !== "newest" ? sort : undefined,
      min: min || undefined,
      max: max || undefined,
      promo: promo ? "1" : undefined,
      instock: instock ? "1" : undefined,
    };
    for (const [k, v] of Object.entries({ ...base, ...patch })) if (v) params.set(k, v);
    const s = params.toString();
    return `/boutique${s ? `?${s}` : ""}`;
  };

  const filters = (
    <form action="/boutique" className="space-y-8">
      {q && <input type="hidden" name="q" value={q} />}
      {sort !== "newest" && <input type="hidden" name="sort" value={sort} />}
      <div>
        <p className="eyebrow mb-3 text-ink">{dict.categories}</p>
        <ul className="space-y-0.5">
          <li>
            <Link
              href={buildHref({ cat: undefined, page: undefined })}
              className={`flex justify-between rounded-lg px-3 py-2 text-sm transition hover:bg-linen ${!cat ? "bg-linen font-semibold" : ""}`}
            >
              {dict.allCategories}
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                href={buildHref({ cat: c.slug, page: undefined })}
                className={`flex justify-between rounded-lg px-3 py-2 text-sm transition hover:bg-linen ${cat === c.slug ? "bg-linen font-semibold text-clay" : ""}`}
              >
                <span>{loc(c, "name", lang)}</span>
                <span className="text-stone">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
        {cat && <input type="hidden" name="cat" value={cat} />}
      </div>
      <div>
        <p className="eyebrow mb-3 text-ink">{dict.priceRange} (DH)</p>
        <div className="flex items-center gap-2">
          <input name="min" type="number" min={0} defaultValue={min} placeholder={dict.min} className="field py-2 text-sm" />
          <span className="text-stone">–</span>
          <input name="max" type="number" min={0} defaultValue={max} placeholder={dict.max} className="field py-2 text-sm" />
        </div>
      </div>
      <div className="space-y-3">
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" name="promo" value="1" defaultChecked={promo} className="size-4 accent-clay" />
          {dict.onlyPromo}
        </label>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" name="instock" value="1" defaultChecked={instock} className="size-4 accent-clay" />
          {dict.inStockOnly}
        </label>
      </div>
      <div className="flex gap-2">
        <button className="btn btn-primary flex-1 py-3">{dict.apply}</button>
        <Link href="/boutique" className="btn btn-outline py-3">{dict.reset}</Link>
      </div>
    </form>
  );

  return (
    <div className="container-x pb-8 pt-8 md:pt-12">
      <nav className="mb-6 text-xs text-stone">
        <Link href="/" className="hover:text-ink">{dict.home}</Link>
        <span className="mx-2">/</span>
        <Link href="/boutique" className="hover:text-ink">{dict.shop}</Link>
        {current && (
          <>
            <span className="mx-2">/</span>
            <span className="text-ink">{loc(current, "name", lang)}</span>
          </>
        )}
      </nav>

      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-8">
        <div>
          <h1 className="font-display text-5xl font-medium md:text-6xl">{title}</h1>
          {current && loc(current, "description", lang) && (
            <p className="mt-3 max-w-xl text-ink-soft">{loc(current, "description", lang)}</p>
          )}
          <p className="mt-2 text-sm text-stone">{t(dict, "results", { n: result.total })}</p>
        </div>
        <form action="/boutique" className="flex items-center gap-2">
          {Object.entries({ q, cat, min, max, promo: promo ? "1" : "", instock: instock ? "1" : "" })
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
          <label htmlFor="sort" className="text-sm text-stone">{dict.sortBy}</label>
          <AutoSubmitSelect
            id="sort"
            name="sort"
            defaultValue={sort}
            options={[
              { value: "newest", label: dict.sortNewest },
              { value: "price-asc", label: dict.sortPriceAsc },
              { value: "price-desc", label: dict.sortPriceDesc },
              { value: "name", label: dict.sortName },
            ]}
          />
        </form>
      </div>

      <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-28">{filters}</div>
        </aside>
        <details className="group rounded-2xl border border-ink/10 bg-white/60 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between p-4 text-sm font-semibold">
            <span className="flex items-center gap-2"><SlidersHorizontal className="size-4" /> {dict.filters}</span>
            <span className="text-stone group-open:rotate-45 transition">+</span>
          </summary>
          <div className="border-t border-ink/10 p-4">{filters}</div>
        </details>

        <div>
          {result.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink/15 p-16 text-center">
              <p className="text-ink-soft">{dict.noProducts}</p>
              <Link href="/boutique" className="btn btn-primary mt-6">{dict.reset}</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
              {result.items.map((p, i) => (
                <ProductCard key={p.id} product={toCard(p)} priority={i < 3} />
              ))}
            </div>
          )}

          {result.pages > 1 && (
            <nav className="mt-14 flex items-center justify-center gap-2">
              {result.page > 1 && (
                <Link href={buildHref({ page: String(result.page - 1) })} className="btn btn-outline py-2.5">{dict.previous}</Link>
              )}
              {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={buildHref({ page: n > 1 ? String(n) : undefined })}
                  className={`grid size-10 place-items-center rounded-full text-sm font-semibold ${
                    n === result.page ? "bg-ink text-cream" : "hover:bg-linen"
                  }`}
                >
                  {n}
                </Link>
              ))}
              {result.page < result.pages && (
                <Link href={buildHref({ page: String(result.page + 1) })} className="btn btn-outline py-2.5">{dict.next}</Link>
              )}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
