import "server-only";
import type { Address, Category, DeliveryOption, Order, Product, ProductCard, SiteSettings, User, PageMeta } from "@repo/shared";
import { apiGet, apiRequest } from "./server";
import type { Facets, HomeSectionData, PriceRange, ReviewsResult } from "@/types/api";

type Q = Record<string, string | number | boolean | undefined | null>;

export const getSite = () => apiGet<SiteSettings>("/public/site", { revalidate: 300, tags: ["site"] });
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
  const r = await apiRequest<Omit<ReviewsResult, "meta">>(`/public/products/${encodeURIComponent(slug)}/reviews`, { query, revalidate: 60, tags: [`product:${slug}`] });
  return { ...r.data, meta: r.meta };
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
