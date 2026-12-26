import { http, HttpResponse, type HttpHandler } from "msw";
import type { AuthTokens, DeliveryDestination, ErrorCode, Order, PageMeta, Product, Quote, QuoteLine, Review, Variant, CartLineInput, Address } from "@repo/shared";
import { deliveryOptionsForDestination } from "@/lib/delivery-options";
import {
  addresses, categoryTree, deliveryOptions, flatCategories, homeSections, orders, products, reviews, site, toCard, users, wishlists,
} from "./data";

/* ---------- envelope helpers ---------- */
const ok = <T,>(data: T, meta?: PageMeta, status = 200) => HttpResponse.json({ success: true, data, meta }, { status });
const fail = (code: ErrorCode, status: number, message: string, details?: unknown, headers?: Record<string, string>) =>
  HttpResponse.json({ success: false, error: { code, message, details, requestId: crypto.randomUUID() } }, { status, headers });

const paginate = <T,>(items: T[], page: number, limit: number): { slice: T[]; meta: PageMeta } => {
  const total = items.length; const totalPages = Math.max(1, Math.ceil(total / limit));
  return { slice: items.slice((page - 1) * limit, page * limit), meta: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 } };
};
const num = (v: string | null, d: number) => { const n = Number(v); return Number.isFinite(n) && v !== null && v !== "" ? n : d; };

/* ---------- fake auth ---------- */
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
function issue(userId: string): AuthTokens {
  const accessExp = Date.now() + 15 * 60_000; const refreshExp = Date.now() + 30 * 86_400_000;
  return {
    accessToken: `${b64({ alg: "none" })}.${b64({ sub: userId, exp: Math.floor(accessExp / 1000), typ: "access" })}.mock`,
    refreshToken: `${b64({ alg: "none" })}.${b64({ sub: userId, exp: Math.floor(refreshExp / 1000), typ: "refresh" })}.mock`,
    accessExpiresAt: new Date(accessExp).toISOString(), refreshExpiresAt: new Date(refreshExp).toISOString(),
  };
}
function decode(token: string | null | undefined, typ: "access" | "refresh"): { sub: string; expired: boolean } | null {
  if (!token) return null;
  try {
    const p = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString()) as { sub: string; exp: number; typ: string };
    if (p.typ !== typ) return null;
    return { sub: p.sub, expired: p.exp * 1000 < Date.now() };
  } catch { return null; }
}
const bearer = (req: Request) => req.headers.get("authorization")?.replace(/^Bearer /, "");
function authed(req: Request): { userId: string } | Response {
  const t = decode(bearer(req), "access");
  if (!t) return fail("UNAUTHENTICATED", 401, "Sign in to continue");
  if (t.expired) return fail("TOKEN_EXPIRED", 401, "Session expired");
  return { userId: t.sub };
}
const isResp = (x: unknown): x is Response => x instanceof Response;
const publicUser = ({ password: _p, ...u }: (typeof users)[number]) => u;

/* ---------- pricing ---------- */
const eff = (p: Product, v: Variant) => { const list = v.price ?? p.basePrice; return p.discountPercent ? Math.round(list * (1 - p.discountPercent / 100)) : list; };
const PROMOS: Record<string, { type: "PERCENT" | "FIXED" | "FREE_SHIPPING"; value: number; min?: number; max?: number; expired?: boolean }> = {
  SAVE10: { type: "PERCENT", value: 10, min: 5000, max: 5000 }, WELCOME5: { type: "FIXED", value: 500 }, FREESHIP: { type: "FREE_SHIPPING", value: 0 },
  OLDCODE: { type: "PERCENT", value: 50, expired: true },
};
const activeDelivery = () => (process.env.MOCK_NO_DELIVERY === "true" ? [] : deliveryOptions);

