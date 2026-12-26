# 00 — Shared Contract (READ FIRST, ALL AGENTS)

This file is the **single source of truth** for everything the three apps share: folder ownership, conventions, response envelopes, enums, domain types, and the API surface index. The backend, storefront and controller agents each work from their own file (`01`, `02`, `03`) but **must not contradict this file**. If something here is wrong or missing, change it here first, then tell the other agents.

---

## 1. Monorepo layout and ownership

```
ecommerce/
├─ package.json                  # pnpm workspaces + turborepo
├─ pnpm-workspace.yaml
├─ turbo.json
├─ .env.example                  # merged at the end from all apps
├─ docs/                         # these md files
├─ packages/
│  └─ shared/                    # OWNER: shared (frozen after Phase 0, see §9)
│     ├─ src/types/              # TS domain types (section 6)
│     ├─ src/schemas/            # zod schemas (request bodies + query params)
│     ├─ src/enums.ts
│     ├─ src/constants.ts        # limits (max images = 5, page size caps ...)
│     ├─ src/money.ts            # formatMoney(), helpers
│     └─ src/index.ts
└─ apps/
   ├─ api/                       # OWNER: backend agent   -> 01-backend.md
   ├─ storefront/                # OWNER: storefront agent -> 02-storefront.md
   └─ controller/                # OWNER: controller agent -> 03-controller.md
```

**Rules**
- An agent only edits files inside its own `apps/<name>` folder.
- `packages/shared` is built in **Phase 0** by whoever starts first (recommended: the backend agent). It is derived directly from section 6 and section 4/5 of this file. After Phase 0 it is only changed by agreement, because all three apps depend on it.
- Apps import shared code only as `@repo/shared`. No app imports from another app.
- Each app has its own `package.json`, `tsconfig.json` (extending `tsconfig.base.json` at the root), `.env.example`, `README.md`.
- Merging the work = copying the three `apps/*` folders into the monorepo. No file overlaps by design.

## 2. Global tech decisions

| Topic | Decision |
|---|---|
| Language | TypeScript everywhere, `strict: true` |
| Package manager | pnpm workspaces, Node 20+ |
| API | Express + Prisma (MongoDB) + Cloudinary |
| Validation | zod, schemas live in `@repo/shared`, used by API (validate) and frontends (forms) |
| Frontends | Next.js App Router, React Server Components first, Tailwind, shadcn/ui, Zustand |
| IDs | MongoDB ObjectId, always serialized as **string** (`ID`) |
| Dates | ISO-8601 UTC strings in JSON |
| Money | **Integer minor units** (e.g. cents). Never floats. One store currency, configured in site settings. Formatting is done only in the UI with `formatMoney()` |
| Auth transport | API returns tokens in JSON; each Next app stores them in **httpOnly cookies on its own domain** (BFF pattern, see §3) |
| Naming | DB/JSON fields `camelCase`, enums `UPPER_SNAKE`, URLs `kebab-case`, slugs lowercase `a-z0-9-` |
| Image object | always `ImageAsset` (section 6), never a bare URL string |
| Time zone | server stores UTC; UI formats in the browser/user locale |
| i18n | storefront supported locales: English (`en`), Arabic (`ar`) and French (`fr`); shared manager content uses localized text, and UI strings live in storefront message catalogs |

## 3. Request flow and key safety (important)

```
Browser ──► Next server (RSC / route handlers / server actions)  ──► Express API
             (holds API key + reads httpOnly cookies)               (validates key, JWT, limits)
```

- The **API key must never reach a browser**. Both Next apps call the API **server-side only** (RSC `fetch`, route handlers, server actions) through a `server-only` API client. Browser mutations go to a Next route handler/server action that forwards to the API.
- Two key scopes: `PUBLIC` (storefront) and `ADMIN` (controller). Admin routes need an `ADMIN` key **and** a staff/admin user session.
- Header names: `x-api-key`, `authorization: Bearer <accessToken>`, `x-request-id` (generated if absent), `x-forwarded-for` (forwarded by Next so the API rate-limits the real client IP; the API trusts it only from a configured proxy, see backend doc).
- The API still enforces a CORS allow-list for any browser-origin request.

## 4. Response envelope

All JSON responses use this shape.

