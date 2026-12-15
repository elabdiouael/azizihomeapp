import Link from "next/link";
import { ArrowRight, ArrowLeft, Truck, HandCoins, ShieldCheck, Headset } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/icons";
import { getDict } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { getCategoriesWithCounts, getFeaturedProducts, getNewProducts } from "@/lib/data";
import { ProductCard } from "@/components/store/product-card";
import { toCard } from "@/lib/card";
import { SmartImage } from "@/components/smart-image";
import { loc } from "@/lib/i18n";
import { formatPrice } from "@/lib/format";

function SectionHead({
  eyebrow,
  title,
  sub,
  href,
  cta,
  rtl,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  href?: string;
  cta?: string;
  rtl?: boolean;
}) {
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 md:mb-14">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="eyebrow mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-clay/60" />
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-[2.6rem] font-medium leading-[1] tracking-tight md:text-6xl">{title}</h2>
        {sub && <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">{sub}</p>}
      </div>
      {href && cta && (
        <Link
          href={href}
          className="group inline-flex items-center gap-3 rounded-full border border-ink/15 py-2 ps-5 pe-2 text-sm font-semibold transition hover:border-ink hover:bg-ink hover:text-cream"
        >
          {cta}
          <span className="grid size-8 place-items-center rounded-full bg-ink text-cream transition group-hover:bg-clay">
            <Arrow className="size-3.5 transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
          </span>
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [{ lang, dict }, s, categories, featured, fresh] = await Promise.all([
    getDict(),
    getSettings(),
    getCategoriesWithCounts(),
    getFeaturedProducts(8),
    getNewProducts(8),
  ]);
  const rtl = lang === "ar";
  const Arrow = rtl ? ArrowLeft : ArrowRight;

  const benefits = [
    { icon: Truck, title: dict.benefitDelivery, sub: dict.benefitDeliverySub },
    { icon: HandCoins, title: dict.benefitCod, sub: dict.benefitCodSub },
    { icon: ShieldCheck, title: dict.benefitQuality, sub: dict.benefitQualitySub },
    { icon: Headset, title: dict.benefitSupport, sub: dict.benefitSupportSub },
  ];

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <div className="container-x grid grid-cols-1 items-center gap-14 pb-20 pt-8 md:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20 lg:pb-28">
          <div className="min-w-0 animate-fade-up">
            <p className="eyebrow mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-clay" />
              {loc(s, "heroEyebrow", lang)}
            </p>
            <h1 className="text-balance font-display text-[3.4rem] font-medium leading-[0.95] tracking-[-0.02em] sm:text-7xl xl:text-[6rem]">
              {loc(s, "heroTitle", lang)}
            </h1>
            <p className="mt-7 max-w-lg text-[17px] leading-relaxed text-ink-soft md:text-lg">{loc(s, "heroSubtitle", lang)}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/boutique" className="btn btn-primary group px-8 py-4 shadow-lg shadow-ink/15">
                {dict.shopNow} <Arrow className="size-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>
              {categories[0] && (
                <Link href={`/boutique?cat=${categories[0].slug}`} className="btn btn-outline min-w-0 px-8 py-4">
                  <span className="truncate">{loc(categories[0], "name", lang)}</span>
                </Link>
              )}
            </div>
            <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-ink/10 pt-7 sm:flex sm:gap-12">
              <div className="min-w-0">
                <dt className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">{dict.shop}</dt>
                <dd className="mt-1.5 font-display text-4xl leading-none">{categories.reduce((n, c) => n + c.count, 0)}+</dd>
              </div>
              <div className="min-w-0">
                <dt className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">{dict.categories}</dt>
                <dd className="mt-1.5 font-display text-4xl leading-none">{categories.length}+</dd>
              </div>
              <div className="min-w-0">
                <dt className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">{dict.cod}</dt>
                <dd className="mt-1.5 font-display text-4xl leading-none">100%</dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-[calc(100%-1.5rem)] max-w-xl lg:w-full lg:max-w-none">
            <div className="absolute -inset-3 -z-10 rounded-t-full border border-brass/40 md:-inset-6" />
            <div className="relative aspect-[4/5] animate-reveal overflow-hidden rounded-t-full bg-linen shadow-2xl shadow-ink/15">
              <SmartImage src={s.heroImage} alt={loc(s, "heroTitle", lang)} label={s.storeName} loading="eager" className="absolute inset-0 size-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/20 via-transparent to-transparent" />
            </div>
            <div className="absolute -end-2 top-10 hidden rounded-2xl bg-ink px-5 py-3.5 text-cream shadow-xl md:-end-6 md:block">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brass">{dict.cod}</p>
              <p className="font-display text-2xl leading-tight">{dict.benefitDelivery}</p>
            </div>
            {featured[0] && (
              <Link
                href={`/produit/${featured[0].slug}`}
                className="group absolute -bottom-7 start-0 flex max-w-[calc(100%-1rem)] items-center gap-3 rounded-2xl bg-white/95 p-3 pe-5 shadow-xl shadow-ink/10 ring-1 ring-ink/5 backdrop-blur transition hover:-translate-y-1 md:-start-8"
              >
                <SmartImage src={featured[0].images[0]} alt={featured[0].name} label={featured[0].name} className="size-14 rounded-xl" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-clay">{dict.featured}</p>
                  <p className="max-w-[12rem] truncate text-sm font-semibold">{loc(featured[0], "name", lang)}</p>
                  <p className="text-xs font-semibold tabular-nums text-ink-soft">{formatPrice(featured[0].price, lang)}</p>
                </div>
                <Arrow className="ms-1 size-4 shrink-0 text-stone transition group-hover:text-clay" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="border-y border-ink/8 bg-white/40">
        <div className="container-x grid grid-cols-2 lg:grid-cols-4">
          {benefits.map((b, i) => (
            <div
              key={b.title}
              className={`flex flex-col items-start gap-3 py-7 sm:flex-row sm:items-center sm:gap-4 lg:px-6 ${
                i % 2 === 1 ? "border-s border-ink/8 ps-5" : "pe-5"
              } ${i >= 2 ? "border-t border-ink/8 lg:border-t-0" : ""} ${i === 2 ? "lg:border-s lg:ps-6" : ""} ${i === 0 ? "lg:ps-0" : ""}`}
            >
              <div className="grid size-11 shrink-0 place-items-center rounded-full border border-clay/20 bg-linen/70 text-clay">
                <b.icon className="size-[18px]" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[13.5px] font-semibold leading-snug">{b.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-stone">{b.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      {categories.length > 0 && (
        <section className="container-x pt-24 md:pt-32">
          <SectionHead
            eyebrow={dict.categories}
            title={dict.shopByCategory}
            sub={dict.shopByCategorySub}
            href="/boutique"
            cta={dict.viewAll}
            rtl={rtl}
          />
          <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:scroll-px-0 md:grid-cols-3 md:px-0 lg:grid-cols-4 lg:gap-5">
            {categories.slice(0, 8).map((c, i) => (
              <Link
                key={c.id}
                href={`/boutique?cat=${c.slug}`}
                className="group relative w-[64vw] shrink-0 snap-start sm:w-[40vw] md:w-auto"
              >
                <div className={`relative aspect-[3/4] overflow-hidden bg-linen ${i % 4 === 0 || i % 4 === 3 ? "rounded-b-[1.5rem] rounded-t-[50%_37.5%]" : "rounded-[1.5rem]"}`}>
                  <SmartImage src={c.image} alt={c.name} label={c.name} className="absolute inset-0 size-full transition duration-[1200ms] ease-[var(--ease-soft)] group-hover:scale-[1.07]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent transition duration-500 group-hover:from-ink/85" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-cream">
                    <div className="min-w-0">
                      <p className="font-display text-2xl font-medium leading-tight md:text-[1.75rem]">{loc(c, "name", lang)}</p>
                      <p className="mt-1 text-xs font-medium text-cream/75">
                        {c.count} {dict.products}
                      </p>
                    </div>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-cream/30 transition duration-300 group-hover:border-cream group-hover:bg-cream group-hover:text-ink">
                      <Arrow className="size-4" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="container-x pt-24 md:pt-32">
          <SectionHead eyebrow={s.storeName} title={dict.featured} sub={dict.featuredSub} href="/boutique" cta={dict.viewAll} rtl={rtl} />
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={toCard(p)} priority={i < 4} />
            ))}
          </div>
        </section>
      )}

      {/* PROMO */}
      {loc(s, "promoTitle", lang) && (
        <section className="container-x pt-24 md:pt-32">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-cream">
            <div aria-hidden className="absolute -start-24 -top-24 -z-10 size-72 rounded-full border border-cream/10" />
            <div aria-hidden className="absolute -start-12 -top-12 -z-10 size-72 rounded-full border border-cream/5" />
            <div className="grid items-stretch md:grid-cols-2">
              <div className="relative z-10 flex flex-col justify-center p-8 py-14 md:p-14 lg:p-20">
                <span className="mb-6 inline-flex w-fit items-center gap-2 rounded-full bg-clay px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest">
                  <span className="size-1.5 animate-pulse rounded-full bg-white" />
                  {dict.promoBadge}
                </span>
                <h2 className="font-display text-4xl font-medium leading-[1.05] md:text-6xl">{loc(s, "promoTitle", lang)}</h2>
                <p className="mt-5 max-w-md text-cream/70">{loc(s, "promoText", lang)}</p>
                <Link href={s.promoLink || "/boutique"} className="btn group mt-9 w-fit bg-cream px-8 py-4 text-ink hover:bg-clay hover:text-white">
                  {dict.promoCta} <Arrow className="size-4" />
                </Link>
              </div>
              <div className="relative min-h-72 md:min-h-[28rem]">
                <SmartImage src={s.promoImage} alt={loc(s, "promoTitle", lang)} label={s.storeName} className="absolute inset-0 size-full" />
                <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/10 to-transparent md:via-transparent rtl:bg-gradient-to-l" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* NEW ARRIVALS */}
      {fresh.length > 0 && (
        <section className="container-x pt-24 md:pt-32">
          <SectionHead eyebrow={dict.new} title={dict.newArrivals} sub={dict.newArrivalsSub} href="/boutique?sort=newest" cta={dict.viewAll} rtl={rtl} />
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
            {fresh.map((p) => (
              <ProductCard key={p.id} product={toCard(p)} />
            ))}
          </div>
        </section>
      )}

      {/* ABOUT */}
      <section className="container-x pt-24 md:pt-32">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative order-2 lg:order-1">
            <div className="relative aspect-[4/5] overflow-hidden rounded-b-[2rem] rounded-t-[50%_40%] bg-linen sm:aspect-square sm:rounded-[2rem]">
              <SmartImage src={s.aboutImage} alt={loc(s, "aboutTitle", lang)} label={s.storeName} className="absolute inset-0 size-full" />
            </div>
            <div className="absolute -bottom-6 -end-2 hidden rounded-2xl bg-clay p-6 text-white shadow-xl sm:block md:-end-6">
              <p className="font-display text-5xl leading-none">100%</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-white/80">{dict.benefitQuality}</p>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="eyebrow mb-4">{dict.about}</p>
            <h2 className="text-balance font-display text-[2.6rem] font-medium leading-[1] tracking-tight md:text-6xl">{loc(s, "aboutTitle", lang)}</h2>
            <p className="mt-6 text-[17px] leading-relaxed text-ink-soft md:text-lg">{loc(s, "aboutText", lang)}</p>
            <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-ink/10 pt-8">
              {benefits.map((b) => (
                <li key={b.title} className="flex items-center gap-3 text-sm font-medium">
                  <b.icon className="size-4 shrink-0 text-clay" strokeWidth={1.75} />
                  {b.title}
                </li>
              ))}
            </ul>
            <Link href="/a-propos" className="btn btn-outline mt-9">
              {dict.discoverMore} <Arrow className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* INSTAGRAM */}
      {s.instagram && (
        <section className="container-x pt-24 md:pt-32">
          <div className="relative isolate flex flex-col items-center overflow-hidden rounded-[2rem] border border-ink/10 bg-linen/60 px-6 py-16 text-center md:py-20">
            <div aria-hidden className="absolute left-1/2 top-full -z-10 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brass/25" />
            <div aria-hidden className="absolute left-1/2 top-full -z-10 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brass/20" />
            <div className="grid size-14 place-items-center rounded-full bg-ink text-cream">
              <Instagram className="size-6" />
            </div>
            <h2 className="mt-6 font-display text-[2.6rem] font-medium leading-none tracking-tight md:text-6xl">{dict.followUs}</h2>
            <p className="mt-3 max-w-md text-ink-soft">{dict.followUsSub}</p>
            <a href={s.instagram} target="_blank" rel="noreferrer" className="btn btn-primary mt-7" dir="ltr">
              @{s.instagram.replace(/\/$/, "").split("/").pop()}
            </a>
          </div>
        </section>
      )}
    </>
  );
}
