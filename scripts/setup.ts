/**
 * Creates/updates the database schema, then seeds demo content on first run.
 *   npm run setup          -> migrate + seed if empty
 *   npm run setup -- --reset-demo   -> wipe catalogue/orders and reseed demo data
 */
import { migrate } from "drizzle-orm/libsql/migrator";
import { sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import { db, schema } from "../src/db";
import { DEFAULT_SETTINGS } from "../src/lib/settings";

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const CATEGORIES = [
  { slug: "salons-marocains", name: "Salons marocains", nameAr: "صالونات مغربية", image: img("1600210492486-724fe5c67fb0", 900) },
  { slug: "canapes", name: "Canapés & Fauteuils", nameAr: "كنابات وفوتويات", image: img("1555041469-a586c61ea9bc", 900) },
  { slug: "chambre", name: "Chambre à coucher", nameAr: "غرف النوم", image: img("1505693416388-ac5ce068fe85", 900) },
  { slug: "salle-a-manger", name: "Salle à manger", nameAr: "غرفة الطعام", image: img("1617806118233-18e1de247200", 900) },
  { slug: "tables", name: "Tables & Rangements", nameAr: "طاولات وخزائن", image: img("1533090481720-856c6e3c1fdc", 900) },
  { slug: "decoration", name: "Décoration", nameAr: "ديكور", image: img("1578500494198-246f612d3b3d", 900) },
  { slug: "luminaires", name: "Luminaires", nameAr: "إنارة", image: img("1513506003901-1e6a229e2d15", 900) },
  { slug: "tapis-textiles", name: "Tapis & Textiles", nameAr: "زرابي ومفروشات", image: img("1600166898405-da9535204843", 900) },
];

type Seed = {
  name: string; nameAr: string; cat: string; price: number; compare?: number; stock: number;
  images: string[]; colors?: string[]; dimensions?: string; material?: string; featured?: boolean;
  description: string; descriptionAr: string;
};

const PRODUCTS: Seed[] = [
  {
    name: "Salon marocain moderne Lina", nameAr: "صالون مغربي عصري لينا", cat: "salons-marocains",
    price: 14900, compare: 18900, stock: 4, featured: true,
    images: [img("1600210492486-724fe5c67fb0"), img("1618221195710-dd6b41faaea6")],
    colors: ["Beige sable", "Gris perle", "Vert olive"], dimensions: "Configuration en L · 6,20 m linéaires",
    material: "Bois massif, mousse haute densité, tissu velours",
    description: "Un salon marocain revisité avec des lignes épurées et une assise généreuse. Banquettes en mousse haute résilience, coussins déhoussables et finitions cousues main. Fabriqué sur mesure selon les dimensions de votre pièce.",
    descriptionAr: "صالون مغربي بلمسة عصرية وخطوط بسيطة وجلسة مريحة. سداري بإسفنج عالي الجودة، مخدات قابلة للغسل وتشطيبات يدوية. يُصنع حسب مقاسات غرفتك.",
  },
  {
    name: "Salon Beldi Prestige", nameAr: "صالون بلدي بريستيج", cat: "salons-marocains",
    price: 19500, stock: 2, featured: true,
    images: [img("1616486338812-3dadae4b4ace"), img("1600585154340-be6161a56a0c")],
    colors: ["Bordeaux", "Bleu nuit", "Or"], dimensions: "Configuration en U · 8 m linéaires",
    material: "Bois de hêtre sculpté, tissu brocart",
    description: "L'élégance du salon traditionnel avec des boiseries sculptées et un tissu brocart aux motifs raffinés. Idéal pour recevoir en grand.",
    descriptionAr: "أناقة الصالون التقليدي مع خشب منقوش وثوب بروكار بزخارف راقية. مثالي لاستقبال الضيوف.",
  },
  {
    name: "Canapé d'angle Oslo", nameAr: "كنبة زاوية أوسلو", cat: "canapes",
    price: 8490, compare: 10990, stock: 6, featured: true,
    images: [img("1555041469-a586c61ea9bc"), img("1493663284031-b7e3aefcae8e")],
    colors: ["Vert sauge", "Gris anthracite", "Écru"], dimensions: "L 280 × P 180 × H 85 cm",
    material: "Structure pin massif, tissu bouclette",
    description: "Un canapé d'angle profond et moelleux, parfait pour les soirées en famille. Méridienne réversible, pieds en bois naturel.",
    descriptionAr: "كنبة زاوية عميقة ومريحة، مثالية للسهرات العائلية. جزء قابل للتبديل يميناً أو يساراً وأرجل من الخشب الطبيعي.",
  },
  {
    name: "Canapé 3 places Lounge", nameAr: "كنبة 3 مقاعد لاونج", cat: "canapes",
    price: 6290, stock: 8,
    images: [img("1540574163026-643ea20ade25"), img("1550254478-ead40cc54513")],
    colors: ["Terracotta", "Beige", "Bleu canard"], dimensions: "L 220 × P 95 × H 80 cm",
    material: "Velours côtelé, pieds métal doré",
    description: "Lignes arrondies et velours côtelé doux au toucher : le Lounge apporte une touche rétro chic à votre salon.",
    descriptionAr: "خطوط دائرية وقماش مخملي ناعم: كنبة لاونج تضيف لمسة ريترو أنيقة لصالونك.",
  },
  {
    name: "Fauteuil Bouclette Nova", nameAr: "فوتوي نوفا", cat: "canapes",
    price: 2190, compare: 2690, stock: 12, featured: true,
    images: [img("1567538096630-e0c55bd6374c"), img("1586023492125-27b2c045efd7")],
    colors: ["Blanc cassé", "Caramel"], dimensions: "L 78 × P 80 × H 76 cm",
    material: "Tissu bouclette, bois de hêtre",
    description: "Un fauteuil cocooning à la silhouette enveloppante. Parfait en coin lecture ou en duo dans le salon.",
    descriptionAr: "فوتوي مريح بتصميم يحتضنك. مثالي لركن القراءة أو كزوج في الصالون.",
  },
  {
    name: "Fauteuil Rotin Riad", nameAr: "فوتوي الخيزران رياض", cat: "canapes",
    price: 1490, stock: 10,
    images: [img("1592078615290-033ee584e267")],
    colors: ["Naturel"], dimensions: "L 70 × P 72 × H 82 cm", material: "Rotin tressé main, coussin lin",
    description: "Tressé à la main par des artisans, ce fauteuil en rotin apporte chaleur et authenticité à votre intérieur comme à votre terrasse.",
    descriptionAr: "منسوج يدوياً من طرف حرفيين، يضفي هذا الفوتوي دفئاً وأصالة لداخل بيتك أو التراس.",
  },
  {
    name: "Lit Capitonné Royal 160", nameAr: "سرير رويال 160", cat: "chambre",
    price: 6900, compare: 7900, stock: 5, featured: true,
    images: [img("1505693416388-ac5ce068fe85"), img("1522771739844-6a9f6d5f14af")],
    colors: ["Gris clair", "Beige", "Vert émeraude"], dimensions: "160 × 200 cm · tête de lit H 130 cm",
    material: "Velours, sommier à lattes inclus",
    description: "Une tête de lit capitonnée majestueuse pour une chambre digne d'un hôtel. Sommier à lattes inclus, matelas vendu séparément.",
    descriptionAr: "رأس سرير مبطن فاخر لغرفة نوم بطابع فندقي. القاعدة متضمنة، المرتبة تباع على حدة.",
  },
  {
    name: "Table de chevet Atlas", nameAr: "طاولة سرير أطلس", cat: "chambre",
    price: 890, stock: 20,
    images: [img("1532372320572-cda25653a26d")],
    colors: ["Chêne naturel", "Noyer"], dimensions: "L 50 × P 40 × H 55 cm", material: "Bois massif",
    description: "Chevet compact avec tiroir et niche ouverte, finition bois naturel huilé.",
    descriptionAr: "طاولة سرير عملية بدرج ورف مفتوح، بلمسة خشب طبيعي.",
  },
  {
    name: "Table à manger Cèdre 6 places", nameAr: "طاولة طعام أرز 6 أشخاص", cat: "salle-a-manger",
    price: 5900, stock: 4, featured: true,
    images: [img("1617806118233-18e1de247200"), img("1595428774223-ef52624120d2")],
    dimensions: "L 180 × l 90 × H 76 cm", material: "Bois de cèdre massif",
    description: "Une table conviviale en bois massif pour partager de beaux repas. Chaque plateau est unique grâce aux veines naturelles du bois.",
    descriptionAr: "طاولة من الخشب الصلب لمشاركة وجبات جميلة. كل طاولة فريدة بفضل عروق الخشب الطبيعية.",
  },
  {
    name: "Chaise Velours Céline (lot de 2)", nameAr: "كرسي سيلين (زوج)", cat: "salle-a-manger",
    price: 1590, compare: 1990, stock: 15,
    images: [img("1503602642458-232111445657")],
    colors: ["Moutarde", "Vert", "Rose poudré"], dimensions: "L 48 × P 55 × H 82 cm", material: "Velours, pieds métal",
    description: "Des chaises élégantes et confortables pour habiller votre table. Vendues par lot de deux.",
    descriptionAr: "كراسي أنيقة ومريحة لطاولتك. تباع كزوج.",
  },
  {
    name: "Buffet Zellige", nameAr: "بوفي زليج", cat: "tables",
    price: 4290, stock: 3,
    images: [img("1595428774223-ef52624120d2")],
    dimensions: "L 160 × P 45 × H 80 cm", material: "Bois massif, portes cannées",
    description: "Buffet 4 portes au cannage naturel, idéal pour ranger la vaisselle tout en décorant la pièce.",
    descriptionAr: "بوفي بأربعة أبواب من القصب الطبيعي، مثالي لترتيب الأواني مع لمسة ديكور.",
  },
  {
    name: "Table basse Travertin", nameAr: "طاولة صالون ترافرتين", cat: "tables",
    price: 2490, compare: 2990, stock: 7, featured: true,
    images: [img("1533090481720-856c6e3c1fdc"), img("1611269154421-4e27233ac5c7")],
    dimensions: "Ø 90 × H 35 cm", material: "Pierre travertin",
    description: "Une pièce sculpturale en pierre naturelle, au centre de toutes les attentions.",
    descriptionAr: "قطعة منحوتة من الحجر الطبيعي، محط الأنظار في صالونك.",
  },
  {
    name: "Table d'appoint Mosaïque", nameAr: "طاولة جانبية فسيفساء", cat: "tables",
    price: 790, stock: 14,
    images: [img("1499933374294-4584851497cc")],
    dimensions: "Ø 45 × H 50 cm", material: "Fer forgé, zellige",
    description: "Petite table d'appoint en fer forgé avec plateau en zellige fait main.",
    descriptionAr: "طاولة جانبية صغيرة من الحديد المطروق بسطح من الزليج اليدوي.",
  },
  {
    name: "Miroir Arche Doré", nameAr: "مرآة القوس الذهبية", cat: "decoration",
    price: 1190, stock: 9, featured: true,
    images: [img("1618220179428-22790b461013")],
    dimensions: "60 × 120 cm", material: "Métal doré",
    description: "Un miroir en arche inspiré de l'architecture marocaine, pour agrandir et illuminer votre entrée.",
    descriptionAr: "مرآة على شكل قوس مستوحاة من العمارة المغربية، لتوسيع وإنارة مدخل بيتك.",
  },
  {
    name: "Vase en céramique Safi", nameAr: "مزهرية فخار آسفي", cat: "decoration",
    price: 290, stock: 30,
    images: [img("1578500494198-246f612d3b3d")],
    colors: ["Blanc", "Terracotta", "Bleu"], dimensions: "H 32 cm", material: "Céramique artisanale",
    description: "Vase façonné et émaillé à la main par les potiers de Safi.",
    descriptionAr: "مزهرية مصنوعة ومزججة يدوياً من طرف حرفيي آسفي.",
  },
  {
    name: "Pouf en cuir brodé", nameAr: "بوف جلد مطروز", cat: "decoration",
    price: 450, compare: 590, stock: 25,
    images: [img("1600166898405-da9535204843")],
    colors: ["Camel", "Noir", "Blanc"], dimensions: "Ø 50 × H 30 cm", material: "Cuir de chèvre",
    description: "Pouf traditionnel en cuir, brodé à la main. Livré vide, à garnir.",
    descriptionAr: "بوف تقليدي من الجلد مطروز يدوياً. يُسلم فارغاً.",
  },
  {
    name: "Set de coussins Berbère", nameAr: "طقم مخدات أمازيغية", cat: "tapis-textiles",
    price: 390, stock: 40,
    images: [img("1584100936595-c0654b55a2e2")],
    colors: ["Écru & noir", "Terracotta"], dimensions: "45 × 45 cm · lot de 2", material: "Coton tissé",
    description: "Deux housses de coussin aux motifs berbères tissés, garnissage inclus.",
    descriptionAr: "غطاءان لمخدات بزخارف أمازيغية منسوجة، مع الحشو.",
  },
  {
    name: "Tapis Beni Ouarain", nameAr: "زربية بني وراين", cat: "tapis-textiles",
    price: 3200, stock: 3, featured: true,
    images: [img("1600166898405-da9535204843"), img("1513694203232-719a280e022f")],
    dimensions: "200 × 300 cm", material: "Laine 100% naturelle, tissé main",
    description: "Tapis berbère authentique tissé à la main dans le Moyen Atlas. Laine épaisse et douce, motifs losanges.",
    descriptionAr: "زربية أمازيغية أصيلة منسوجة يدوياً في الأطلس المتوسط. صوف كثيف وناعم بزخارف معينات.",
  },
  {
    name: "Lanterne en cuivre ciselé", nameAr: "فانوس نحاسي منقوش", cat: "luminaires",
    price: 690, stock: 18,
    images: [img("1513506003901-1e6a229e2d15")],
    dimensions: "H 45 cm", material: "Cuivre ciselé main",
    description: "Lanterne marocaine ciselée qui projette de magnifiques motifs lumineux au mur.",
    descriptionAr: "فانوس مغربي منقوش يعكس زخارف ضوئية رائعة على الجدران.",
  },
  {
    name: "Lampadaire Arc Laiton", nameAr: "مصباح أرضي قوس", cat: "luminaires",
    price: 1890, stock: 6,
    images: [img("1507473885765-e6ed057f782c")],
    dimensions: "H 190 cm", material: "Laiton brossé, abat-jour lin",
    description: "Un lampadaire arc élégant pour éclairer votre coin canapé avec douceur.",
    descriptionAr: "مصباح أرضي أنيق لإنارة ركن الجلوس بلطف.",
  },
  {
    name: "Suspension en rotin Palma", nameAr: "ثريا خيزران بالما", cat: "luminaires",
    price: 590, compare: 790, stock: 0,
    images: [img("1524758631624-e2822e304c36")],
    dimensions: "Ø 50 cm", material: "Rotin naturel",
    description: "Suspension tressée qui diffuse une lumière chaleureuse et tamisée.",
    descriptionAr: "ثريا منسوجة تنشر ضوءاً دافئاً وهادئاً.",
  },
];

function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function seedCatalogue() {
  const catIds = new Map<string, number>();
  for (const [i, c] of CATEGORIES.entries()) {
    const [row] = await db.insert(schema.categories).values({ ...c, sortOrder: i }).returning();
    catIds.set(c.slug, row.id);
  }
  const now = Math.floor(Date.now() / 1000);
  for (const [i, p] of PRODUCTS.entries()) {
    await db.insert(schema.products).values({
      name: p.name,
      nameAr: p.nameAr,
      slug: slugify(p.name),
      description: p.description,
      descriptionAr: p.descriptionAr,
      price: p.price,
      compareAtPrice: p.compare ?? null,
      stock: p.stock,
      sku: `AZ-${String(i + 1).padStart(3, "0")}`,
      categoryId: catIds.get(p.cat) ?? null,
      images: p.images,
      colors: p.colors ?? [],
      dimensions: p.dimensions ?? null,
      material: p.material ?? null,
      featured: !!p.featured,
      active: true,
      // spread creation dates so "Nouveautés" looks natural
      createdAt: new Date((now - i * 86400 * 3) * 1000),
      updatedAt: new Date((now - i * 86400 * 3) * 1000),
    });
  }
  console.log(`✓ ${CATEGORIES.length} catégories et ${PRODUCTS.length} produits de démonstration`);
}

async function seedDemoOrders() {
  const prods = await db.select().from(schema.products);
  const names = ["Salma Benali", "Youssef El Amrani", "Imane Tazi", "Karim Berrada", "Nadia Ouazzani", "Omar Chraibi", "Hajar Alaoui", "Mehdi Bennis", "Sara Idrissi", "Anas Fassi"];
  const cities = ["Casablanca", "Rabat", "Marrakech", "Tanger", "Fès", "Agadir", "Kénitra", "Meknès"];
  const statuses = ["delivered", "delivered", "delivered", "shipped", "confirmed", "preparing", "new", "new", "cancelled", "delivered"] as const;
  const now = Date.now();
  for (let i = 0; i < 26; i++) {
    const n = 1 + (i % 3);
    const picked = Array.from({ length: n }, (_, k) => prods[(i * 7 + k * 5) % prods.length]);
    const items = picked.map((p, k) => ({ p, qty: 1 + ((i + k) % 2) }));
    const subtotal = items.reduce((s, x) => s + x.p.price * x.qty, 0);
    const shipping = subtotal >= 3000 ? 0 : 49;
    const status = statuses[i % statuses.length];
    const created = new Date(now - (i * 1.1 + Math.random()) * 86400000);
    const [order] = await db
      .insert(schema.orders)
      .values({
        number: `AZ${10001 + i}`,
        customerName: names[i % names.length],
        phone: `06${String(10000000 + ((i * 7919) % 89999999)).padStart(8, "0")}`,
        city: cities[i % cities.length],
        address: `${12 + i} Rue des Orangers, Quartier ${["Maârif", "Agdal", "Guéliz", "Malabata", "Hay Riad"][i % 5]}`,
        subtotal,
        shippingFee: shipping,
        total: subtotal + shipping,
        status,
        createdAt: created,
        updatedAt: created,
      })
      .returning();
    await db.insert(schema.orderItems).values(
      items.map((x) => ({
        orderId: order.id,
        productId: x.p.id,
        name: x.p.name,
        image: x.p.images[0] ?? null,
        price: x.p.price,
        quantity: x.qty,
        color: x.p.colors[0] ?? null,
      })),
    );
    await db.insert(schema.orderEvents).values({ orderId: order.id, status: "new", createdAt: created });
    if (status !== "new") await db.insert(schema.orderEvents).values({ orderId: order.id, status, createdAt: new Date(created.getTime() + 3600_000 * 20) });
  }
  console.log("✓ 26 commandes de démonstration");
}

async function main() {
  const url = process.env.DATABASE_URL ?? "file:./data/azizi.db";
  if (url.startsWith("file:")) fs.mkdirSync("./data", { recursive: true });

  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("✓ Base de données à jour");

  const reset = process.argv.includes("--reset-demo");
  if (reset) {
    await db.delete(schema.orderEvents);
    await db.delete(schema.orderItems);
    await db.delete(schema.orders);
    await db.delete(schema.products);
    await db.delete(schema.categories);
    await db.delete(schema.coupons);
    console.log("✓ Données réinitialisées");
  }

  const [{ n: adminCount }] = await db.select({ n: sql<number>`count(*)` }).from(schema.admins);
  if (Number(adminCount) === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@azizihome.ma").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "azizi2026";
    await db.insert(schema.admins).values({ name: "Administrateur", email, passwordHash: await bcrypt.hash(password, 10) });
    console.log(`✓ Compte admin créé : ${email} / ${password}  (changez le mot de passe dans Paramètres)`);
  }

  const [{ n: catCount }] = await db.select({ n: sql<number>`count(*)` }).from(schema.categories);
  if (Number(catCount) === 0 && !process.argv.includes("--no-demo")) {
    await seedCatalogue();
    await seedDemoOrders();
    await db.insert(schema.coupons).values({ code: "BIENVENUE10", type: "percent", value: 10, minOrder: 1000 }).onConflictDoNothing();
    console.log("✓ Code promo BIENVENUE10 (-10% dès 1000 DH)");
  }

  const existing = await db.query.settings.findFirst();
  if (!existing) {
    await db.insert(schema.settings).values({ key: "store", value: DEFAULT_SETTINGS });
    console.log("✓ Paramètres par défaut");
  }
  console.log("Terminé.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
