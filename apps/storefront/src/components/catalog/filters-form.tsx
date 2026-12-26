"use client";
import { useEffect, useState } from "react";
import type { Category } from "@repo/shared";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/components/common/currency";
import { useUrlState } from "@/hooks/use-url-state";
import { FILTER_KEYS, parseCsv, parseProps, serializeProps, toggleCsv, toggleProp } from "@/lib/filters";
import type { Facets, PriceRange } from "@/types/api";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="space-y-3 border-b py-5 first:pt-0 last:border-0"><legend className="mb-3 text-sm font-semibold">{title}</legend>{children}</fieldset>;
}

/** Every control only writes to the URL. The server page re-renders with the new data. */
export function FiltersForm({ facets, range, categories, onDone }: { facets: Facets; range: PriceRange; categories: Category[]; onDone?: () => void }) {
  const t = useTranslations("catalog");
  const { params, update, pending } = useUrlState();
  const money = useMoney();
  const category = params.get("category") ?? "";
  const brands = parseCsv(params.get("brand"));
  const props = parseProps(params.get("props"));
  const urlMin = Number(params.get("minPrice") ?? range.min); const urlMax = Number(params.get("maxPrice") ?? range.max);
  const [price, setPrice] = useState<[number, number]>([urlMin, urlMax]);
  useEffect(() => setPrice([Math.max(range.min, urlMin), Math.min(range.max, urlMax)]), [urlMin, urlMax, range.min, range.max]);
  const hasFilters = FILTER_KEYS.some((k) => params.get(k));
  const rating = params.get("minRating");
  const step = 100;

  const commitPrice = ([lo = range.min, hi = range.max]: number[]) => update({ minPrice: lo <= range.min ? undefined : String(lo), maxPrice: hi >= range.max ? undefined : String(hi) });

  return (
    <div className={cn("transition-opacity", pending && "opacity-60")} aria-busy={pending}>
      <div className="mb-2 flex items-center justify-between lg:mb-4">
        <h2 className="text-base font-semibold">{t("filters")}</h2>
        {hasFilters && <Button variant="link" size="sm" className="h-auto p-0" onClick={() => { update(Object.fromEntries(FILTER_KEYS.map((k) => [k, undefined]))); onDone?.(); }}>{t("clearAll")}</Button>}
      </div>

      <Group title={t("category")}>
        <ul className="space-y-1">
          <li><button type="button" aria-pressed={!category} onClick={() => update({ category: undefined })} className={cn("w-full rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-tile", !category && "bg-tile font-medium")}>{t("all")}</button></li>
          {categories.map((c) => (
            <li key={c.id}>
              <button type="button" aria-pressed={category === c.slug} onClick={() => update({ category: c.slug })} className={cn("flex w-full justify-between rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-tile", category === c.slug && "bg-tile font-medium")}>{c.name}<span className="text-muted-foreground">{c.productCount ?? 0}</span></button>
              {(category === c.slug || c.children?.some((ch) => ch.slug === category)) && (
                <ul className="ml-3 mt-1 space-y-0.5 border-l pl-2">
                  {c.children?.map((ch) => <li key={ch.id}><button type="button" aria-pressed={category === ch.slug} onClick={() => update({ category: ch.slug })} className={cn("flex w-full justify-between rounded-lg px-2.5 py-1 text-left text-sm text-muted-foreground hover:bg-tile hover:text-foreground", category === ch.slug && "bg-tile font-medium text-foreground")}>{ch.name}<span>{ch.productCount ?? 0}</span></button></li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </Group>

      {range.max > range.min && (
        <Group title={t("price")}>
          <Slider min={range.min} max={range.max} step={step} value={price} minStepsBetweenThumbs={1} onValueChange={(v) => setPrice([v[0] ?? range.min, v[1] ?? range.max])} onValueCommit={commitPrice} />
          <div className="flex items-center justify-between text-sm tabular-nums"><span>{money(price[0])}</span><span>{money(price[1])}</span></div>
        </Group>
      )}

      {facets.brands.length > 0 && (
        <Group title={t("brand")}>
          <ul className="space-y-1.5">
            {facets.brands.map((b) => {
              const v = b.value.toLowerCase(); const id = `brand-${v.replace(/\W/g, "")}`;
              return (
                <li key={b.value} className="flex items-center gap-2.5">
                  <input id={id} type="checkbox" checked={brands.includes(v)} onChange={() => update({ brand: toggleCsv(brands, v).join(",") || undefined })} className="size-4 accent-[hsl(var(--primary))]" />
                  <label htmlFor={id} className="flex-1 cursor-pointer text-sm">{b.value}</label><span className="text-xs text-muted-foreground">{b.count}</span>
                </li>
              );
            })}
          </ul>
        </Group>
      )}

      {facets.properties.map((prop) => {
        const selected = props[prop.name.toLowerCase()] ?? [];
        return (
          <Group key={prop.name} title={prop.name}>
            <div className="flex flex-wrap gap-2">
              {prop.values.map((v) => {
                const on = selected.includes(v.value.toLowerCase());
                const toggle = () => update({ props: serializeProps(toggleProp(props, prop.name, v.value)) });
                return prop.type === "COLOR" ? (
                  <button key={v.value} type="button" onClick={toggle} aria-pressed={on} aria-label={`${v.value} (${v.count})`} title={v.value}
                    className={cn("size-8 rounded-full border-2 border-transparent p-0.5 ring-offset-2", on && "border-foreground")}>
                    <span className="block size-full rounded-full border border-black/10" style={{ backgroundColor: v.hex }} />
                  </button>
                ) : (
                  <button key={v.value} type="button" onClick={toggle} aria-pressed={on}
                    className={cn("h-9 min-w-10 rounded-full border px-3 text-sm capitalize hover:border-foreground", on && "border-foreground bg-primary text-primary-foreground hover:border-foreground")}>{v.value}</button>
                );
              })}
            </div>
          </Group>
        );
      })}

      <Group title={t("rating")}>
        <div className="flex flex-wrap gap-2">
          {[4, 3, 2].map((n) => (
            <button key={n} type="button" aria-pressed={rating === String(n)} onClick={() => update({ minRating: rating === String(n) ? undefined : String(n) })}
              className={cn("inline-flex h-9 items-center gap-1 rounded-full border px-3 text-sm hover:border-foreground", rating === String(n) && "border-foreground bg-primary text-primary-foreground")}>
              {t("ratingUp", { rating: n })}
            </button>
          ))}
        </div>
      </Group>

      <Group title={t("availability")}>
        {([["inStock", t("inStockOnly")], ["onSale", t("onSale")]] as const).map(([key, label]) => (
          <div key={key} className="flex items-center gap-2.5">
            <input id={`f-${key}`} type="checkbox" checked={params.get(key) === "true"} onChange={(e) => update({ [key]: e.target.checked ? "true" : undefined })} className="size-4 accent-[hsl(var(--primary))]" />
            <label htmlFor={`f-${key}`} className="cursor-pointer text-sm">{label}</label>
          </div>
        ))}
      </Group>
    </div>
  );
}
