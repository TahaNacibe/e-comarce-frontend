import type {
  Address, Category, DeliveryOption, ImageAsset, LayoutBlock, Order, Product, ProductCard, ProductProperty, Review, SiteSettings, User, Variant,
} from "@repo/shared";
import type { HomeSectionData } from "@/types/api";
import { storefrontConfig } from "@/config/storefront";

/* ---------- image placeholders (SVG data URIs, no network) ---------- */
export function svgImage(label: string, hue: number, w = 800, h = 1000): ImageAsset {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},18%,90%)"/><stop offset="1" stop-color="hsl(${(hue + 25) % 360},22%,78%)"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/>
<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="${Math.round(w / 12)}" fill="hsl(${hue},20%,30%)" opacity=".55">${label.replace(/&/g, "&amp;")}</text></svg>`;
  return { url: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`, publicId: `mock/${label}`, width: w, height: h, alt: label };
}

/* ---------- categories ---------- */
const cat = (id: string, name: string, slug: string, parentId: string | null, order: number, hue: number, productCount = 0): Category =>
  ({ id, name, slug, parentId, order, isActive: true, productCount, image: svgImage(name, hue, 800, 800) });

export const flatCategories: Category[] = [
  cat("c-men", "Men", "men", null, 1, 210), cat("c-women", "Women", "women", null, 2, 330), cat("c-acc", "Accessories", "accessories", null, 3, 40),
  cat("c-shorts", "Shorts", "shorts", "c-men", 1, 200), cat("c-jackets", "Jackets", "jackets", "c-men", 2, 220), cat("c-tees", "T-shirts", "t-shirts", "c-men", 3, 190),
  cat("c-dresses", "Dresses", "dresses", "c-women", 1, 340), cat("c-knit", "Knitwear", "knitwear", "c-women", 2, 320), cat("c-sneakers", "Sneakers", "sneakers", "c-women", 3, 300),
  cat("c-bags", "Bags", "bags", "c-acc", 1, 30), cat("c-caps", "Caps", "caps", "c-acc", 2, 50),
];

export function categoryTree(): Category[] {
  const counts = new Map<string, number>();
  for (const p of products) counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
  const withCount = flatCategories.map((c) => ({ ...c, productCount: counts.get(c.id) ?? 0 }));
  return withCount.filter((c) => c.parentId === null).map((root) => {
    const children = withCount.filter((c) => c.parentId === root.id);
    return { ...root, productCount: children.reduce((n, c) => n + (c.productCount ?? 0), 0), children };
  });
}

/* ---------- products ---------- */
const COLORS = [
  { value: "Black", hex: "#141414" }, { value: "Sand", hex: "#d8c9a3" }, { value: "Olive", hex: "#6b705c" },
  { value: "Navy", hex: "#1f2a44" }, { value: "Rust", hex: "#a4472a" }, { value: "Ivory", hex: "#f1ede2" },
];
const SIZES = ["S", "M", "L", "XL"];
const SHOES = ["38", "39", "40", "41", "42", "43"];

interface Seed { title: string; cat: string; brand: string; price: number; kind: "apparel" | "shoes" | "plain"; colors: number; pct?: number; compare?: boolean; featured?: boolean; sold: number; rating: number; ratingCount: number; ageDays: number }