function buildQuote(lines: CartLineInput[], promoCode?: string, deliveryOptionId?: string, destination?: DeliveryDestination): { quote?: Quote; promoError?: string } {
  const qLines: QuoteLine[] = [];
  for (const l of lines) {
    const p = products.find((x) => x.id === l.productId); const v = p?.variants?.find((x) => x.id === l.variantId);
    if (!p || !v) continue;
    const unit = eff(p, v); const bad = !v.isActive ? "INACTIVE" : l.quantity > v.stock ? "OUT_OF_STOCK" : v.stock <= 5 ? "LOW_STOCK" : undefined;
    qLines.push({ productId: p.id, variantId: v.id, title: p.title, image: v.image ?? p.mainImage, options: v.options, unitPrice: unit, quantity: l.quantity, lineTotal: unit * l.quantity,
      available: v.stock, ok: bad === undefined || bad === "LOW_STOCK", issue: bad });
  }
  const subtotal = qLines.reduce((n, l) => { const p = products.find((x) => x.id === l.productId)!; const v = p.variants!.find((x) => x.id === l.variantId)!; return n + (v.price ?? p.basePrice) * l.quantity; }, 0);
  const afterOffers = qLines.reduce((n, l) => n + l.lineTotal, 0);
  const offerDiscount = subtotal - afterOffers;
  let promoDiscount = 0; let promo: Quote["promo"]; let freeShip = false; let promoError: string | undefined;
  if (promoCode) {
    const def = PROMOS[promoCode.toUpperCase()];
    if (!def) promoError = "NOT_FOUND";
    else if (def.expired) promoError = "EXPIRED";
    else if (def.min && afterOffers < def.min) promoError = "MIN_ORDER";
    else {
      promo = { code: promoCode.toUpperCase(), type: def.type, value: def.value };
      if (def.type === "PERCENT") promoDiscount = Math.min(Math.floor((afterOffers * def.value) / 100), def.max ?? Infinity);
      if (def.type === "FIXED") promoDiscount = Math.min(def.value, afterOffers);
      if (def.type === "FREE_SHIPPING") freeShip = true;
    }
  }
  const opt = deliveryOptionsForDestination(activeDelivery(), destination).find((d) => d.id === deliveryOptionId);
  const shippingFee = !opt || freeShip || (opt.freeAbove !== undefined && afterOffers - promoDiscount >= opt.freeAbove) ? 0 : opt.price;
  return { quote: { lines: qLines, subtotal, offerDiscount, promoDiscount, shippingFee, total: afterOffers - promoDiscount + shippingFee, promo }, promoError };
}

