import type { Role, UserStatus, ProductStatus, OrderStatus, PaymentMethod, PaymentStatus, DiscountType, PromoType, OfferScope, ReviewStatus, ApiKeyScope, LogMode, BlacklistTarget } from "../enums";


export type ID = string;
export type ISODate = string;
export type Money = number;
export type Locale = "en" | "ar" | "fr";
export type LocalizedText = Record<Locale, string>;

export interface ImageAsset { url: string; publicId: string; width: number; height: number; alt?: string }

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
  extra?: Record<string, unknown>;
}

export type ErrorCode =
  | "VALIDATION_ERROR" | "BAD_REQUEST" | "UNAUTHENTICATED" | "TOKEN_EXPIRED" | "FORBIDDEN" | "API_KEY_INVALID"
  | "API_KEY_SCOPE" | "ORIGIN_NOT_ALLOWED" | "BLACKLISTED" | "TIMED_OUT" | "RATE_LIMITED" | "NOT_FOUND" | "CONFLICT"
  | "OUT_OF_STOCK" | "PROMO_INVALID" | "PAYLOAD_TOO_LARGE" | "UNSUPPORTED_MEDIA" | "REQUEST_TIMEOUT" | "INTERNAL_ERROR";

export type ApiSuccess<T> = { success: true; data: T; meta?: PageMeta };
export type ApiFailure = { success: false; error: { code: ErrorCode; message: string; details?: unknown; requestId: string } };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;


export interface User {
  id: ID; email: string; name: string; phone?: string; role: Role; status: UserStatus; avatar?: ImageAsset;
  createdAt: ISODate; lastLoginAt?: ISODate;
}
export interface Address {
  id: ID; label?: string; fullName: string; phone: string; line1: string; line2?: string; city: string;
  region?: string; postalCode?: string; country: string; isDefault: boolean;
}
export interface AuthTokens { accessToken: string; refreshToken: string; accessExpiresAt: ISODate; refreshExpiresAt: ISODate }

export interface Category {
  id: ID; name: string; slug: string; parentId: ID | null; image?: ImageAsset; order: number; isActive: boolean;
  productCount?: number; children?: Category[];
}
export interface ProductProperty { name: string; type: "TEXT" | "COLOR"; values: { value: string; hex?: string }[] }
export interface Variant {
  id: ID; productId: ID; sku: string; options: Record<string, string>; price?: Money; stock: number; isActive: boolean; image?: ImageAsset;
}
export interface Product {
  id: ID; title: string; slug: string; description: string; categoryId: ID; brand?: string; tags: string[];
  status: ProductStatus; isFeatured: boolean; mainImage: ImageAsset; images: ImageAsset[];
  basePrice: Money; compareAtPrice?: Money; properties: ProductProperty[]; variants?: Variant[];
  priceMin: Money; priceMax: Money; discountPercent?: number; stockTotal: number; soldCount: number;
  ratingAvg: number; ratingCount: number; createdAt: ISODate; updatedAt: ISODate;
}
export type ProductCard = Pick<Product,
  "id" | "title" | "slug" | "mainImage" | "basePrice" | "compareAtPrice" | "priceMin" | "priceMax" | "discountPercent" |
  "ratingAvg" | "ratingCount" | "stockTotal" | "brand" | "isFeatured"> & { categoryName?: string; isNew?: boolean; colorSwatches?: string[] };

export interface Offer {
  id: ID; name: string; badgeText?: string; scope: OfferScope; categoryIds: ID[]; productIds: ID[];
  type: DiscountType; value: number; startsAt: ISODate; endsAt?: ISODate; isActive: boolean; priority: number;
}
export interface PromoCode {
  id: ID; code: string; type: PromoType; value: number; minOrderTotal?: Money; maxDiscount?: Money;
  maxUses?: number; usedCount: number; maxUsesPerUser?: number; startsAt?: ISODate; endsAt?: ISODate; isActive: boolean;
}
export type DeliveryServiceType = "HOME" | "MAIL_OFFICE" | "FAST_DELIVERY";
export interface DeliveryDestination { countryCode?: string; country: string; city: string; district?: string }
export interface DeliveryOption {
  id: ID; name: string; description?: string; price: Money; estimatedDaysMin?: number; estimatedDaysMax?: number;
  freeAbove?: Money; isActive: boolean; order: number; destination?: DeliveryDestination; serviceType?: DeliveryServiceType;
}

