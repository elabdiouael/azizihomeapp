export type CardProduct = {
  id: number;
  slug: string;
  name: string;
  nameAr: string | null;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  colors: string[];
  stock: number;
  createdAt: Date;
  isNew?: boolean;
};

export function toCard(p: CardProduct): CardProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    nameAr: p.nameAr,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    images: p.images,
    colors: p.colors,
    stock: p.stock,
    createdAt: p.createdAt,
    isNew: Date.now() - new Date(p.createdAt).getTime() < 1000 * 60 * 60 * 24 * 30,
  };
}