const seeds: Seed[] = [
  { title: "Relaxed Linen Shorts", cat: "c-shorts", brand: "Nord", price: 4900, kind: "apparel", colors: 4, pct: 20, sold: 320, rating: 4.6, ratingCount: 58, ageDays: 40, featured: true },
  { title: "Pleated Chino Shorts", cat: "c-shorts", brand: "Atelier 9", price: 5400, kind: "apparel", colors: 3, sold: 190, rating: 4.3, ratingCount: 31, ageDays: 12 },
  { title: "Technical Run Shorts", cat: "c-shorts", brand: "Nord", price: 3900, kind: "apparel", colors: 2, pct: 35, sold: 410, rating: 4.5, ratingCount: 77, ageDays: 90 },
  { title: "Waxed Field Jacket", cat: "c-jackets", brand: "Atelier 9", price: 18900, kind: "apparel", colors: 3, compare: true, featured: true, sold: 140, rating: 4.8, ratingCount: 44, ageDays: 20 },
  { title: "Quilted Liner Jacket", cat: "c-jackets", brand: "Fjell", price: 12900, kind: "apparel", colors: 3, pct: 25, sold: 210, rating: 4.4, ratingCount: 39, ageDays: 70 },
  { title: "Harrington Jacket", cat: "c-jackets", brand: "Fjell", price: 14900, kind: "apparel", colors: 2, sold: 95, rating: 4.1, ratingCount: 18, ageDays: 5 },
  { title: "Heavyweight Tee", cat: "c-tees", brand: "Nord", price: 2900, kind: "apparel", colors: 6, sold: 880, rating: 4.7, ratingCount: 212, ageDays: 150, featured: true },
  { title: "Pocket Tee", cat: "c-tees", brand: "Nord", price: 2400, kind: "apparel", colors: 4, pct: 15, sold: 520, rating: 4.2, ratingCount: 96, ageDays: 110 },
  { title: "Wrap Midi Dress", cat: "c-dresses", brand: "Maren", price: 8900, kind: "apparel", colors: 3, sold: 260, rating: 4.6, ratingCount: 61, ageDays: 9 },
  { title: "Satin Slip Dress", cat: "c-dresses", brand: "Maren", price: 7600, kind: "apparel", colors: 3, pct: 30, sold: 340, rating: 4.5, ratingCount: 83, ageDays: 60 },
  { title: "Merino Crew Sweater", cat: "c-knit", brand: "Fjell", price: 11900, kind: "apparel", colors: 4, compare: true, sold: 175, rating: 4.9, ratingCount: 52, ageDays: 30, featured: true },
  { title: "Ribbed Cardigan", cat: "c-knit", brand: "Maren", price: 9900, kind: "apparel", colors: 3, sold: 120, rating: 4.0, ratingCount: 22, ageDays: 3 },
  { title: "Court Leather Sneaker", cat: "c-sneakers", brand: "Atelier 9", price: 12900, kind: "shoes", colors: 2, sold: 450, rating: 4.7, ratingCount: 130, ageDays: 80, featured: true },
  { title: "Suede Trainer", cat: "c-sneakers", brand: "Fjell", price: 10900, kind: "shoes", colors: 3, pct: 20, sold: 230, rating: 4.4, ratingCount: 47, ageDays: 45 },
  { title: "Canvas Tote", cat: "c-bags", brand: "Nord", price: 3400, kind: "plain", colors: 0, sold: 600, rating: 4.6, ratingCount: 109, ageDays: 200 },
  { title: "Leather Crossbody Bag", cat: "c-bags", brand: "Maren", price: 14900, kind: "plain", colors: 0, pct: 10, sold: 85, rating: 4.8, ratingCount: 26, ageDays: 14 },
  { title: "Six Panel Cap", cat: "c-caps", brand: "Nord", price: 2200, kind: "plain", colors: 0, sold: 300, rating: 4.1, ratingCount: 35, ageDays: 120 },
  { title: "Wool Beanie", cat: "c-caps", brand: "Fjell", price: 2600, kind: "plain", colors: 0, pct: 40, sold: 410, rating: 4.3, ratingCount: 64, ageDays: 100 },
];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const hashN = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

