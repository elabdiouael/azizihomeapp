import { StoreProvider } from "@/components/store/store-provider";
import { Header } from "@/components/store/header";
import { CartDrawer } from "@/components/store/cart-drawer";
import { Footer } from "@/components/store/footer";
import { getDict } from "@/lib/lang";
import { getSettings, whatsappLink } from "@/lib/settings";
import { getCategories } from "@/lib/data";
import { loc } from "@/lib/i18n";
import { WhatsAppIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [{ lang, dict }, settings, categories] = await Promise.all([getDict(), getSettings(), getCategories()]);
  const navCats = categories.map((c) => ({ slug: c.slug, name: c.name, nameAr: c.nameAr }));

  return (
    <StoreProvider
      lang={lang}
      dict={dict}
      settings={{
        storeName: settings.storeName,
        whatsapp: settings.whatsapp,
        shippingFee: settings.shippingFee,
        freeShippingThreshold: settings.freeShippingThreshold,
      }}
    >
      <Header
        storeName={settings.storeName}
        logoUrl={settings.logoUrl}
        categories={navCats}
        announcement={loc(settings, "announcement", lang)}
        instagram={settings.instagram}
        phone={settings.phone}
      />
      <main>{children}</main>
      <Footer settings={settings} dict={dict} lang={lang} categories={navCats} />
      <CartDrawer />
      {settings.whatsapp && (
        <a
          href={whatsappLink(settings.whatsapp, `${settings.storeName} — `)}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
          className="wa-float fixed bottom-5 end-5 z-30 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/15 ring-4 ring-white/60 transition-all duration-300 hover:scale-105"
        >
          <WhatsAppIcon className="size-7" />
        </a>
      )}
    </StoreProvider>
  );
}
