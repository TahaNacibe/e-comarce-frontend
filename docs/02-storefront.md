# 02 — Storefront (`apps/storefront`)

Owner: **storefront agent**. Read `00-shared-contract.md` first (types, envelope, list contract, key safety). Route details and behaviors of the API are in `01-backend.md` section 11. Until the API exists, develop against **MSW mocks** typed with `@repo/shared`.

Stack: **Next.js (App Router) + TypeScript, React Server Components first, Tailwind, shadcn/ui, Zustand, next-themes, motion (framer-motion), embla (shadcn carousel), react-hook-form + zod, nuqs (typed URL state), lucide-react**.

---

## 1. Principles

1. **Server Components by default.** A file gets `"use client"` only if it needs state, effects, browser APIs or event handlers. Keep client islands small and leaf-level (a button, a drawer, a slider), never a whole page.
2. **URL is the source of truth for listing state.** Filters, search, sort, page live in `searchParams`; the page is a server component that fetches with those params. Client filter widgets only update the URL (`nuqs` or `router.replace`), they do not hold the data.
3. **API key stays on the server** (`00` section 3). All API calls go through `lib/api/server.ts` (`import "server-only"`). Client side mutations go through route handlers or server actions.
4. **Everything is configurable by the manager** through `/public/site` and `/public/home`: logo, socials, map, footer, trust badges, home layout. No hard-coded store content.
5. Responsive (mobile first) and light/dark on every component. Skeletons for streaming (`loading.tsx`, `<Suspense>`).

## 2. Folder structure

```
apps/storefront/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx                    # fonts, ThemeProvider, Navbar, Footer, Toaster, store hydration
│  │  ├─ page.tsx                      # landing
│  │  ├─ products/page.tsx             # listing
│  │  ├─ products/[slug]/page.tsx      # details
│  │  ├─ categories/[slug]/page.tsx    # redirects to /products?category=slug (keeps nice URLs for SEO)
│  │  ├─ cart/page.tsx                 # full page cart (drawer is the quick version)
│  │  ├─ checkout/page.tsx
│  │  ├─ checkout/success/[number]/page.tsx
│  │  ├─ (auth)/login, register, forgot-password, reset-password
│  │  ├─ account/layout.tsx            # protected, sidebar tabs
│  │  ├─ account/page.tsx              # profile
│  │  ├─ account/orders/page.tsx, orders/[id]/page.tsx
│  │  ├─ account/addresses/page.tsx, wishlist/page.tsx
│  │  ├─ about/page.tsx, contact/page.tsx
│  │  ├─ api/                          # BFF route handlers (section 5)
│  │  ├─ not-found.tsx, error.tsx, loading.tsx, sitemap.ts, robots.ts
│  ├─ components/
│  │  ├─ ui/                           # shadcn
│  │  ├─ layout/ (navbar, mega-menu, mobile-menu, cart-drawer, user-menu, footer, announcement-bar, theme-toggle)
│  │  ├─ home/ (section-renderer, block-grid, block, carousel-block, product-rail, category-tiles, deal-banner, trust-badges)
│  │  ├─ catalog/ (product-card, product-grid, filters-sidebar, filters-sheet, price-slider, sort-select, search-box, pagination, active-filters, quick-view?)
│  │  ├─ product/ (gallery, variant-picker, quantity-input, add-to-cart, price-block, tabs, reviews/*)
│  │  ├─ checkout/ (address-form, delivery-options, promo-box, order-summary, payment-methods)
│  │  ├─ account/ (order-card, status-badge, status-timeline, address-card)
│  │  └─ common/ (star-rating, empty-state, error-state, money, breadcrumbs, image-with-fallback)
│  ├─ stores/ (cart.ts, ui.ts, wishlist.ts, session.ts)
│  ├─ lib/ api/ (server.ts, endpoints.ts, errors.ts), auth/ (cookies.ts, session.ts), cloudinary.ts, seo.ts, utils.ts
│  ├─ hooks/
│  ├─ mocks/ (msw handlers from shared types)
│  └─ styles/globals.css               # CSS variables for light + dark tokens
```

