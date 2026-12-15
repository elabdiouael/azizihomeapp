import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDict } from "@/lib/lang";
import { getProductBySlug, getRelatedProducts } from "@/lib/data";
import { ProductBuyBox, ProductGallery } from "@/components/store/product-detail";
import { ProductCard } from "@/components/store/product-card";
import { toCard } from "@/lib/card";
import { loc } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";

export async function generateMetadata({ params }: PageProps<"/produit/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const row = await getProductBySlug(slug);
  if (!row) return { title: "Produit introuvable" };
  return {
    title: row.product.name,
    description: row.product.description?.slice(0, 160),
    openGraph: { images: row.product.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: PageProps<"/produit/[slug]">) {
  const { slug } = await params;
  const [{ lang, dict }, row, settings] = await Promise.all([getDict(), getProductBySlug(slug), getSettings()]);
  if (!row) notFound();
  const { product: p, category } = row;
  const related = await getRelatedProducts(p.id, p.categoryId, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.images,
    description: p.description,
    sku: p.sku,
    brand: { "@type": "Brand", name: settings.storeName },
    offers: {
      "@type": "Offer",
      priceCurrency: "MAD",
      price: p.price,
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="container-x pb-10 pt-6 md:pt-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="mb-6 text-xs text-stone">
        <Link href="/" className="hover:text-ink">{dict.home}</Link>
        <span className="mx-2">/</span>
        <Link href="/boutique" className="hover:text-ink">{dict.shop}</Link>
        {category && (
          <>
            <span className="mx-2">/</span>
            <Link href={`/boutique?cat=${category.slug}`} className="hover:text-ink">{loc(category, "name", lang)}</Link>
          </>
        )}
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ProductGallery images={p.images} name={p.name} />
        </div>
        <ProductBuyBox
          product={{
            id: p.id,
            slug: p.slug,
            name: p.name,
            nameAr: p.nameAr,
            description: loc(p, "description", lang),
            price: p.price,
            compareAtPrice: p.compareAtPrice,
            stock: p.stock,
            images: p.images,
            colors: p.colors,
            dimensions: p.dimensions,
            material: p.material,
            sku: p.sku,
            categoryName: category ? loc(category, "name", lang) : null,
          }}
        />
      </div>

      {related.length > 0 && (
        <section className="pt-24">
          <h2 className="mb-10 font-display text-4xl font-medium md:text-5xl">{dict.related}</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {related.map((r) => (
              <ProductCard key={r.id} product={toCard(r)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
