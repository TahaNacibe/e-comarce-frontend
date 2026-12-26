import { getCategories, getFacets, getPriceRange } from "@/lib/api/endpoints";
import type { ListingQuery } from "@/lib/filters";
import { FiltersForm } from "./filters-form";
import { FiltersSheet } from "./filters-sheet";
import { getTranslations } from "next-intl/server";

/** Server: fetches facets and price range (bounded without the price filter itself), renders desktop sidebar + mobile sheet. */
export async function FiltersPanel({ query, activeCount }: { query: ListingQuery; activeCount: number }) {
  const { q, category, brand, minRating, inStock, onSale, props } = query;
  const t = await getTranslations("catalog");
  const scope = { q, category, brand, minRating, inStock, onSale, props };
  const [facets, range, categories] = await Promise.all([getFacets(scope), getPriceRange(scope), getCategories()]);
  const tree = categories.filter((c) => c.isActive);
  return (
    <>
      <aside aria-label={t("filters")} className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] self-start overflow-y-auto pr-2 lg:block no-scrollbar">
        <FiltersForm facets={facets} range={range} categories={tree} />
      </aside>
      <FiltersSheet activeCount={activeCount}><FiltersForm facets={facets} range={range} categories={tree} /></FiltersSheet>
    </>
  );
}