## 3. Data layer

- `lib/api/server.ts`: `apiFetch<T>(path, { query, auth, revalidate, tags })` adds `x-api-key`, `x-request-id`, forwards the client IP (`x-forwarded-for` from `headers()`), attaches `Authorization` from the session cookie when `auth: true`, unwraps the envelope and throws a typed `ApiError` (code from `00` section 4).
- Typed endpoint functions in `lib/api/endpoints.ts`, e.g. `getHome()`, `getProducts(query)`, `getProduct(slug)`.
- **Caching** (Next fetch cache): site settings and categories `revalidate: 300, tags:['site']/['categories']`; home `60, ['home']`; product list `60, ['products']`; product detail `60, ['product:<slug>']`; user data and cart validation `no-store`. `POST /api/revalidate` (secret `REVALIDATE_SECRET`) calls `revalidateTag` so the backend hook (`01` 10.6) can refresh instantly.
- Server-side auto-refresh: on `TOKEN_EXPIRED`, `lib/auth/session.ts` calls `/auth/refresh`, rewrites cookies (only possible in route handlers/server actions/middleware). Use `middleware.ts` to refresh a near-expiry access token before rendering protected routes.
- Errors: `NOT_FOUND` -> `notFound()`; `UNAUTHENTICATED` on protected routes -> redirect `/login?next=...`; others -> `error.tsx`. `RATE_LIMITED` / `TIMED_OUT` show a friendly "too many requests, retry in N s" state.

## 4. State (Zustand)

| Store | Content | Persist | Notes |
|---|---|---|---|
| `useCart` | `lines: {productId, variantId, quantity, snapshot: {title, image, options, unitPrice, slug, maxQty}}[]`, actions `add, setQty, remove, clear`, selectors `count, subtotal`, `promoCode?`, `deliveryOptionId?` | `localStorage` (versioned key `cart:v1`) | Snapshot is for instant UI only. Truth = `POST /public/cart/validate` on drawer open, cart page and checkout. Hydration-safe: render counts only after mount (`useHasHydrated`) |
| `useUI` | `cartOpen, mobileMenuOpen, activeMegaMenu, filtersSheetOpen` | no | |
| `useWishlist` | set of product ids | memory, hydrated from server for logged-in users; guests are prompted to log in on heart click | optimistic toggle with rollback |
| `useSession` | minimal `{ user | null }` | no | hydrated from the server layout via a tiny `<SessionHydrator user={...}/>` client component |

Server data never goes into Zustand (it comes from RSC props).

## 5. BFF route handlers (browser -> Next -> API)

| Next route | Forwards to | Notes |
|---|---|---|
| `POST /api/auth/login`, `/register`, `/logout`, `/refresh` | `/auth/*` | sets/clears httpOnly cookies `sf_session` (access + refresh, `Secure`, `SameSite=Lax`, refresh cookie path-scoped to `/api/auth`) |
| `POST /api/cart/validate` | `/public/cart/validate` | used by the cart drawer (client) |
| `POST /api/checkout/quote`, `/api/promo/validate` | `/public/checkout/quote`, `/public/promo/validate` | |
| `POST /api/orders` | `/public/orders` | |
| `POST /api/reviews/[slug]` | `/public/products/:slug/reviews` | |
| `PUT/DELETE /api/wishlist/[productId]` | `/me/wishlist/:id` | |
| `GET /api/search/suggest` | `/public/products/suggest` | debounced from the navbar search |
| `POST /api/revalidate` | none | cache webhook |

Server actions are acceptable for forms (profile, addresses, review submit) as long as they call the same `lib/api` functions.

## 6. Theming and design language