```ts
// success
{ "success": true, "data": <T>, "meta"?: PageMeta }

// failure
{ "success": false, "error": { "code": ErrorCode, "message": string, "details"?: unknown, "requestId": string } }
```

```ts
type ErrorCode =
  | "VALIDATION_ERROR"        // 422, details = zod issues flattened
  | "BAD_REQUEST"             // 400
  | "UNAUTHENTICATED"         // 401
  | "TOKEN_EXPIRED"           // 401, client should refresh
  | "FORBIDDEN"               // 403
  | "API_KEY_INVALID"         // 401
  | "API_KEY_SCOPE"           // 403
  | "ORIGIN_NOT_ALLOWED"      // 403
  | "BLACKLISTED"             // 403
  | "TIMED_OUT"               // 403, temporary penalty, details.retryAfterSeconds
  | "RATE_LIMITED"            // 429, Retry-After header
  | "NOT_FOUND"               // 404
  | "CONFLICT"                // 409 (duplicate slug, email ...)
  | "OUT_OF_STOCK"            // 409, details = lines with available qty
  | "PROMO_INVALID"           // 422, details.reason
  | "PAYLOAD_TOO_LARGE"       // 413
  | "UNSUPPORTED_MEDIA"       // 415
  | "REQUEST_TIMEOUT"         // 408
  | "INTERNAL_ERROR";         // 500
```

Rate-limit headers on every response: `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`.

## 5. List endpoints contract (pagination, search, order, filter)

Every list endpoint (public and admin) follows this exactly.

**Query params**

| Param | Type | Default | Notes |
|---|---|---|---|
| `page` | int ≥ 1 | 1 | |
| `limit` | int 1..100 | 20 | storefront grids use 12 or 24 |
| `q` | string (≤ 100) | — | server-side search, endpoint decides searched fields |
| `sort` | string | endpoint default | `field:dir` list, e.g. `price:asc` or `createdAt:desc,title:asc`. Only whitelisted fields per endpoint, else 422 |
| *filters* | flat query params | — | endpoint specific, e.g. `category=shirts&minPrice=1000&maxPrice=9000&inStock=true` |

**Meta**

```ts
interface PageMeta {
  page: number; limit: number;
  total: number;           // total matching rows
  totalPages: number;
  hasNext: boolean; hasPrev: boolean;
}
```

Multi-value filters are comma separated: `brand=nike,adidas`. Product property filters use `props=color:red|blue,size:l` (comma between properties, `|` between values of one property, values lowercase).

Shared zod helper: `listQuerySchema(sortableFields, filterShape)` exported from `@repo/shared`.

## 6. Enums and domain types (exported from `@repo/shared`)

```ts
export type ID = string;
export type ISODate = string;
export type Money = number; // integer minor units

export interface ImageAsset { url: string; publicId: string; width: number; height: number; alt?: string }

export const Role = ["CUSTOMER","STAFF","ADMIN","OWNER"] as const;
export const UserStatus = ["ACTIVE","BLOCKED"] as const;
export const ProductStatus = ["DRAFT","ACTIVE","ARCHIVED"] as const;
export const OrderStatus = ["PENDING","CONFIRMED","PROCESSING","SHIPPED","DELIVERED","CANCELLED","RETURNED"] as const;
export const PaymentMethod = ["COD"] as const;           // extendable: "CARD","TRANSFER"...
export const PaymentStatus = ["UNPAID","PAID","REFUNDED"] as const;
export const DiscountType = ["PERCENT","FIXED"] as const;
export const PromoType = ["PERCENT","FIXED","FREE_SHIPPING"] as const;
export const OfferScope = ["ALL","CATEGORY","PRODUCT"] as const;
export const ReviewStatus = ["PENDING","APPROVED","REJECTED"] as const;
export const ApiKeyScope = ["PUBLIC","ADMIN"] as const;
export const LogMode = ["OFF","ERRORS","BASIC","FULL"] as const;
export const BlacklistTarget = ["IP","API_KEY","USER"] as const;
```

