import type { BlockGridConfig, Category, CategoryTilesConfig, DealBannerConfig, HomeSection, Offer, PageMeta, ProductCard, ProductRailConfig, Review } from "@repo/shared";

/** Home section as returned by GET /public/home: the API resolves the data each section needs. (ASSUMPTION, see README) */
export type HomeSectionData = HomeSection & {
  products?: ProductCard[];            // PRODUCT_RAIL
  categories?: Category[];             // CATEGORY_TILES
  offer?: Pick<Offer, "id" | "name" | "endsAt">; // DEAL_BANNER
  reviews?: Review[];                  // REVIEWS_STRIP
};
export type { BlockGridConfig, CategoryTilesConfig, DealBannerConfig, ProductRailConfig };

export interface Facets {
  categories: { id: string; name: string; slug: string; count: number }[];
  brands: { value: string; count: number }[];
  properties: { name: string; type: "TEXT" | "COLOR"; values: { value: string; hex?: string; count: number }[] }[];
}
export interface PriceRange { min: number; max: number }
export interface ReviewSummary { avg: number; count: number; histogram: Record<"1" | "2" | "3" | "4" | "5", number> }
export interface ReviewsResult { items: Review[]; summary: ReviewSummary; meta?: PageMeta }
export interface Suggestion { id: string; title: string; slug: string; image: ProductCard["mainImage"]; price: number }