function buildProduct(seed: Seed, idx: number): Product {
  const id = `p-${idx + 1}`;
  const slug = slugify(seed.title);
  const hue = hashN(slug) % 360;
  const palette = COLORS.slice(0, seed.colors);
  const properties: ProductProperty[] = [];
  if (seed.kind === "apparel") {
    properties.push({ name: "Size", type: "TEXT", values: SIZES.map((v) => ({ value: v })) });
    properties.push({ name: "Color", type: "COLOR", values: palette.map((c) => ({ value: c.value, hex: c.hex })) });
  } else if (seed.kind === "shoes") {
    properties.push({ name: "Size", type: "TEXT", values: SHOES.map((v) => ({ value: v })) });
    properties.push({ name: "Color", type: "COLOR", values: palette.map((c) => ({ value: c.value, hex: c.hex })) });
  }
  const variants: Variant[] = [];
  const combos = (): Record<string, string>[] => {
    if (!properties.length) return [{}];
    let acc: Record<string, string>[] = [{}];
    for (const p of properties) acc = acc.flatMap((a) => p.values.map((v) => ({ ...a, [p.name]: v.value })));
    return acc;
  };
  combos().forEach((options, i) => {
    const h = hashN(`${slug}${i}`);
    const stock = h % 7 === 0 ? 0 : h % 5 === 0 ? (h % 4) + 1 : 8 + (h % 40);
    variants.push({
      id: `v-${idx + 1}-${i + 1}`, productId: id, sku: `${slug.slice(0, 4).toUpperCase()}-${idx + 1}${String(i + 1).padStart(2, "0")}`,
      options, stock: Math.min(stock, 20), isActive: true,
      price: options.Size === "XL" && seed.kind === "apparel" ? seed.price + 300 : undefined,
    });
  });
  const pct = seed.pct;
  const effective = (list: number) => (pct ? Math.round(list * (1 - pct / 100)) : list);
  const prices = variants.filter((v) => v.isActive).map((v) => effective(v.price ?? seed.price));
  const main = svgImage(seed.title, hue);
  return {
    id, title: seed.title, slug,
    description: `${seed.title} by ${seed.brand}. Cut from durable, responsibly sourced fabric with a considered fit and finishing details that hold up to daily wear.\n\nMachine washable. Designed to be layered across seasons.`,
    categoryId: seed.cat, brand: seed.brand, tags: [seed.brand.toLowerCase(), slugify(seed.title).split("-")[0] ?? ""], status: "ACTIVE",
    isFeatured: Boolean(seed.featured), mainImage: main,
    images: [1, 2, 3].map((n) => svgImage(`${seed.title} ${n + 1}`, (hue + n * 12) % 360)),
    basePrice: seed.price, compareAtPrice: seed.compare ? Math.round(seed.price * 1.25) : undefined, properties, variants,
    priceMin: Math.min(...prices), priceMax: Math.max(...prices), discountPercent: pct,
    stockTotal: variants.reduce((n, v) => n + v.stock, 0), soldCount: seed.sold, ratingAvg: seed.rating, ratingCount: seed.ratingCount,
    createdAt: daysAgo(seed.ageDays), updatedAt: daysAgo(1),
  };
}

export const products: Product[] = seeds.map(buildProduct);

export function toCard(p: Product): ProductCard {
  const cat = flatCategories.find((c) => c.id === p.categoryId);
  const colors = p.properties.find((x) => x.type === "COLOR");
  return {
    id: p.id, title: p.title, slug: p.slug, mainImage: p.mainImage, basePrice: p.basePrice, compareAtPrice: p.compareAtPrice,
    priceMin: p.priceMin, priceMax: p.priceMax, discountPercent: p.discountPercent, ratingAvg: p.ratingAvg, ratingCount: p.ratingCount,
    stockTotal: p.stockTotal, brand: p.brand, isFeatured: p.isFeatured, categoryName: cat?.name,
    isNew: Date.now() - new Date(p.createdAt).getTime() < 21 * 86_400_000,
    colorSwatches: colors?.values.map((v) => v.hex ?? "#999"),
  };
}