### Users & addresses
```ts
export interface User {
  id: ID; email: string; name: string; phone?: string;
  role: Role; status: UserStatus; avatar?: ImageAsset;
  createdAt: ISODate; lastLoginAt?: ISODate;
}
export interface Address {
  id: ID; label?: string; fullName: string; phone: string;
  line1: string; line2?: string; city: string; region?: string; postalCode?: string; country: string;
  isDefault: boolean;
}
export interface AuthTokens { accessToken: string; refreshToken: string; accessExpiresAt: ISODate; refreshExpiresAt: ISODate }
```

### Catalog
```ts
export interface Category {
  id: ID; name: string; slug: string; parentId: ID | null;
  image?: ImageAsset; order: number; isActive: boolean;
  productCount?: number; children?: Category[];   // children only in tree endpoints
}

/** Manager defined property of a product, e.g. Size: [M, L, XL], Color: [Red, Blue] */
export interface ProductProperty {
  name: string;                       // "Size"
  type: "TEXT" | "COLOR";             // COLOR values carry a swatch hex
  values: { value: string; hex?: string }[];
}

/** One purchasable combination. A product WITHOUT properties has exactly one "default" variant with options = {} */
export interface Variant {
  id: ID; productId: ID; sku: string;
  options: Record<string, string>;    // { Size: "L", Color: "Red" }
  price?: Money;                      // override of product base price, optional
  stock: number; isActive: boolean;
  image?: ImageAsset;                 // optional per-variant image
}

export interface Product {
  id: ID; title: string; slug: string; description: string;
  categoryId: ID; brand?: string; tags: string[];
  status: ProductStatus; isFeatured: boolean;
  mainImage: ImageAsset;
  images: ImageAsset[];               // max 5 additional (total gallery <= 6)
  basePrice: Money;                   // list price before offers
  compareAtPrice?: Money;             // optional crossed out price set by manager
  properties: ProductProperty[];
  variants?: Variant[];               // detail endpoints only
  // denormalized, computed by the API
  priceMin: Money; priceMax: Money;   // effective price after active offers (over active variants)
  discountPercent?: number;           // best active discount, for badges
  stockTotal: number;
  soldCount: number;
  ratingAvg: number; ratingCount: number;
  createdAt: ISODate; updatedAt: ISODate;
}

/** Light version for cards and grids */
export type ProductCard = Pick<Product,
  "id"|"title"|"slug"|"mainImage"|"basePrice"|"compareAtPrice"|"priceMin"|"priceMax"|"discountPercent"|
  "ratingAvg"|"ratingCount"|"stockTotal"|"brand"|"isFeatured"> & { categoryName?: string; isNew?: boolean; colorSwatches?: string[] };
```

### Pricing, offers, promos, delivery
```ts
export interface Offer {
  id: ID; name: string; badgeText?: string;
  scope: OfferScope; categoryIds: ID[]; productIds: ID[];
  type: DiscountType; value: number;        // percent 1..100 or minor units
  startsAt: ISODate; endsAt?: ISODate; isActive: boolean; priority: number;
}
export interface PromoCode {
  id: ID; code: string; type: PromoType; value: number;
  minOrderTotal?: Money; maxDiscount?: Money;
  maxUses?: number; usedCount: number; maxUsesPerUser?: number;
  startsAt?: ISODate; endsAt?: ISODate; isActive: boolean;
}
export interface DeliveryOption {
  id: ID; name: string; description?: string; price: Money;
  estimatedDaysMin?: number; estimatedDaysMax?: number;
  freeAbove?: Money; isActive: boolean; order: number;
}
```

### Cart, quote, orders
```ts
export interface CartLineInput { productId: ID; variantId: ID; quantity: number }
export interface QuoteLine {
  productId: ID; variantId: ID; title: string; image: ImageAsset; options: Record<string,string>;
  unitPrice: Money; quantity: number; lineTotal: Money;
  available: number; ok: boolean; issue?: "OUT_OF_STOCK" | "LOW_STOCK" | "INACTIVE" | "PRICE_CHANGED";
}
export interface Quote {
  lines: QuoteLine[]; subtotal: Money; offerDiscount: Money; promoDiscount: Money;
  shippingFee: Money; total: Money; promo?: { code: string; type: PromoType; value: number };
}
export interface OrderItem {            // snapshot at purchase time, never joined live
  productId: ID; variantId: ID; title: string; sku: string; image: ImageAsset;
  options: Record<string,string>; unitPrice: Money; quantity: number; lineTotal: Money;
}
export interface Order {
  id: ID; number: string;               // "ORD-000123"
  userId: ID; items: OrderItem[];
  status: OrderStatus; paymentMethod: PaymentMethod; paymentStatus: PaymentStatus;
  subtotal: Money; offerDiscount: Money; promoDiscount: Money; shippingFee: Money; total: Money;
  promoCode?: string;
  delivery?: { optionId: ID; name: string; price: Money };   // absent when no delivery options exist
  shippingAddress: Omit<Address, "id" | "isDefault">;
  customerNote?: string; internalNote?: string;
  statusHistory: { status: OrderStatus; at: ISODate; by?: ID; note?: string }[];
  createdAt: ISODate; updatedAt: ISODate;
}
```

