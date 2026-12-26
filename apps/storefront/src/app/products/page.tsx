import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/api/endpoints";
import { DEFAULT_GRID_COLUMNS, PAGE_SIZE, countActiveFilters, isIndexable, normalizeListing, type ListingQuery } from "@/lib/filters";
import { toQueryString, type SearchParamsInput } from "@/lib/utils";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { EmptyState } from "@/components/common/state";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Pagination } from "@/components/catalog/pagination";
import { FiltersPanel } from "@/components/catalog/filters-panel";
import { SortSelect } from "@/components/catalog/sort-select";
import { ProductViewControls } from "@/components/catalog/product-view-controls";
import { SearchInput } from "@/components/catalog/search-input";
import { ActiveFilters } from "@/components/catalog/active-filters";
import { getTranslations } from "next-intl/server";

type Props = { searchParams: Promise<SearchParamsInput> };

const apiQuery = (q: ListingQuery) => ({ page: q.page, limit: q.limit, q: q.q, sort: q.sort, category: q.category, brand: q.brand, minPrice: q.minPrice, maxPrice: q.maxPrice, minRating: q.minRating, inStock: q.inStock, onSale: q.onSale, props: q.props });
const gridFallbackColumns: Record<number, string> = { 3: "md:grid-cols-3", 4: "md:grid-cols-4", 5: "md:grid-cols-5" };
const hrefFor = (q: ListingQuery) => (page: number) => `/products${toQueryString({ ...apiQuery(q), limit: q.limit === PAGE_SIZE ? undefined : q.limit, columns: q.columns === DEFAULT_GRID_COLUMNS ? undefined : q.columns, sort: q.sort === "newest" ? undefined : q.sort, page: page > 1 ? page : undefined })}`;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const t = await getTranslations("catalog");
  const nav = await getTranslations("nav");
  const q = normalizeListing(await searchParams);
  const cats = q.category ? await getCategories().catch(() => []) : [];
  const flat = cats.flatMap((c) => [c, ...(c.children ?? [])]);
  const name = q.category ? flat.find((c) => c.slug === q.category)?.name : undefined;
  const title = q.q ? t("resultsFor", { query: q.q }) : name ?? nav("allProducts");
  const canonical = `/products${toQueryString({ category: q.category, page: q.page > 1 ? q.page : undefined })}`;
  return { title, alternates: { canonical }, robots: isIndexable(q) ? undefined : { index: false, follow: true } };
}

async function Results({ query }: { query: ListingQuery }) {
  const t = await getTranslations("catalog");
  const { data, meta } = await getProducts(apiQuery(query));
  if (!data.length) {
    return (
      <EmptyState title={query.q ? t("noResultsFor", { query: query.q }) : t("noProductsMatchFilters")} text={t("broaderSearchHint")}
        action={{ label: t("clearFilters"), href: "/products" }} />
    );
  }
  return (
    <>
      <ProductGrid products={data} columns={query.columns} />
      {meta && <Pagination meta={meta} hrefFor={hrefFor(query)} />}
    </>
  );
}

async function Count({ query }: { query: ListingQuery }) {
  const t = await getTranslations("catalog");
  const { meta } = await getProducts(apiQuery({ ...query, limit: 1, page: 1 }));
  const total = meta?.total ?? 0;
  return <p className="text-sm text-muted-foreground" aria-live="polite">{total === 1 ? t("productCount") : t("productsCount", { count: total })}</p>;
}

async function CategoryPills({ active, limit, columns }: { active?: string; limit: number; columns: number }) {
  const t = await getTranslations("nav");
  const cats = (await getCategories()).filter((c) => c.isActive);
  const parent = cats.find((c) => c.slug === active || c.children?.some((ch) => ch.slug === active));
  const items = parent ? [parent, ...(parent.children ?? [])] : cats;
  const pill = (on: boolean) => `inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-medium ${on ? "bg-primary text-primary-foreground" : "bg-tile hover:bg-muted"}`;
  return (
    <nav aria-label={t("categories")} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
      <Link href={`/products${toQueryString({ limit: limit === PAGE_SIZE ? undefined : limit, columns: columns === DEFAULT_GRID_COLUMNS ? undefined : columns })}`} className={pill(!active)}>{t("allProducts")}</Link>
      {items.map((c) => <Link key={c.id} href={`/products${toQueryString({ category: c.slug, limit: limit === PAGE_SIZE ? undefined : limit, columns: columns === DEFAULT_GRID_COLUMNS ? undefined : columns })}`} className={pill(active === c.slug)}>{c.name}</Link>)}
    </nav>
  );
}

export default async function ProductsPage({ searchParams }: Props) {
  const t = await getTranslations("catalog");
  const nav = await getTranslations("nav");
  const query = normalizeListing(await searchParams);
  const active = countActiveFilters(query);
  const key = JSON.stringify(query);
  const title = query.q ? t("resultsFor", { query: query.q }) : nav("allProducts");
  return (
    <div className="container py-8">
      <Breadcrumbs items={[{ label: nav("home"), href: "/" }, { label: nav("allProducts") }]} />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
          <Suspense fallback={<Skeleton className="mt-1 h-5 w-24" />}><Count query={query} /></Suspense></div>
        <SearchInput />
      </div>
      <div className="mt-6"><Suspense fallback={<Skeleton className="h-9 w-full max-w-md rounded-full" />}><CategoryPills active={query.category} limit={query.limit} columns={query.columns} /></Suspense></div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        <Suspense fallback={<div className="hidden space-y-4 lg:block">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div>}><FiltersPanel query={query} activeCount={active} /></Suspense>
        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><span /><div className="ms-auto flex items-center gap-3"><ProductViewControls /><SortSelect /></div></div>
          <ActiveFilters />
          <Suspense key={key} fallback={<div className={`grid grid-cols-2 gap-4 ${gridFallbackColumns[query.columns] ?? gridFallbackColumns[DEFAULT_GRID_COLUMNS]}`}>{Array.from({ length: 8 }, (_, i) => <div key={i} className="space-y-3"><Skeleton className="aspect-[4/5] rounded-2xl" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/3" /></div>)}</div>}>
            <Results query={query} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