/* ---------- reviews ---------- */
const NAMES = ["Amira B.", "Lucas M.", "Sofia R.", "Karim D.", "Elena V.", "Noah T.", "Yara H.", "Omar S."];
const BODIES = [
  "Fits true to size and the fabric feels great after a few washes.",
  "Better than expected. Got compliments the first day I wore it.",
  "Good quality for the price. Delivery was quick too.",
  "Nice cut, but the color is slightly different from the photos.",
  "My second purchase from this store. Still happy.",
];
export const reviews: Review[] = products.flatMap((p, pi) =>
  Array.from({ length: Math.min(6, 2 + (pi % 5)) }, (_, i) => ({
    id: `r-${p.id}-${i}`, productId: p.id, userId: `u-seed-${i}`, authorName: NAMES[(pi + i) % NAMES.length] ?? "Customer",
    rating: ([5, 4, 5, 3, 5, 4] as const)[(pi + i) % 6] ?? 5, title: i % 2 ? "Solid piece" : "Love it", body: BODIES[(pi + i) % BODIES.length] ?? "",
    status: "APPROVED" as const, verifiedPurchase: i % 2 === 0, createdAt: daysAgo(3 + i * 9 + pi),
  })),
);

/* ---------- site settings ---------- */
export const site: SiteSettings = {
  storeName: storefrontConfig.identity.storeName ?? "Nordlane",
  tagline: storefrontConfig.identity.tagline,
  brandColor: storefrontConfig.identity.brandColor,
  logoLight: storefrontConfig.identity.logoLight,
  logoDark: storefrontConfig.identity.logoDark,
  favicon: storefrontConfig.identity.favicon,
  announcementBar: {
    text: { en: "Free delivery on orders over $150", ar: "توصيل مجاني للطلبات التي تزيد عن 150 دولارا", fr: "Livraison gratuite pour les commandes de plus de 150 $" },
    href: "/products?sort=newest",
    isActive: true,
  },
  contact: { phone: "+1 555 010 2030", email: "hello@nordlane.example", address: "12 Harbour Street, Portland, OR" },
  socials: [{ platform: "instagram", url: "https://instagram.com/" }, { platform: "x", url: "https://x.com/" }, { platform: "youtube", url: "https://youtube.com/" }],
  map: { lat: 45.5231, lng: -122.6765, label: "Nordlane studio", zoom: 14 },
  currency: { code: "USD", symbol: "$", position: "BEFORE", decimals: 2 },
  footer: {
    about: {
      en: "Nordlane designs everyday clothing that is cut well, made to be repaired, and priced fairly.",
      ar: "تصمم نوردلين ملابس يومية محكمة القص قابلة للإصلاح وأسعارها مناسبة.",
      fr: "Nordlane crée des vêtements de tous les jours bien coupés, réparables et proposés à un prix juste.",
    },
    columns: [
      { title: { en: "Shop", ar: "التسوق", fr: "Boutique" }, links: [{ label: { en: "New arrivals", ar: "وصل حديثا", fr: "Nouveautés" }, href: "/products?sort=newest" }, { label: { en: "Best sellers", ar: "الأكثر مبيعا", fr: "Meilleures ventes" }, href: "/products?sort=best_selling" }, { label: { en: "Sale", ar: "تخفيضات", fr: "Soldes" }, href: "/products?onSale=true" }] },
      { title: { en: "Company", ar: "الشركة", fr: "Entreprise" }, links: [{ label: { en: "About", ar: "من نحن", fr: "À propos" }, href: "/about" }, { label: { en: "Contact", ar: "اتصل بنا", fr: "Contact" }, href: "/contact" }] },
      { title: { en: "Account", ar: "الحساب", fr: "Compte" }, links: [{ label: { en: "My orders", ar: "طلباتي", fr: "Mes commandes" }, href: "/account/orders" }, { label: { en: "Wishlist", ar: "قائمة الرغبات", fr: "Liste de souhaits" }, href: "/account/wishlist" }] },
    ],
  },
  trustBadgesEnabled: true,
  trustBadges: [
    { id: "free-shipping", icon: "truck", title: { en: "Free shipping", ar: "الشحن المجاني", fr: "Livraison gratuite" }, text: { en: "On orders over $150", ar: "للطلبات التي تزيد عن 150 دولارا", fr: "Pour les commandes de plus de 150 $" }, isActive: true },
    { id: "flexible-payment", icon: "credit-card", title: { en: "Flexible payment", ar: "دفع مرن", fr: "Paiement flexible" }, text: { en: "Pay on delivery", ar: "الدفع عند الاستلام", fr: "Paiement à la livraison" }, isActive: true },
    { id: "support", icon: "headphones", title: { en: "24/7 support", ar: "دعم على مدار الساعة", fr: "Support 24h/24" }, text: { en: "We reply within a day", ar: "نرد خلال يوم واحد", fr: "Nous répondons sous un jour" }, isActive: true },
    { id: "easy-returns", icon: "rotate-ccw", title: { en: "Easy returns", ar: "إرجاع سهل", fr: "Retours faciles" }, text: { en: "30 days, no questions", ar: "30 يوما دون أسئلة", fr: "30 jours, sans questions" }, isActive: true },
  ],
  seo: { ...storefrontConfig.identity.seo, description: "Well cut basics, outerwear and accessories." },
  features: { reviewsEnabled: true, reviewsRequirePurchase: false, reviewsAutoApprove: false, wishlistEnabled: true, guestCheckout: false },
  orderNumberPrefix: "ORD-",
};