/* ---------- catalog filtering ---------- */
function descendants(slug: string): string[] {
  const c = flatCategories.find((x) => x.slug === slug); if (!c) return [];
  return [c.id, ...flatCategories.filter((x) => x.parentId === c.id).map((x) => x.id)];
}
function filterProducts(sp: URLSearchParams, skip: { price?: boolean; props?: boolean } = {}): Product[] {
  let list = products.filter((p) => p.status === "ACTIVE");
  const category = sp.get("category"); if (category) { const ids = category.split(",").flatMap(descendants); list = list.filter((p) => ids.includes(p.categoryId)); }
  const brand = sp.get("brand"); if (brand) { const b = brand.toLowerCase().split(","); list = list.filter((p) => p.brand && b.includes(p.brand.toLowerCase())); }
  const q = sp.get("q")?.toLowerCase(); if (q) list = list.filter((p) => `${p.title} ${p.brand} ${p.tags.join(" ")}`.toLowerCase().includes(q));
  if (!skip.price) {
    const min = sp.get("minPrice"); const max = sp.get("maxPrice");
    if (min) list = list.filter((p) => p.priceMax >= Number(min)); if (max) list = list.filter((p) => p.priceMin <= Number(max));
  }
  const mr = sp.get("minRating"); if (mr) list = list.filter((p) => p.ratingAvg >= Number(mr));
  if (sp.get("inStock") === "true") list = list.filter((p) => p.stockTotal > 0);
  if (sp.get("onSale") === "true") list = list.filter((p) => Boolean(p.discountPercent));
  const props = sp.get("props");
  if (props && !skip.props) {
    for (const group of props.split(",")) {
      const [name, vals] = group.split(":"); if (!name || !vals) continue; const wanted = vals.split("|");
      list = list.filter((p) => p.variants?.some((v) => v.stock > 0 && Object.entries(v.options).some(([k, val]) => k.toLowerCase() === name.toLowerCase() && wanted.includes(val.toLowerCase()))));
    }
  }
  return list;
}
function sortProducts(list: Product[], sort: string | null): Product[] {
  const out = [...list];
  switch (sort ?? "newest") {
    case "price_asc":
      return out.sort((a, b) => a.priceMin - b.priceMin);
    case "price_desc":
      return out.sort((a, b) => b.priceMax - a.priceMax);
    case "best_selling":
      return out.sort((a, b) => b.soldCount - a.soldCount);
    case "top_rated":
      return out.sort((a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount);
    case "discount":
      return out.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
    case "title_asc":
      return out.sort((a, b) => a.title.localeCompare(b.title));
    case "newest":
    default:
      return out.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }
}

/* ---------- seed one order for the demo user ---------- */
function seedOrder() {
  const p = products[0]!; const v = p.variants!.find((x) => x.stock > 5)!;
  const unit = eff(p, v);
  const a = addresses.get("u-demo")![0]!;
  const { id: _i, isDefault: _d, ...ship } = a;
  const created = new Date(Date.now() - 6 * 86_400_000).toISOString();
  orders.push({
    id: "o-seed-1", number: "ORD-000100", userId: "u-demo", status: "SHIPPED", paymentMethod: "COD", paymentStatus: "UNPAID",
    items: [{ productId: p.id, variantId: v.id, title: p.title, sku: v.sku, image: p.mainImage, options: v.options, unitPrice: unit, quantity: 2, lineTotal: unit * 2 }],
    subtotal: (v.price ?? p.basePrice) * 2, offerDiscount: ((v.price ?? p.basePrice) - unit) * 2, promoDiscount: 0, shippingFee: 499, total: unit * 2 + 499,
    delivery: { optionId: "d-std", name: "Standard", price: 499 }, shippingAddress: ship,
    statusHistory: [{ status: "PENDING", at: created }, { status: "CONFIRMED", at: new Date(Date.now() - 5 * 86_400_000).toISOString() }, { status: "SHIPPED", at: new Date(Date.now() - 2 * 86_400_000).toISOString() }],
    createdAt: created, updatedAt: created,
  });
}
seedOrder();
let orderSeq = 101;

/* ---------- handlers ---------- */
export const handlers: HttpHandler[] = [
  http.get("*/api/v1/public/site", () => ok(site)),
  http.get("*/api/v1/public/categories", () => ok(categoryTree())),
  http.get("*/api/v1/public/home", () => ok(homeSections())),
  http.get("*/api/v1/public/delivery-options", () => ok(activeDelivery())),

  http.get("*/api/v1/public/products/facets", ({ request }) => {
    const sp = new URL(request.url).searchParams; const list = filterProducts(sp, { props: true, price: true });
    const brands = new Map<string, number>(); const props = new Map<string, { type: "TEXT" | "COLOR"; values: Map<string, { hex?: string; count: number }> }>();
    for (const p of list) {
      if (p.brand) brands.set(p.brand, (brands.get(p.brand) ?? 0) + 1);
      for (const pr of p.properties) {
        const e = props.get(pr.name) ?? { type: pr.type, values: new Map() }; props.set(pr.name, e);
        for (const val of pr.values) { const k = val.value.toLowerCase(); const cur = e.values.get(k) ?? { hex: val.hex, count: 0 }; cur.count++; e.values.set(k, cur); }
      }
    }
    const cats = categoryTree().flatMap((c) => [c, ...(c.children ?? [])]).map((c) => ({ id: c.id, name: c.name, slug: c.slug, count: c.productCount ?? 0 }));
    return ok({
      categories: cats, brands: [...brands].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count),
      properties: [...props].map(([name, e]) => ({ name, type: e.type, values: [...e.values].map(([value, v]) => ({ value, hex: v.hex, count: v.count })) })),
    });
  }),
  http.get("*/api/v1/public/products/price-range", ({ request }) => {
    const list = filterProducts(new URL(request.url).searchParams, { price: true });
    return ok({ min: list.length ? Math.min(...list.map((p) => p.priceMin)) : 0, max: list.length ? Math.max(...list.map((p) => p.priceMax)) : 0 });
  }),
  http.get("*/api/v1/public/products/suggest", ({ request }) => {
    const q = new URL(request.url).searchParams.get("q")?.toLowerCase() ?? "";
    return ok(products.filter((p) => p.title.toLowerCase().includes(q)).slice(0, 6).map((p) => ({ id: p.id, title: p.title, slug: p.slug, image: p.mainImage, price: p.priceMin })));
  }),
  http.get("*/api/v1/public/products", ({ request }) => {
    const sp = new URL(request.url).searchParams;
    const limit = Math.min(100, Math.max(1, num(sp.get("limit"), 20))); const page = Math.max(1, num(sp.get("page"), 1));
    const sorted = sortProducts(filterProducts(sp), sp.get("sort"));
    const { slice, meta } = paginate(sorted, page, limit);
    return ok(slice.map(toCard), meta);
  }),
  http.get("*/api/v1/public/products/:slug/related", ({ params }) => {
    const p = products.find((x) => x.slug === params.slug); if (!p) return fail("NOT_FOUND", 404, "Product not found");
    return ok(products.filter((x) => x.id !== p.id && x.categoryId === p.categoryId).concat(products.filter((x) => x.id !== p.id && x.categoryId !== p.categoryId)).slice(0, 8).map(toCard));
  }),
  http.get("*/api/v1/public/products/:slug/reviews", ({ params, request }) => {
    const p = products.find((x) => x.slug === params.slug); if (!p) return fail("NOT_FOUND", 404, "Product not found");
    const sp = new URL(request.url).searchParams; const all = reviews.filter((r) => r.productId === p.id && r.status === "APPROVED");
    const sort = sp.get("sort") ?? "createdAt:desc";
    all.sort((a, b) => sort === "rating:desc" ? b.rating - a.rating : sort === "rating:asc" ? a.rating - b.rating : +new Date(b.createdAt) - +new Date(a.createdAt));
    const histogram = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 } as Record<"1" | "2" | "3" | "4" | "5", number>;
    all.forEach((r) => { histogram[String(r.rating) as "1"]++; });
    const { slice, meta } = paginate(all, Math.max(1, num(sp.get("page"), 1)), Math.min(50, num(sp.get("limit"), 5)));
    return ok({ items: slice, summary: { avg: p.ratingAvg, count: p.ratingCount, histogram } }, meta);
  }),
  http.post("*/api/v1/public/products/:slug/reviews", async ({ params, request }) => {
    const a = authed(request); if (isResp(a)) return a;
    const p = products.find((x) => x.slug === params.slug); if (!p) return fail("NOT_FOUND", 404, "Product not found");
    const body = (await request.json()) as { rating: 1 | 2 | 3 | 4 | 5; title?: string; body: string };
    const u = users.find((x) => x.id === a.userId)!;
    const r: Review = { id: `r-${Date.now()}`, productId: p.id, userId: u.id, authorName: u.name, rating: body.rating, title: body.title, body: body.body,
      status: site.features.reviewsAutoApprove ? "APPROVED" : "PENDING", verifiedPurchase: orders.some((o) => o.userId === u.id && o.items.some((i) => i.productId === p.id)), createdAt: new Date().toISOString() };
    reviews.push(r); return ok(r, undefined, 201);
  }),
  http.get("*/api/v1/public/products/:slug", ({ params }) => {
    const p = products.find((x) => x.slug === params.slug && x.status === "ACTIVE");
    return p ? ok(p) : fail("NOT_FOUND", 404, "Product not found");
  }),

  http.post("*/api/v1/public/cart/validate", async ({ request }) => {
    const { lines } = (await request.json()) as { lines: CartLineInput[] };
    return ok(buildQuote(lines).quote?.lines ?? []);
  }),
  http.post("*/api/v1/public/checkout/quote", async ({ request }) => {
    const b = (await request.json()) as { lines: CartLineInput[]; promoCode?: string; deliveryOptionId?: string; destination?: DeliveryDestination };
    const { quote, promoError } = buildQuote(b.lines, b.promoCode, b.deliveryOptionId, b.destination);
    if (promoError) return fail("PROMO_INVALID", 422, "Promo code can't be applied", { reason: promoError });
    return ok(quote);
  }),
  http.post("*/api/v1/public/promo/validate", async ({ request }) => {
    const b = (await request.json()) as { code: string; lines: CartLineInput[] };
    const { quote, promoError } = buildQuote(b.lines, b.code);
    if (promoError || !quote?.promo) return fail("PROMO_INVALID", 422, "Promo code can't be applied", { reason: promoError ?? "NOT_FOUND" });
    return ok({ ...quote.promo, discount: quote.promoDiscount });
  }),
  http.post("*/api/v1/public/orders", async ({ request }) => {
    const a = authed(request); if (isResp(a)) return a;
    const b = (await request.json()) as { lines: CartLineInput[]; promoCode?: string; deliveryOptionId?: string; destination?: DeliveryDestination; paymentMethod: "COD"; address: Order["shippingAddress"]; customerNote?: string; saveAddress?: boolean };
    const { quote, promoError } = buildQuote(b.lines, b.promoCode, b.deliveryOptionId, b.destination);
    if (promoError) return fail("PROMO_INVALID", 422, "Promo code can't be applied", { reason: promoError });
    if (b.deliveryOptionId && !deliveryOptionsForDestination(activeDelivery(), b.destination).some((option) => option.id === b.deliveryOptionId)) {
      return fail("VALIDATION_ERROR", 422, "Delivery option is not available for this destination");
    }
    const bad = quote!.lines.filter((l) => !l.ok);
    if (bad.length) return fail("OUT_OF_STOCK", 409, "Some items are no longer available in that quantity", { lines: bad.map((l) => ({ variantId: l.variantId, available: l.available })) });
    for (const l of quote!.lines) { const v = products.find((p) => p.id === l.productId)!.variants!.find((x) => x.id === l.variantId)!; v.stock -= l.quantity; }
    const opt = deliveryOptionsForDestination(activeDelivery(), b.destination).find((d) => d.id === b.deliveryOptionId); const now = new Date().toISOString();
    const order: Order = {
      id: `o-${orderSeq}`, number: `${site.orderNumberPrefix}${String(orderSeq++).padStart(6, "0")}`, userId: a.userId, status: "PENDING", paymentMethod: b.paymentMethod, paymentStatus: "UNPAID",
      items: quote!.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, title: l.title, sku: products.find((p) => p.id === l.productId)!.variants!.find((v) => v.id === l.variantId)!.sku, image: l.image, options: l.options, unitPrice: l.unitPrice, quantity: l.quantity, lineTotal: l.lineTotal })),
      subtotal: quote!.subtotal, offerDiscount: quote!.offerDiscount, promoDiscount: quote!.promoDiscount, shippingFee: quote!.shippingFee, total: quote!.total, promoCode: quote!.promo?.code,
      delivery: opt ? { optionId: opt.id, name: opt.name, price: quote!.shippingFee } : undefined, shippingAddress: b.address, customerNote: b.customerNote,
      statusHistory: [{ status: "PENDING", at: now }], createdAt: now, updatedAt: now,
    };
    orders.unshift(order);
    if (b.saveAddress) { const list = addresses.get(a.userId) ?? []; list.push({ ...b.address, id: `a-${Date.now()}`, isDefault: list.length === 0 }); addresses.set(a.userId, list); }
    return ok(order, undefined, 201);
  }),

  /* auth */
  http.post("*/api/v1/auth/login", async ({ request }) => {
    const b = (await request.json()) as { email: string; password: string };
    const u = users.find((x) => x.email === b.email.toLowerCase());
    if (!u || u.password !== b.password) return fail("UNAUTHENTICATED", 401, "Email or password is incorrect");
    return ok({ user: publicUser(u), tokens: issue(u.id) });
  }),
  http.post("*/api/v1/auth/register", async ({ request }) => {
    const b = (await request.json()) as { name: string; email: string; password: string };
    if (users.some((x) => x.email === b.email.toLowerCase())) return fail("CONFLICT", 409, "An account with this email already exists");
    const u = { id: `u-${Date.now()}`, email: b.email.toLowerCase(), name: b.name, role: "CUSTOMER" as const, status: "ACTIVE" as const, createdAt: new Date().toISOString(), password: b.password };
    users.push(u); return ok({ user: publicUser(u), tokens: issue(u.id) }, undefined, 201);
  }),
  http.post("*/api/v1/auth/refresh", async ({ request }) => {
    const { refreshToken } = (await request.json()) as { refreshToken: string }; const t = decode(refreshToken, "refresh");
    if (!t || t.expired) return fail("UNAUTHENTICATED", 401, "Session expired");
    return ok({ tokens: issue(t.sub) });
  }),
  http.post("*/api/v1/auth/logout", () => ok({ loggedOut: true })),
  http.post("*/api/v1/auth/forgot-password", () => ok({ sent: true })),
  http.post("*/api/v1/auth/reset-password", () => ok({ reset: true })),
  http.get("*/api/v1/auth/sessions", ({ request }) => {
    const a = authed(request); if (isResp(a)) return a;
    return ok([{ id: "s-1", device: "This browser", ip: "127.0.0.1", lastUsedAt: new Date().toISOString(), current: true }, { id: "s-2", device: "Safari on iPhone", ip: "10.0.0.8", lastUsedAt: new Date(Date.now() - 86_400_000).toISOString(), current: false }]);
  }),
  http.delete("*/api/v1/auth/sessions/:id", ({ request }) => { const a = authed(request); return isResp(a) ? a : ok({ revoked: true }); }),

  /* me */
  http.get("*/api/v1/me", ({ request }) => { const a = authed(request); if (isResp(a)) return a; const u = users.find((x) => x.id === a.userId); return u ? ok(publicUser(u)) : fail("UNAUTHENTICATED", 401, "Sign in to continue"); }),
  http.patch("*/api/v1/me", async ({ request }) => {
    const a = authed(request); if (isResp(a)) return a; const u = users.find((x) => x.id === a.userId)!;
    Object.assign(u, (await request.json()) as object); return ok(publicUser(u));
  }),
  http.patch("*/api/v1/me/password", async ({ request }) => {
    const a = authed(request); if (isResp(a)) return a; const u = users.find((x) => x.id === a.userId)!;
    const b = (await request.json()) as { currentPassword: string; newPassword: string };
    if (b.currentPassword !== u.password) return fail("BAD_REQUEST", 400, "Current password is incorrect");
    u.password = b.newPassword; return ok({ changed: true });
  }),
  http.get("*/api/v1/me/addresses", ({ request }) => { const a = authed(request); return isResp(a) ? a : ok(addresses.get(a.userId) ?? []); }),
  http.post("*/api/v1/me/addresses", async ({ request }) => {
    const a = authed(request); if (isResp(a)) return a; const list = addresses.get(a.userId) ?? [];
    const body = (await request.json()) as Omit<Address, "id">; const next: Address = { ...body, id: `a-${Date.now()}`, isDefault: body.isDefault || list.length === 0 };
    if (next.isDefault) list.forEach((x) => (x.isDefault = false)); list.push(next); addresses.set(a.userId, list); return ok(next, undefined, 201);
  }),
  http.put("*/api/v1/me/addresses/:id", async ({ request, params }) => {
    const a = authed(request); if (isResp(a)) return a; const list = addresses.get(a.userId) ?? []; const cur = list.find((x) => x.id === params.id);
    if (!cur) return fail("NOT_FOUND", 404, "Address not found"); const body = (await request.json()) as Partial<Address>;
    if (body.isDefault) list.forEach((x) => (x.isDefault = false)); Object.assign(cur, body); return ok(cur);
  }),
  http.delete("*/api/v1/me/addresses/:id", ({ request, params }) => {
    const a = authed(request); if (isResp(a)) return a; addresses.set(a.userId, (addresses.get(a.userId) ?? []).filter((x) => x.id !== params.id)); return ok({ deleted: true });
  }),
  http.get("*/api/v1/me/orders/:id", ({ request, params }) => {
    const a = authed(request); if (isResp(a)) return a; const o = orders.find((x) => x.id === params.id && x.userId === a.userId);
    return o ? ok(o) : fail("NOT_FOUND", 404, "Order not found");
  }),
  http.post("*/api/v1/me/orders/:id/cancel", ({ request, params }) => {
    const a = authed(request); if (isResp(a)) return a; const o = orders.find((x) => x.id === params.id && x.userId === a.userId);
    if (!o) return fail("NOT_FOUND", 404, "Order not found"); if (o.status !== "PENDING") return fail("CONFLICT", 409, "Only pending orders can be cancelled");
    o.status = "CANCELLED"; o.statusHistory.push({ status: "CANCELLED", at: new Date().toISOString() }); return ok(o);
  }),
  http.get("*/api/v1/me/orders", ({ request }) => {
    const a = authed(request); if (isResp(a)) return a; const sp = new URL(request.url).searchParams;
    let list = orders.filter((o) => o.userId === a.userId); const st = sp.get("status"); if (st) list = list.filter((o) => st.split(",").includes(o.status));
    list.sort((x, y) => +new Date(y.createdAt) - +new Date(x.createdAt));
    const { slice, meta } = paginate(list, Math.max(1, num(sp.get("page"), 1)), Math.min(50, num(sp.get("limit"), 10))); return ok(slice, meta);
  }),
  http.get("*/api/v1/me/wishlist", ({ request }) => {
    const a = authed(request); if (isResp(a)) return a; const ids = wishlists.get(a.userId) ?? new Set<string>();
    return ok(products.filter((p) => ids.has(p.id)).map(toCard));
  }),
  http.put("*/api/v1/me/wishlist/:id", ({ request, params }) => { const a = authed(request); if (isResp(a)) return a; const s = wishlists.get(a.userId) ?? new Set<string>(); s.add(String(params.id)); wishlists.set(a.userId, s); return ok({ saved: true }); }),
  http.delete("*/api/v1/me/wishlist/:id", ({ request, params }) => { const a = authed(request); if (isResp(a)) return a; wishlists.get(a.userId)?.delete(String(params.id)); return ok({ saved: false }); }),
];
