"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X, Phone, Languages } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/icons";
import { useStore } from "./store-provider";
import { setLang } from "@/app/actions/lang";

type NavCategory = { slug: string; name: string; nameAr: string | null };

export function Header({
  storeName,
  logoUrl,
  categories,
  announcement,
  instagram,
  phone,
}: {
  storeName: string;
  logoUrl: string;
  categories: NavCategory[];
  announcement: string;
  instagram: string;
  phone: string;
}) {
  const { dict, lang, count, setCartOpen, wishlist, hydrated } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close overlays on navigation
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, searchOpen]);

  const toggleLang = () =>
    startTransition(async () => {
      await setLang(lang === "ar" ? "fr" : "ar");
      router.refresh();
    });

  const catName = (c: NavCategory) => (lang === "ar" && c.nameAr ? c.nameAr : c.name);

  const links = [
    { href: "/", label: dict.home },
    { href: "/boutique", label: dict.shop },
    { href: "/a-propos", label: dict.about },
    { href: "/contact", label: dict.contact },
  ];

  return (
    <>
      {announcement && (
        <div className="overflow-hidden bg-ink text-cream">
          <div className="container-x flex min-h-9 items-center justify-center py-2 text-center text-[11.5px] font-medium uppercase tracking-[0.14em] text-cream/90">
            {announcement}
          </div>
        </div>
      )}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? "bg-cream/85 shadow-[0_1px_0_rgb(31_27_23/0.08),0_8px_30px_rgb(31_27_23/0.04)] backdrop-blur-xl" : "bg-cream"
        }`}
      >
        <div className={`container-x flex items-center gap-4 transition-[height] duration-300 ${scrolled ? "h-16" : "h-16 md:h-20"}`}>
          <button
            onClick={() => setMenuOpen(true)}
            className="-ms-2 grid size-10 place-items-center rounded-full hover:bg-linen lg:hidden"
            aria-label={dict.menu}
          >
            <Menu className="size-5" />
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={storeName}>
            {logoUrl ? (
              <img src={logoUrl} alt={storeName} className="h-9 w-auto md:h-11" />
            ) : (
              <span className="text-[26px] font-semibold leading-none tracking-tight md:text-[30px]" style={{ fontFamily: "var(--font-serif), serif" }} dir="ltr">
                {storeName.split(" ")[0]}
                <span className="text-clay">{storeName.split(" ").slice(1).join(" ") ? ` ${storeName.split(" ").slice(1).join(" ")}` : ""}</span>
              </span>
            )}
          </Link>

          <nav className="ms-8 hidden items-center gap-1 lg:flex">
            {links.map((l) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative px-3.5 py-2 text-sm font-medium transition hover:text-clay ${active ? "text-ink" : "text-ink-soft"}`}
                >
                  {l.label}
                  <span
                    className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-clay transition-transform duration-300 rtl:origin-right ${
                      active ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </Link>
              );
            })}
            <div className="group relative">
              <button aria-haspopup="true" className="flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:text-clay">
                {dict.categories}
                <ChevronDown className="size-3.5 transition group-hover:rotate-180 group-focus-within:rotate-180" />
              </button>
              <div className="invisible absolute start-0 top-full z-50 w-64 translate-y-2 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <div className="rounded-2xl border border-ink/5 bg-white p-2 shadow-xl shadow-ink/5">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/boutique?cat=${c.slug}`}
                      className="block rounded-xl px-3 py-2.5 text-sm hover:bg-cream hover:text-clay"
                    >
                      {catName(c)}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </nav>

          <div className="ms-auto flex items-center gap-0.5">
            <button
              onClick={toggleLang}
              disabled={pending}
              className="hidden h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold hover:bg-linen sm:flex"
              aria-label="Langue"
            >
              <Languages className="size-4" />
              {dict.language}
            </button>
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className="grid size-10 place-items-center rounded-full hover:bg-linen"
              aria-label={dict.search}
            >
              <Search className="size-5" />
            </button>
            <Link
              href="/favoris"
              className="relative hidden size-10 place-items-center rounded-full hover:bg-linen sm:grid"
              aria-label={dict.wishlist}
            >
              <Heart className="size-5" />
              {hydrated && wishlist.length > 0 && (
                <span className="absolute end-1 top-1 grid min-w-4 place-items-center rounded-full bg-clay px-1 text-[10px] font-bold leading-4 text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              onClick={() => setCartOpen(true)}
              className="relative grid size-10 place-items-center rounded-full hover:bg-linen"
              aria-label={dict.cart}
            >
              <ShoppingBag className="size-5" />
              {hydrated && count > 0 && (
                <span className="absolute end-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[10px] font-bold leading-[18px] text-cream">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-ink/5 bg-cream animate-fade-up">
            <form action="/boutique" className="container-x flex items-center gap-3 py-4">
              <Search className="size-5 text-stone" />
              <input
                name="q"
                autoFocus
                placeholder={dict.searchPlaceholder}
                aria-label={dict.search}
                className="w-full bg-transparent py-2 text-lg outline-none placeholder:text-stone"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-linen sm:hidden" aria-label={dict.close}>
                <X className="size-5" />
              </button>
              <button className="btn btn-primary hidden py-2.5 sm:inline-flex">{dict.search}</button>
            </form>
          </div>
        )}
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={dict.menu}
            className={`absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col bg-cream shadow-2xl ${
              lang === "ar" ? "animate-slide-in" : "animate-slide-in-rtl"
            }`}
          >
            <div className="flex h-16 items-center justify-between border-b border-ink/5 px-5">
              <span className="font-display text-2xl font-semibold" dir="ltr">{storeName}</span>
              <button onClick={() => setMenuOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-linen" aria-label={dict.close}>
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-4">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="block border-b border-ink/5 py-3.5 text-lg font-medium">
                  {l.label}
                </Link>
              ))}
              <p className="eyebrow mt-6 mb-2">{dict.categories}</p>
              {categories.map((c) => (
                <Link key={c.slug} href={`/boutique?cat=${c.slug}`} className="block py-2.5 text-ink-soft">
                  {catName(c)}
                </Link>
              ))}
              <Link href="/suivi" className="mt-4 block py-2.5 text-ink-soft">{dict.track}</Link>
              <Link href="/favoris" className="block py-2.5 text-ink-soft">{dict.wishlist}</Link>
            </nav>
            <div className="space-y-3 border-t border-ink/5 p-5">
              <button onClick={toggleLang} className="btn btn-outline w-full">
                <Languages className="size-4" /> {dict.language}
              </button>
              <div className="flex justify-center gap-5 text-sm text-ink-soft">
                {instagram && (
                  <a href={instagram} target="_blank" rel="noreferrer" className="flex items-center gap-1.5">
                    <Instagram className="size-4" /> Instagram
                  </a>
                )}
                {phone && (
                  <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5" dir="ltr">
                    <Phone className="size-4" /> {phone}
                  </a>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