export const deliveryOptions: DeliveryOption[] = [
  { id: "d-std", name: "Home delivery", description: "Tracked courier delivery", price: 499, estimatedDaysMin: 3, estimatedDaysMax: 5, freeAbove: 15000, isActive: true, order: 1, serviceType: "HOME", destination: { countryCode: "DZ", country: "Algeria", city: "Constantine" } },
  { id: "d-office", name: "Mail office", description: "Collect from the local mail office", price: 399, estimatedDaysMin: 2, estimatedDaysMax: 4, isActive: true, order: 2, serviceType: "MAIL_OFFICE", destination: { countryCode: "DZ", country: "Algeria", city: "Constantine" } },
  { id: "d-exp", name: "Fast delivery", description: "Next working day in Constantine", price: 1299, estimatedDaysMin: 1, estimatedDaysMax: 2, isActive: true, order: 3, serviceType: "FAST_DELIVERY", destination: { countryCode: "DZ", country: "Algeria", city: "Constantine" } },
];

/* ---------- home ---------- */
const hero = (id: string, label: string, hue: number, w: number, h: number, extra: Partial<LayoutBlock>): LayoutBlock => ({
  id, kind: "IMAGE", layout: { desktop: { col: 1, row: 1, colSpan: 4, rowSpan: 2 }, mobile: { col: 1, row: 1, colSpan: 4, rowSpan: 2 } },
  image: svgImage(label, hue, w, h), fit: "COVER", focal: { x: 50, y: 50 }, radius: "2XL", overlay: 0, ...extra,
});