### Reviews
```ts
export interface Review {
  id: ID; productId: ID; userId: ID; authorName: string; rating: 1|2|3|4|5;
  title?: string; body: string; status: ReviewStatus; verifiedPurchase: boolean; createdAt: ISODate;
}
```

### Site content (everything the manager can edit)
```ts
export interface SiteSettings {
  storeName: string; logoLight?: ImageAsset; logoDark?: ImageAsset; favicon?: ImageAsset;
  tagline?: string; brandColor?: string; announcementBar?: { text: string; href?: string; isActive: boolean };
  contact: { phone?: string; email?: string; address?: string };
  socials: { platform: "facebook"|"instagram"|"x"|"tiktok"|"youtube"|"linkedin"|"whatsapp"|"telegram"|"other"; url: string; label?: string }[];
  map?: { lat: number; lng: number; label?: string; zoom?: number; embedUrl?: string };
  currency: { code: string; symbol: string; position: "BEFORE"|"AFTER"; decimals: number };
  footer: { about?: string; columns: { title: string; links: { label: string; href: string }[] }[] };
  trustBadges: { icon: string; title: string; text: string }[];       // "Free Shipping", "24/7 Support"...
  seo: { title?: string; description?: string; ogImage?: ImageAsset };
  features: { reviewsEnabled: boolean; reviewsRequirePurchase: boolean; reviewsAutoApprove: boolean; wishlistEnabled: boolean; guestCheckout: boolean };
  orderNumberPrefix: string;
}

export type SectionType =
  | "BLOCK_GRID"        // customizable bento/carousel canvas (the hero)
  | "CATEGORY_TILES" | "PRODUCT_RAIL" | "DEAL_BANNER" | "TRUST_BADGES" | "REVIEWS_STRIP" | "NEWSLETTER" | "RICH_TEXT";

export interface HomeSection {
  id: ID; type: SectionType; title?: string; order: number; isActive: boolean;
  config: BlockGridConfig | ProductRailConfig | CategoryTilesConfig | DealBannerConfig | Record<string, unknown>;
}

export interface ProductRailConfig {
  source: "NEW_ARRIVALS" | "BEST_SELLERS" | "ON_SALE" | "FEATURED" | "TOP_RATED" | "CATEGORY";
  categoryId?: ID; limit: number; layout: "GRID" | "CAROUSEL"; viewAllHref?: string;
}
export interface CategoryTilesConfig { categoryIds: ID[]; limit?: number }       // empty = auto, top level
export interface DealBannerConfig { block: LayoutBlock; offerId?: ID; showCountdown: boolean }

/** 12 column CSS grid. Row height is fixed (rowHeight px) so height = rowSpan * rowHeight */
export interface BlockGridConfig { columns: 12; rowHeight: number; gap: number; blocks: LayoutBlock[]; maxWidth?: "container"|"full" }

export interface Placement { col: number; row: number; colSpan: number; rowSpan: number; hidden?: boolean }  // col 1..12, row >= 1

export interface LayoutBlock {
  id: string;
  kind: "IMAGE" | "CAROUSEL";
  layout: { desktop: Placement; mobile: Placement };   // mobile grid is 4 columns
  // IMAGE
  image?: ImageAsset; mobileImage?: ImageAsset;
  fit: "COVER" | "CONTAIN"; focal: { x: number; y: number };   // 0..100 object-position
  bgColor?: string; radius: "NONE" | "MD" | "XL" | "2XL"; overlay: number;  // 0..80 (% black overlay)
  text?: { title?: string; subtitle?: string; badge?: string; ctaLabel?: string; ctaHref?: string;
           position: "TL"|"TC"|"TR"|"ML"|"MC"|"MR"|"BL"|"BC"|"BR"; color: "LIGHT"|"DARK"; size: "SM"|"MD"|"LG"|"XL" };
  href?: string;                                        // whole block clickable (arrow icon in the corner)
  // CAROUSEL
  slides?: Omit<LayoutBlock, "kind"|"layout"|"slides">[];
  autoplayMs?: number; showDots?: boolean; showArrows?: boolean;
}
```

