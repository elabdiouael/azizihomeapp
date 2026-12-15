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
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-xl">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="font-display text-4xl font-medium leading-[1.05] md:text-5xl">{title}</h2>
        {sub && <p className="mt-3 text-ink-soft">{sub}</p>}
      </div>
      {href && cta && (
        <Link href={href} className="group inline-flex items-center gap-2 text-sm font-semibold hover:text-clay">
          {cta} <Arrow className="size-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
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
      <section className="relative overflow-hidden">
        <div className="container-x grid items-center gap-10 pb-16 pt-8 md:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-24">
          <div className="animate-fade-up">
            <p className="eyebrow mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-clay" />
              {loc(s, "heroEyebrow", lang)}
            </p>
            <h1 className="font-display text-[3.2rem] font-medium leading-[0.98] tracking-tight sm:text-7xl xl:text-[5.6rem]">
              {loc(s, "heroTitle", lang)}
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">{loc(s, "heroSubtitle", lang)}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/boutique" className="btn btn-primary px-8 py-4">
                {dict.shopNow} <Arrow className="size-4" />
              </Link>
              {categories[0] && (
                <Link href={`/boutique?cat=${categories[0].slug}`} className="btn btn-outline px-8 py-4">
                  {loc(categories[0], "name", lang)}
                </Link>
              )}
            </div>
            <dl className="mt-12 flex gap-10 border-t border-ink/10 pt-8">
              <div>
                <dt className="text-xs uppercase tracking-widest text-stone">{dict.shop}</dt>
                <dd className="mt-1 font-display text-3xl">{categories.reduce((n, c) => n + c.count, 0)}+ <span className="text-base text-stone">{dict.products}</span></dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-stone">{dict.categories}</dt>
                <dd className="mt-1 font-display text-3xl">{categories.length}+</dd>
              </div>
              <div className="hidden sm:block">
                <dt className="text-xs uppercase tracking-widest text-stone">{dict.cod}</dt>
                <dd className="mt-1 font-display text-3xl">100%</dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -inset-4 -z-10 rounded-t-full border border-brass/40 md:-inset-6" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-linen shadow-2xl shadow-ink/10">
              <SmartImage src={s.heroImage} alt={loc(s, "heroTitle", lang)} label={s.storeName} loading="eager" className="absolute inset-0 size-full" />
            </div>
            {featured[0] && (
              <Link
                href={`/produit/${featured[0].slug}`}
                className="absolute -bottom-6 start-0 flex items-center gap-3 rounded-2xl bg-white/95 p-3 pe-5 shadow-xl backdrop-blur transition hover:-translate-y-1 md:-start-8"
              >
                <SmartImage src={featured[0].images[0]} alt={featured[0].name} label={featured[0].name} className="size-14 rounded-xl" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-clay">{dict.featured}</p>
                  <p className="max-w-[11rem] truncate text-sm font-semibold">{loc(featured[0], "name", lang)}</p>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="border-y border-ink/5 bg-white/50">
        <div className="container-x grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {benefits.map((b) => (
            <div key={b.title} className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="grid size-12 shrink-0 place-items-center rounded-full bg-linen text-clay">
                <b.icon className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{b.title}</p>
                <p className="text-xs text-stone">{b.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      {categories.length > 0 && (
        <section className="container-x pt-24">
          <SectionHead
            eyebrow={dict.categories}
            title={dict.shopByCategory}
            sub={dict.shopByCategorySub}
            href="/boutique"
            cta={dict.viewAll}
            rtl={rtl}
          />
          <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:px-0 lg:grid-cols-4">
            {categories.slice(0, 8).map((c, i) => (
              <Link
                key={c.id}
                href={`/boutique?cat=${c.slug}`}
                className="group relative w-[62vw] shrink-0 snap-start sm:w-[40vw] md:w-auto"
              >
                <div className={`relative aspect-[3/4] overflow-hidden bg-linen ${i % 2 === 0 ? "rounded-t-full" : "rounded-[2rem]"} rounded-b-2xl`}>
                  <SmartImage src={c.image} alt={c.name} label={c.name} className="absolute inset-0 size-full transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/5 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
                    <p className="font-display text-2xl font-medium leading-tight md:text-[1.7rem]">{loc(c, "name", lang)}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-cream/80">
                      {c.count} {dict.products}
                      <Arrow className="size-3.5 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="container-x pt-24">
          <SectionHead eyebrow={s.storeName} title={dict.featured} sub={dict.featuredSub} href="/boutique" cta={dict.viewAll} rtl={rtl} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={toCard(p)} priority={i < 4} />
            ))}
          </div>
        </section>
      )}

      {/* PROMO */}
      {loc(s, "promoTitle", lang) && (
        <section className="container-x pt-24">
          <div className="relative overflow-hidden rounded-[2rem] bg-ink text-cream">
            <div className="grid items-stretch md:grid-cols-2">
              <div className="relative z-10 flex flex-col justify-center p-8 py-14 md:p-14 lg:p-20">
                <span className="mb-5 inline-flex w-fit rounded-full bg-clay px-3 py-1 text-[11px] font-bold uppercase tracking-widest">
                  {dict.promoBadge}
                </span>
                <h2 className="font-display text-4xl font-medium leading-[1.05] md:text-6xl">{loc(s, "promoTitle", lang)}</h2>
                <p className="mt-5 max-w-md text-cream/70">{loc(s, "promoText", lang)}</p>
                <Link href={s.promoLink || "/boutique"} className="btn mt-8 w-fit bg-cream px-8 py-4 text-ink hover:bg-clay hover:text-white">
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
        <section className="container-x pt-24">
          <SectionHead eyebrow={dict.new} title={dict.newArrivals} sub={dict.newArrivalsSub} href="/boutique?sort=newest" cta={dict.viewAll} rtl={rtl} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {fresh.map((p) => (
              <ProductCard key={p.id} product={toCard(p)} />
            ))}
          </div>
        </section>
      )}

      {/* ABOUT */}
      <section className="container-x pt-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative order-2 lg:order-1">
            <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-linen">
              <SmartImage src={s.aboutImage} alt={loc(s, "aboutTitle", lang)} label={s.storeName} className="absolute inset-0 size-full" />
            </div>
            <div className="absolute -bottom-6 -end-2 hidden rounded-2xl bg-clay p-6 text-white shadow-xl sm:block md:-end-6">
              <p className="font-display text-5xl leading-none">100%</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-white/80">{dict.benefitQuality}</p>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="eyebrow mb-4">{dict.about}</p>
            <h2 className="font-display text-4xl font-medium leading-[1.05] md:text-6xl">{loc(s, "aboutTitle", lang)}</h2>
            <p className="mt-6 text-lg leading-relaxed text-ink-soft">{loc(s, "aboutText", lang)}</p>
            <Link href="/a-propos" className="btn btn-outline mt-8">
              {dict.discoverMore} <Arrow className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* INSTAGRAM */}
      {s.instagram && (
        <section className="container-x pt-28">
          <div className="flex flex-col items-center rounded-[2rem] border border-ink/10 bg-linen/60 px-6 py-14 text-center">
            <div className="grid size-14 place-items-center rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 text-white">
              <Instagram className="size-6" />
            </div>
            <h2 className="mt-5 font-display text-4xl font-medium md:text-5xl">{dict.followUs}</h2>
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
