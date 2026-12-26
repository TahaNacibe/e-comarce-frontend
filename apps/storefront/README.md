# Storefront (apps/storefront)

Next.js 15 (App Router) + Tailwind + Zustand. Built from `docs/02-storefront.md` against `docs/00-shared-contract.md`.

## Run
```bash
pnpm install
cd apps/storefront
cp .env.example .env.local
pnpm dev:mock        # mock API on :4000 + app on :3000 (no backend needed)
pnpm dev             # app only, point API_BASE_URL at the real API
pnpm test            # unit tests (vitest)
pnpm e2e             # Playwright smoke test (needs `npx playwright install` first)
```
Demo login on the mock: `demo@nordlane.example` / `password123`.
Promo codes on the mock: `SAVE10`, `WELCOME5`, `FREESHIP`, `OLDCODE` (expired).

## Storefront identity
Editable identity settings (name, logos, favicon, tagline, brand color, and SEO) come from the controller's `/public/site` settings.
For deploy-specific defaults or identity values that aren't managed by the controller, edit `src/config/storefront.ts`.
Controller values take precedence over configured defaults. `NEXT_PUBLIC_SITE_URL` can override the config's local site URL.

## What is built
P0 foundation (shared package, theme, API client, stores, mocks) · P1 navbar + animated mega menu, home sections, listing with
URL-driven filters, product page, cart drawer + page · P2 promo codes, checkout (COD), order confirmation, auth, account
(profile, orders, addresses, wishlist, security/sessions) · P3 reviews, SEO (metadata, JSON-LD, sitemap, robots), dark mode, error/empty states.

## Conflicts found between the docs, and what I did (please confirm)
1. **Refresh cookie vs middleware.** Refresh cookie is `Path=/api/auth`, so page requests (and middleware) never see it. Protected pages
   redirect through `GET /api/auth/refresh?next=…`, which refreshes and bounces back (or to `/login`).
2. **`x-forwarded-for` vs ISR.** Reading `headers()` makes a route dynamic. Only uncached/user calls and BFF routes forward the IP; cached public reads don't.
3. **Session in the root layout vs ISR.** Reading cookies in the layout would make every page dynamic. The session loads client-side via `GET /api/auth/session` (`SessionBootstrap`).
4. **Hover image on cards.** `ProductCard` in the contract has one image. Card supports an optional `hoverImage`; backend would need to send it.
5. **Home sections need resolved data.** Contract `HomeSection.config` only holds settings. I assumed `/public/home` returns `products`, `categories`, `offer`, `reviews` alongside each section (`types/api.ts → HomeSectionData`).
6. **Response shapes I had to assume** (not in 00): `/public/products/facets`, `/price-range`, `/suggest`, reviews `{items, summary}`, `/auth/sessions`, `/me/orders/:id/cancel`, `/auth/forgot-password`, `/auth/reset-password`.
7. **Quote semantics.** `subtotal` = list prices before offers; `total = subtotal − offerDiscount − promoDiscount + shippingFee`.
8. **Guest checkout.** The order endpoint can run without auth, but the confirmation page uses `/me/orders/:id`, so the guest flow is incomplete. Default config (`guestCheckout: false`) requires sign-in.
9. **Newsletter / contact form** have no endpoint in the contract, so they are UI only.

## Known gaps (not done or not verified)
- **Product page is not full-page ISR.** Data fetches are cached (60s, tag-revalidated) but the route renders dynamically in `next start`. I did not find the cause; home page ISR does work.
- Playwright test is written but **not run** (no browsers in my sandbox). No visual QA / screenshots, dark-mode eyeballing, Lighthouse or manual screen-reader pass was done.
- Images in the mock are SVG data URIs; the Cloudinary loader is untested against real URLs.
- `POST /api/revalidate` exists (secret header) but nothing calls it yet.
