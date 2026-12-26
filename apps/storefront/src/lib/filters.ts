import type { SearchParamsInput } from "./utils";
import { first } from "./utils";

export const SORT_OPTIONS = [
  { value: "newest", label: "newest" },
  { value: "price_asc", label: "priceLowToHigh" },
  { value: "price_desc", label: "priceHighToLow" },
  { value: "best_selling", label: "bestSelling" },
  { value: "top_rated", label: "topRated" },
  { value: "discount", label: "biggestDiscount" },
  { value: "title_asc", label: "titleAToZ" },
] as const;
export const DEFAULT_SORT = "newest";
export const PAGE_SIZE = 12;
export const PAGE_SIZE_OPTIONS = [12, 24, 36, 48] as const;
export const DEFAULT_GRID_COLUMNS = 4;
export const GRID_COLUMN_OPTIONS = [3, 4, 5] as const;

/** props=color:red|blue,size:l  <->  { color: ["red","blue"], size: ["l"] } (values lowercase per 00 §5) */
export function parseProps(raw: string | undefined | null): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!raw) return out;
  for (const group of raw.split(",")) {
    const [name, vals] = group.split(":");
    if (!name || !vals) continue;
    out[name.toLowerCase()] = vals.split("|").map((v) => v.toLowerCase()).filter(Boolean);
  }
  return out;
}
export function serializeProps(map: Record<string, string[]>): string | undefined {
  const s = Object.entries(map).filter(([, v]) => v.length).map(([k, v]) => `${k.toLowerCase()}:${v.map((x) => x.toLowerCase()).join("|")}`).join(",");
  return s || undefined;
}
export function toggleProp(map: Record<string, string[]>, name: string, value: string): Record<string, string[]> {
  const k = name.toLowerCase(); const v = value.toLowerCase(); const cur = map[k] ?? [];
  return { ...map, [k]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
}
export const parseCsv = (raw: string | undefined | null) => (raw ? raw.split(",").filter(Boolean) : []);
export const toggleCsv = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export const FILTER_KEYS = ["category", "brand", "minPrice", "maxPrice", "minRating", "inStock", "onSale", "props"] as const;

export interface ListingQuery {
  page: number; limit: number; columns: number; q?: string; sort: string;
  category?: string; brand?: string; minPrice?: string; maxPrice?: string; minRating?: string; inStock?: string; onSale?: string; props?: string;
}

/** Normalises raw searchParams into a safe API query. Unknown values fall back to defaults. */
export function normalizeListing(sp: SearchParamsInput): ListingQuery {
  const g = (k: string) => { const v = first(sp[k])?.trim(); return v ? v : undefined; };
  const posInt = (v: string | undefined) => (v && /^\d+$/.test(v) ? v : undefined);
  const sort = SORT_OPTIONS.some((o) => o.value === g("sort")) ? (g("sort") as string) : DEFAULT_SORT;
  const page = Math.max(1, Number(posInt(g("page")) ?? 1));
  const requestedLimit = Number(posInt(g("limit")) ?? PAGE_SIZE);
  const limit = PAGE_SIZE_OPTIONS.includes(requestedLimit as (typeof PAGE_SIZE_OPTIONS)[number]) ? requestedLimit : PAGE_SIZE;
  const requestedColumns = Number(posInt(g("columns")) ?? DEFAULT_GRID_COLUMNS);
  const columns = GRID_COLUMN_OPTIONS.includes(requestedColumns as (typeof GRID_COLUMN_OPTIONS)[number]) ? requestedColumns : DEFAULT_GRID_COLUMNS;
  const rating = g("minRating");
  return {
    page, limit, columns, sort, q: g("q")?.slice(0, 100),
    category: g("category")?.toLowerCase().replace(/[^a-z0-9,-]/g, ""), brand: g("brand")?.slice(0, 200),
    minPrice: posInt(g("minPrice")), maxPrice: posInt(g("maxPrice")),
    minRating: rating && ["1", "2", "3", "4", "5"].includes(rating) ? rating : undefined,
    inStock: g("inStock") === "true" ? "true" : undefined, onSale: g("onSale") === "true" ? "true" : undefined,
    props: g("props")?.slice(0, 300),
  };
}

export const countActiveFilters = (q: ListingQuery) =>
  [q.category, q.brand, q.minPrice, q.maxPrice, q.minRating, q.inStock, q.onSale, q.props].filter(Boolean).length;

/** Only category (+ page/sort) pages are worth indexing. */
export const isIndexable = (q: ListingQuery) => !q.q && !q.brand && !q.minPrice && !q.maxPrice && !q.minRating && !q.inStock && !q.onSale && !q.props;
