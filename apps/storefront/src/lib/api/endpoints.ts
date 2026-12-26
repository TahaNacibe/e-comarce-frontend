import "server-only";
import type { Address, Category, DeliveryOption, Order, Product, ProductCard, Review, SiteSettings, User, PageMeta } from "@repo/shared";
import { apiGet, apiRequest } from "./server";
import type { Facets, HomeSectionData, PriceRange, ReviewsResult } from "@/types/api";
import { withStorefrontIdentity } from "@/config/storefront";

type Q = Record<string, string | number | boolean | undefined | null>;

export const getSite = async () => withStorefrontIdentity(await apiGet<SiteSettings>("/public/site", { revalidate: 300, tags: ["site"] }));
export const getCategories = () => apiGet<Category[]>("/public/categories", { revalidate: 300, tags: ["categories"] });
export const getHome = () => apiGet<HomeSectionData[]>("/public/home", { revalidate: 60, tags: ["home"] });

export const getProducts = (query: Q) =>
  apiRequest<ProductCard[]>("/public/products", { query, revalidate: 60, tags: ["products"] });
export const getFacets = (query: Q) => apiGet<Facets>("/public/products/facets", { query, revalidate: 60, tags: ["products"] });
export const getPriceRange = (query: Q) => apiGet<PriceRange>("/public/products/price-range", { query, revalidate: 60, tags: ["products"] });
export const getProduct = (slug: string) =>
  apiGet<Product>(`/public/products/${encodeURIComponent(slug)}`, { revalidate: 60, tags: [`product:${slug}`] });
export const getRelated = (slug: string) =>
  apiGet<ProductCard[]>(`/public/products/${encodeURIComponent(slug)}/related`, { revalidate: 60, tags: [`product:${slug}`] });
export const getReviews = async (slug: string, query: Q): Promise<ReviewsResult> => {
  const r = await apiRequest<Review[]>(`/public/products/${encodeURIComponent(slug)}/reviews`, { query, revalidate: 60, tags: [`product:${slug}`] });
  const extra = r.meta?.extra as {
    histogram?: Record<"1" | "2" | "3" | "4" | "5", number>;
    ratingAvg?: number;
    ratingCount?: number;
  } | undefined;
  const histogram = {
    "1": extra?.histogram?.["1"] ?? 0,
    "2": extra?.histogram?.["2"] ?? 0,
    "3": extra?.histogram?.["3"] ?? 0,
    "4": extra?.histogram?.["4"] ?? 0,
    "5": extra?.histogram?.["5"] ?? 0,
  };
  return {
    items: r.data,
    summary: { avg: extra?.ratingAvg ?? 0, count: extra?.ratingCount ?? r.meta?.total ?? 0, histogram },
    meta: r.meta,
  };
};
export const getDeliveryOptions = () => apiGet<DeliveryOption[]>("/public/delivery-options", { revalidate: 60, tags: ["site"] });

// --- user scoped, never cached ---
export const getMe = () => apiGet<User>("/me", { auth: true });
export const getAddresses = () => apiGet<Address[]>("/me/addresses", { auth: true });
export const getMyOrders = (query: Q) => apiRequest<Order[]>("/me/orders", { auth: true, query });
export const getMyOrder = (id: string) => apiGet<Order>(`/me/orders/${encodeURIComponent(id)}`, { auth: true });
export const getWishlist = () => apiGet<ProductCard[]>("/me/wishlist", { auth: true });
export const getSessions = () => apiGet<{ id: string; device: string; ip?: string; lastUsedAt: string; current: boolean }[]>("/auth/sessions", { auth: true });
export type { PageMeta };