export function homeSections(): HomeSectionData[] {
  const cards = (f: (p: Product) => boolean, sort: (a: Product, b: Product) => number, n = 8) => products.filter(f).sort(sort).slice(0, n).map(toCard);
  const slide = (label: string, hue: number, title: string, cta: string, href: string) => ({
    image: svgImage(label, hue, 1600, 1000), mobileImage: svgImage(label, hue, 900, 1100), fit: "COVER" as const, focal: { x: 50, y: 50 },
    radius: "2XL" as const, overlay: 0,
    text: { title, subtitle: "New season essentials", badge: "New", ctaLabel: cta, ctaHref: href, position: "BL" as const, color: "DARK" as const, size: "XL" as const },
  });
  return [
    {
      id: "s-hero", type: "BLOCK_GRID", order: 1, isActive: true,
      config: {
        columns: 12, rowHeight: 110, gap: 16, maxWidth: "container",
        blocks: [
          { id: "b-car", kind: "CAROUSEL", layout: { desktop: { col: 1, row: 1, colSpan: 8, rowSpan: 5 }, mobile: { col: 1, row: 1, colSpan: 4, rowSpan: 4 } },
            fit: "COVER", focal: { x: 50, y: 50 }, radius: "2XL", overlay: 0, autoplayMs: 5500, showDots: true, showArrows: true,
            slides: [slide("Autumn outerwear", 28, "Outerwear for the long season", "Shop jackets", "/products?category=jackets"), slide("Knitwear", 340, "Soft layers, built to last", "Shop knitwear", "/products?category=knitwear")] },
          hero("b-a", "Sneakers", 200, 900, 700, { layout: { desktop: { col: 9, row: 1, colSpan: 4, rowSpan: 3 }, mobile: { col: 1, row: 5, colSpan: 2, rowSpan: 2 } }, href: "/products?category=sneakers",
            text: { title: "Sneakers", badge: "Back in stock", position: "BL", color: "DARK", size: "MD" } }),
          hero("b-b", "Sale", 12, 900, 500, { layout: { desktop: { col: 9, row: 4, colSpan: 4, rowSpan: 2 }, mobile: { col: 3, row: 5, colSpan: 2, rowSpan: 2 } }, href: "/products?onSale=true", overlay: 25,
            text: { title: "Up to 40% off", ctaLabel: "Shop sale", position: "BL", color: "LIGHT", size: "MD" } }),
        ],
      },
    },
    { id: "s-cats", type: "CATEGORY_TILES", title: "Browse categories", order: 2, isActive: true, config: { categoryIds: [] }, categories: categoryTree().flatMap((c) => c.children ?? []).slice(0, 6) },
    { id: "s-new", type: "PRODUCT_RAIL", title: "New arrivals", order: 3, isActive: true, config: { source: "NEW_ARRIVALS", limit: 8, layout: "CAROUSEL", viewAllHref: "/products?sort=newest" }, products: cards(() => true, (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)) },
    {
      id: "s-deal", type: "DEAL_BANNER", order: 4, isActive: true,
      config: { showCountdown: true, block: hero("b-deal", "Last chance", 20, 1600, 700, { text: { title: "Last chance: up to 40% off", subtitle: "Selected styles while stock lasts", ctaLabel: "Shop the sale", ctaHref: "/products?onSale=true", position: "ML", color: "LIGHT", size: "LG" } }) },
      offer: { id: "o-1", name: "Winter sale", endsAt: new Date(Date.now() + 3 * 86_400_000).toISOString() },
    },
    { id: "s-best", type: "PRODUCT_RAIL", title: "Best sellers", order: 5, isActive: true, config: { source: "BEST_SELLERS", limit: 4, layout: "GRID", viewAllHref: "/products?sort=best_selling" }, products: cards(() => true, (a, b) => b.soldCount - a.soldCount, 4) },
    { id: "s-trust", type: "TRUST_BADGES", order: 6, isActive: true, config: {} },
    { id: "s-rev", type: "REVIEWS_STRIP", title: "What customers say", order: 7, isActive: true, config: {}, reviews: reviews.filter((r) => r.rating === 5).slice(0, 5) },
    { id: "s-news", type: "NEWSLETTER", title: "Get early access to new drops", order: 8, isActive: true, config: {} },
  ];
}

/* ---------- users, orders (mutable demo state) ---------- */
export const users: (User & { password: string })[] = [
  { id: "u-demo", email: "demo@nordlane.example", name: "Demo Customer", role: "CUSTOMER", status: "ACTIVE", createdAt: daysAgo(200), password: "password123" },
];
export const addresses = new Map<string, Address[]>([
  ["u-demo", [{ id: "a-1", label: "Home", fullName: "Demo Customer", phone: "+1 555 000 1111", line1: "42 Elm Street", city: "Portland", region: "OR", postalCode: "97201", country: "United States", isDefault: true }]],
]);
export const orders: Order[] = [];
export const wishlists = new Map<string, Set<string>>();