- Tailwind with CSS variable tokens (shadcn convention) for both themes; `next-themes` with `system` default, no flash on load.
- Visual direction (inspired by the two references, not copied): neutral background, generous radius (`rounded-2xl` cards), soft gray image tiles, black pill buttons, small pill chips for categories, bento grid hero, big confident headline type, minimal borders, subtle motion. The controller's storefront main-color setting is applied to the `--primary` token; sale red remains separate for discounts.
- Fonts via `next/font` (one sans family, optional display weight for hero headings).
- Images: `next/image` with a Cloudinary loader (`f_auto,q_auto,w_<w>`), always with width/height or `fill` + sizes, blur placeholder color from the tile background.

## 7. Global layout components

### 7.1 Navbar (`components/layout/navbar.tsx`, server shell + client islands)
- Left: logo (light/dark variants from settings). Center: primary links. Right: search, theme toggle, wishlist, cart button with count badge, user avatar.
- **Categories dropdown (mega menu)**: server component fetches the category tree; a client island renders hover/focus/click-activated **animated panels** (motion: fade + slight translate + height spring, `AnimatePresence`). Panel layout: top level categories as tabs on the left, children as columns, optional category image, "View all" link. Links go to `/products?category=<slug>` (exactly the same filter the listing page uses). Keyboard accessible (arrow keys, Esc closes, focus trap not needed). On mobile it becomes a full height `Sheet` with accordion levels.
- Search box: expands on click, debounced suggestions from `/api/search/suggest` (6 items with thumbnail), Enter goes to `/products?q=`.
- **Avatar (pfp)**: circle showing the **initials** of the user's name (first letters of first two words, deterministic background color from the name hash, works in both themes). Click opens a dropdown: name + email, Profile, My orders, Wishlist, Theme, Logout. Guests see a "Sign in" button instead.
- **Cart**: the cart button opens `CartDrawer` (shadcn `Sheet`): lines with image/title/options/qty stepper/remove, live validation badges (out of stock, price changed), subtotal, "Checkout" and "View cart". Opening the drawer triggers `cart/validate`.
- Announcement bar (optional) above navbar from settings. Sticky navbar with blur background and hide-on-scroll-down/show-on-scroll-up.

### 7.2 Footer
Built from `/public/site`: about text, link columns, contact info, socials icons, newsletter (UI only unless backend adds it), trust badges row above it (`Free Shipping`, `Flexible Payment`, `24/7 Support` style, content from `trustBadges`).

## 8. Pages

For each page: route, rendering, data (API), content and behaviour.

### 8.1 Landing `/`
- Server component, ISR 60 s. Data: `GET /public/home` (+ `GET /public/site` in layout).
- `SectionRenderer` maps `HomeSection.type` to components, in the order set by the manager; disabled sections are not returned.
- **Hero = `BLOCK_GRID` (the "reference + carousel" mix)**: renders `BlockGridConfig`:
  - Desktop: CSS grid `grid-template-columns: repeat(12, 1fr)`, `grid-auto-rows: <rowHeight>px`, `gap`. Each block is placed with `grid-column: col / span colSpan; grid-row: row / span rowSpan` from `layout.desktop`. Mobile uses `layout.mobile` on a 4-column grid (switch with a CSS media query using CSS variables per block, **no JS needed**, so it stays a server component).
  - Block kinds: `IMAGE` (image with `object-fit`, `object-position` from `focal`, optional overlay, text overlay at 9 positions, CTA button, whole-tile link with the small arrow icon from the reference) and `CAROUSEL` (client island using embla, autoplay with pause on hover, dots/arrows, each slide is an image block). The big left banner in the reference is typically a carousel block; the smaller tiles are image blocks.
  - Art direction: `mobileImage` swaps the image under the breakpoint (`<picture>` or two `next/image` with `hidden`/`md:hidden`).
  - Fallback when no blocks: nothing renders (no empty hero).