export interface CartLineInput { productId: ID; variantId: ID; quantity: number }
export interface QuoteLine {
  productId: ID; variantId: ID; title: string; image: ImageAsset; options: Record<string, string>;
  unitPrice: Money; quantity: number; lineTotal: Money; available: number; ok: boolean;
  issue?: "OUT_OF_STOCK" | "LOW_STOCK" | "INACTIVE" | "PRICE_CHANGED";
}
export interface Quote {
  lines: QuoteLine[]; subtotal: Money; offerDiscount: Money; promoDiscount: Money; shippingFee: Money; total: Money;
  promo?: { code: string; type: PromoType; value: number };
}
export interface OrderItem {
  productId: ID; variantId: ID; title: string; sku: string; image: ImageAsset; options: Record<string, string>;
  unitPrice: Money; quantity: number; lineTotal: Money;
}
export interface Order {
  id: ID; number: string; userId: ID; items: OrderItem[]; status: OrderStatus; paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus; subtotal: Money; offerDiscount: Money; promoDiscount: Money; shippingFee: Money; total: Money;
  promoCode?: string; delivery?: { optionId: ID; name: string; price: Money };
  shippingAddress: Omit<Address, "id" | "isDefault">; customerNote?: string; internalNote?: string;
  statusHistory: { status: OrderStatus; at: ISODate; by?: ID; note?: string }[]; createdAt: ISODate; updatedAt: ISODate;
}
export interface Review {
  id: ID; productId: ID; userId: ID; authorName: string; rating: 1 | 2 | 3 | 4 | 5; title?: string; body: string;
  status: ReviewStatus; verifiedPurchase: boolean; createdAt: ISODate;
}

export interface SiteSettings {
  storeName: string; logoLight?: ImageAsset; logoDark?: ImageAsset; favicon?: ImageAsset; tagline?: string;
  brandColor?: string;
  announcementBar?: { text: LocalizedText; href?: string; isActive: boolean };
  contact: { phone?: string; email?: string; address?: string };
  socials: { platform: "facebook" | "instagram" | "x" | "tiktok" | "youtube" | "linkedin" | "whatsapp" | "telegram" | "other"; url: string; label?: string }[];
  map?: { lat: number; lng: number; label?: string; zoom?: number; embedUrl?: string };
  currency: { code: string; symbol: string; position: "BEFORE" | "AFTER"; decimals: number };
  footer: { about?: LocalizedText; columns: { title: LocalizedText; links: { label: LocalizedText; href: string }[] }[] };
  trustBadgesEnabled: boolean;
  trustBadges: { id: string; icon: string; title: LocalizedText; text: LocalizedText; isActive: boolean }[];
  seo: { title?: string; description?: string; ogImage?: ImageAsset };
  features: { reviewsEnabled: boolean; reviewsRequirePurchase: boolean; reviewsAutoApprove: boolean; wishlistEnabled: boolean; guestCheckout: boolean };
  orderNumberPrefix: string;
}

export type SectionType = "BLOCK_GRID" | "CATEGORY_TILES" | "PRODUCT_RAIL" | "DEAL_BANNER" | "TRUST_BADGES" | "REVIEWS_STRIP" | "NEWSLETTER" | "RICH_TEXT";

export interface Placement { col: number; row: number; colSpan: number; rowSpan: number; hidden?: boolean }
export interface LayoutBlock {
  id: string; kind: "IMAGE" | "CAROUSEL"; layout: { desktop: Placement; mobile: Placement };
  image?: ImageAsset; mobileImage?: ImageAsset; fit: "COVER" | "CONTAIN"; focal: { x: number; y: number };
  bgColor?: string; radius: "NONE" | "MD" | "XL" | "2XL"; overlay: number;
  text?: { title?: string; subtitle?: string; badge?: string; ctaLabel?: string; ctaHref?: string;
    position: "TL" | "TC" | "TR" | "ML" | "MC" | "MR" | "BL" | "BC" | "BR"; color: "LIGHT" | "DARK"; size: "SM" | "MD" | "LG" | "XL" };
  href?: string;
  slides?: Omit<LayoutBlock, "kind" | "layout" | "slides">[];
  autoplayMs?: number; showDots?: boolean; showArrows?: boolean;
}
export interface BlockGridConfig { columns: 12; rowHeight: number; gap: number; blocks: LayoutBlock[]; maxWidth?: "container" | "full" }
export interface ProductRailConfig {
  source: "NEW_ARRIVALS" | "BEST_SELLERS" | "ON_SALE" | "FEATURED" | "TOP_RATED" | "CATEGORY";
  categoryId?: ID; limit: number; layout: "GRID" | "CAROUSEL"; viewAllHref?: string;
}
export interface CategoryTilesConfig { categoryIds: ID[]; limit?: number }
export interface DealBannerConfig { block: LayoutBlock; offerId?: ID; showCountdown: boolean }

export interface HomeSection {
  id: ID; type: SectionType; title?: string; order: number; isActive: boolean;
  config: BlockGridConfig | ProductRailConfig | CategoryTilesConfig | DealBannerConfig | Record<string, unknown>;
}