### Security & ops (admin only)
```ts
export interface ApiKeyInfo { id: ID; label: string; scope: ApiKeyScope; prefix: string; isActive: boolean; lastUsedAt?: ISODate; expiresAt?: ISODate; createdAt: ISODate }
export interface BlacklistEntry { id: ID; target: BlacklistTarget; value: string; reason?: string; source: "MANUAL"|"AUTO"; expiresAt?: ISODate; createdAt: ISODate }
export interface LogEntry {
  id: ID; at: ISODate; level: "debug"|"info"|"warn"|"error"; requestId: string;
  method?: string; path?: string; status?: number; durationMs?: number; ip?: string; userId?: ID; apiKeyPrefix?: string;
  message?: string; meta?: Record<string, unknown>;     // FULL mode: redacted headers/query/body/response excerpt, errors with stack
}
export interface LoggingConfig { mode: LogMode; retentionDays: number; maxBodyBytes: number }
```

## 7. API surface index

Base URL: `/api/v1`. Details (bodies, params, rules) are in `01-backend.md`. Frontend docs reference these same routes.

| Prefix | Used by | Auth |
|---|---|---|
| `/auth/*` | storefront + controller | PUBLIC or ADMIN key |
| `/public/*` | storefront | PUBLIC key, user JWT only where noted |
| `/me/*` | storefront | PUBLIC key + user JWT |
| `/admin/*` | controller | ADMIN key + STAFF/ADMIN/OWNER JWT (per-permission) |
| `/health` | infra | none |

## 8. Environment variable names (shared vocabulary)

| Var | App | Meaning |
|---|---|---|
| `API_BASE_URL` | storefront, controller | e.g. `http://localhost:4000/api/v1` (server side only) |
| `API_KEY_PUBLIC` | storefront | public scope key |
| `API_KEY_ADMIN` | controller | admin scope key |
| `SESSION_COOKIE_NAME` | both | `sf_session` / `ctl_session` |
| `STOREFRONT_URL`, `CONTROLLER_URL` | api | used for CORS defaults and links in emails |
| `REVALIDATE_SECRET` | api, storefront | optional webhook so content changes refresh the storefront cache |

Ports: api `4000`, storefront `3000`, controller `3001`.

## 9. Integration milestones and definition of done

1. **Phase 0 (shared)**: `packages/shared` with all types, enums, zod schemas for every request body in `01-backend.md`, `formatMoney`, constants. Published to the workspace, then frozen.
2. **Phase 1**: backend implements auth, catalog read, admin products/categories/media. Frontends develop against **MSW mocks generated from the shared types** until the real routes exist.
3. **Phase 2**: orders, promo, offers, delivery, stock, reviews, site content.
4. **Phase 3**: stats, security center, logging, polish.
5. **Merge check** (everyone): `pnpm i && pnpm -r typecheck && pnpm -r lint && pnpm -r build`, then the end-to-end smoke test:
   register, browse, filter, open product, pick variant, add to cart, promo, delivery option, place order, see it in profile as `PENDING`, change status in controller, refresh profile and see the new status.

## 10. Cross-cutting rules every agent follows

- No `any`. No unvalidated input. No secrets in the repo, only `.env.example`.
- All lists are server-driven (pagination, search, sort, filter). Never fetch "everything" and filter in the client.
- Everything customer-facing and manager-facing is responsive (mobile first) and works in light and dark theme.
- Every list has loading, empty and error states.
- Accessibility baseline: semantic HTML, focus rings, labels, keyboard operable menus, contrast in both themes.