- **Category tiles**: rounded gray tiles with image and label chip (as "Browse categories" in the reference); optional men/women toggle is just a category filter chip (client island, URL param on the section is not needed).
- **Product rails** (`PRODUCT_RAIL`): sources `NEW_ARRIVALS`, `BEST_SELLERS`, `ON_SALE`, `FEATURED`, `TOP_RATED`, `CATEGORY`; layout grid or carousel; "View all" links to the matching listing URL (e.g. `/products?sort=best_selling`).
- **Deal banner**: dark full-width banner (like "Last chance, up to 50% off" in the reference) with image, text, CTA and optional countdown (client island, ends at the offer's `endsAt`).
- Trust badges, reviews strip (latest 5-star approved reviews, optional), newsletter, rich text.
- SEO: metadata from settings, JSON-LD `Organization` + `WebSite` with search action.

### 8.2 Products `/products`
- Server component reading `searchParams` (validated with the shared zod `listQuery`), data: `GET /public/products`, `GET /public/products/facets`, `GET /public/products/price-range`. Streamed with Suspense (grid has its own skeleton).
- **Layout**: desktop = sticky left filters sidebar + grid; mobile = "Filters" button opening a bottom `Sheet` with the same filters; sort select and result count on top; active filter chips with "clear all".
- **Filters** (all update the URL, `page` resets to 1):
  - Category (tree, selecting a parent includes children) and quick pills for top categories like the reference (`All, Shorts, Jackets...`).
  - **Price slider** (shadcn Slider, range) bounded by `price-range`, shows formatted min/max, commits on release (debounced) to avoid request spam.
  - Brand (multi checkbox with counts), property filters (Size chips, Color swatches, built from `facets.properties`), minimum rating (stars), "In stock only", "On sale".
- **Quick sorts** (segmented control / select): `Newest`, `Best selling` (most sold), `Top rated`, `Price low to high`, `Price high to low`, `Biggest discount`.
- **Search**: input in the page header and navbar share `q`; shows "Results for ..." and empty state with suggestions.
- Grid: 2 columns mobile, with a URL-persisted 3/4/5-column choice from tablet through wide screens. Pagination: numbered pagination component driven by `meta` (links are real `<Link>` with params for SEO and no JS), optional "Load more" is not used.
- `ProductCard`: gray rounded image tile (hover swaps to second image if available), heart (wishlist) top-right, badges (`-20%`, `New`, `Sold out`), title, price (effective, with compare price crossed), rating stars with count, color swatches (max 4 + "+n"). Whole card is a link.
- Metadata: dynamic title by category/search, canonical URL without non-essential params, `noindex` on search and deep filter combos.

### 8.3 Product details `/products/[slug]`
- Server component, data: `GET /public/products/:slug`, `GET .../related`, `GET .../reviews` (first page, streamed under Suspense). `notFound()` on 404.
- **Gallery** (client island): main image large + up to 5 additional thumbnails (vertical strip on desktop like the reference, horizontal on mobile). Click/hover thumb swaps main, keyboard arrows, swipe on mobile, click opens lightbox zoom. Selecting a variant that has its own `image` jumps to it.
- **Info column**: category breadcrumb, title, rating stars + count (anchor-scrolls to reviews tab), price (effective price of the selected variant; range `priceMin - priceMax` until a full combination is selected), crossed `compareAtPrice`/base price and `-x%` badge, short description, **variant picker**, quantity stepper, buttons `Buy it now` (adds then goes to checkout) and `Add to cart`, wishlist heart, SKU of the selected variant, tags, share links.
- **Variant picker (manager-defined properties)** — core logic in `lib/variants.ts` (pure, unit tested):
  - Input: `product.properties` and `product.variants`.
  - Each property renders as chips (`TEXT`) or swatches (`COLOR`, using `hex`). Selection state lives in the URL hash/`useState` in the client island.
  - A value is **disabled** when no *active, in-stock* variant exists with it combined with the other currently selected values (out-of-stock values are shown struck through, not hidden).
  - When all properties are selected, the exact variant is resolved: show its price, SKU, stock (`In stock`, `Only 3 left` when `<= 5`, `Out of stock`) and clamp the quantity to its stock (the API caps reported stock at 20, treat 20 as "20+").
  - Products without properties skip the picker and use the single default variant.
  - Add to cart is disabled until a full valid combination is selected, with an inline hint ("Select a size").
- **Tabs**: `Details` (rich description + specification list from properties), `Reviews`, `Discussion` is replaced by `Shipping & returns` (content from settings/rich text). Tabs are URL hash driven, content server rendered.
- **Reviews tab**: rating summary card (average big number, `x out of y`, histogram bars per star, total count), sort select (`Newest, Highest, Lowest`), paginated review list (avatar initials, name, relative date, stars, text, verified badge), review form for signed-in users.
- **Star rating input** (`StarRating`, client): 5 stars, hover previews fill up to the hovered star, **click sets the value and fills all stars up to the clicked one**, keyboard accessible (radio group semantics), read-only mode for lists (supports halves for averages). Form with react-hook-form + shared zod, submit to `/api/reviews/[slug]`, success message says it is awaiting approval if auto-approve is off. Guests see "Sign in to review". If purchase is required and the user has not bought the product, show the API's message.
- **Related products** rail at the bottom (carousel with arrows like the reference), then the trust badges row.
- SEO: `generateMetadata`, JSON-LD `Product` with `offers` and `aggregateRating`, OG image = main image.

### 8.4 Cart `/cart` and drawer
- Same `useCart` store. Page shows editable lines, order summary, promo input (calls promo validate for feedback), delivery hint, "Proceed to checkout". Always re-validates through `/api/cart/validate` on mount; lines with problems are flagged and block checkout until fixed or removed. Empty state with CTA.

### 8.5 Checkout `/checkout`
- Requires login (redirect to login with `next`), unless settings `features.guestCheckout` is true (then an email field is added; coordinate with backend if enabled).
- Single page, two columns (summary sticky on desktop):
  1. **Shipping address**: pick a saved address (radio cards) or add a new one inline (react-hook-form + shared zod), "save for next time" checkbox.
  2. **Delivery options**: loaded from `GET /public/delivery-options` on the server. **If the array is empty this whole block is not rendered**, and no delivery is sent in the order (fee 0). Otherwise radio cards showing name, description, estimated days, price (or "Free" when `freeAbove` is reached). One must be selected.
  3. **Payment method**: radio list from `PaymentMethod` (only COD at first), built to extend.
  4. **Promo code bar**: input + Apply button; on success shows a green chip with the code and discount and a remove button; on failure shows the reason mapped from `PROMO_INVALID.details.reason` to friendly text.
  5. **Note** (optional).
  6. **Order summary**: lines, subtotal, offer discount, promo discount, shipping, total. Recomputed by calling `/api/checkout/quote` whenever promo or delivery changes (debounced, loading shimmer on the totals only).
- Submit: `POST /api/orders` with lines, promo, delivery, address, payment. Handles `OUT_OF_STOCK` (shows which lines changed, offers to adjust), disables the button while pending, prevents double submit with an idempotency flag in the client and button state. On success: clear cart, go to `/checkout/success/[number]`.
- Success page: order number, summary, "View my orders" link.

### 8.6 Auth `(auth)`
- Login, register, forgot, reset pages: centered card, shared zod schemas, password visibility toggle, inline field errors, generic server errors, redirect to `next` param. Rate limit messages displayed nicely. Logged-in users hitting these pages are redirected to `/account`.
- Session: cookies from the BFF (section 5), refresh handled in middleware and `lib/auth/session.ts`. "Stay signed in" is the default (sliding 30 days from the API).

### 8.7 Account `/account/*` (protected by middleware + server check)
- `/account` profile: name, phone, avatar upload is optional (initials by default), change password form, sessions list ("signed in devices", revoke) using `/auth/sessions`.
- `/account/orders`: server paginated list (`GET /me/orders`, status filter chips, `sort=createdAt:desc`), order cards with number, date, total, item thumbnails, **status badge** (color per status).
- `/account/orders/[id]`: items, totals breakdown, address, delivery, payment, **status timeline** built from `statusHistory` (done steps highlighted, cancelled/returned styled differently), "Cancel order" button only when `PENDING`, "Reorder" button (adds lines to cart). **Status is as fresh as the last page load/refresh; there is no live polling by design.** A small "Refresh" button calls `router.refresh()`.
- `/account/addresses`: CRUD with default flag.
- `/account/wishlist`: `ProductCard` grid from `/me/wishlist` with remove.

### 8.8 Static-ish pages
- `/about`: text from settings (`footer.about`) + rich text.
- `/contact`: contact info, socials, **map** from `settings.map` (embed via iframe using `embedUrl` or a lat/lng OpenStreetMap embed; lazy loaded, no API key requirement), simple contact form is optional (no backend route in v1, show email/phone/socials instead; flag it in the README).
- 404 and error pages designed, with links back to products.

## 9. Extra features worth including ("anything you see fit")
- Wishlist with hearts (in the reference), recently viewed products (localStorage, rail on product page), quick search suggestions, "Notify me" is out of scope, sale countdown on deal banners, free-shipping progress bar in the cart drawer (uses the lowest `freeAbove` among delivery options), breadcrumbs, back-to-top button, toasts (sonner) for cart/wishlist actions, skeleton loaders everywhere, `sitemap.xml` generated from products and categories (list endpoints with big `limit` loops are acceptable only here, server side, cached 1 h).

## 10. Performance, accessibility, SEO checklist
- LCP image of the hero is `priority`; below-the-fold images lazy; carousels only mount embla on the client after hydration with the first slide rendered on the server.
- No client component imports server-only code. Bundle check: product listing page ships almost no JS besides filters and cart.
- Headings in order, focus-visible rings, ARIA for menus, carousels, star radio group, drawers; reduced motion respected (`prefers-reduced-motion` disables menu/carousel animation).
- Lighthouse targets: Performance > 90, Accessibility > 95 on `/`, `/products`, `/products/[slug]` (mobile).

## 11. API usage summary

| Page / component | API |
|---|---|
| Layout (navbar, footer, theme data) | `GET /public/site`, `GET /public/categories` |
| Landing | `GET /public/home` |
| Listing | `GET /public/products`, `/facets`, `/price-range` |
| Navbar search | `GET /public/products/suggest` |
| Product page | `GET /public/products/:slug`, `/related`, `/reviews`; `POST /reviews` |
| Cart | `POST /public/cart/validate` |
| Checkout | `GET /public/delivery-options`, `GET /me/addresses`, `POST /public/checkout/quote`, `POST /public/promo/validate`, `POST /public/orders` |
| Auth | `/auth/register, login, refresh, logout, forgot-password, reset-password, sessions` |
| Account | `GET/PATCH /me`, `PATCH /me/password`, `/me/addresses`, `/me/orders`, `/me/orders/:id`, `POST /me/orders/:id/cancel`, `/me/wishlist` |

## 12. Testing
- Vitest for `lib/variants.ts`, money helpers, cart store (add/merge same variant, quantity clamp, persistence versioning).
- Playwright: browse -> filter -> product -> select variant -> cart -> promo -> delivery -> order -> see order in account; mobile viewport run; dark mode screenshot of the three main pages.

## 13. Phases and definition of done
1. **P0** project setup, tokens, theme, layout shell, API client, MSW mocks, session cookies/middleware.
2. **P1** navbar + mega menu, listing with all filters, product page with gallery and variant picker, cart store and drawer.
3. **P2** landing with block grid/carousel and rails, auth pages, checkout, orders and account pages, reviews and star rating, wishlist.
4. **P3** contact/about, SEO, performance and accessibility pass, e2e tests.

Done when: every page above works against the real API in both themes and on mobile, no API key appears in browser network traffic or bundles (verify), checkout hides delivery options when the API returns none, and the Playwright flow passes.
