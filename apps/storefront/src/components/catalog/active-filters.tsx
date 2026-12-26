"use client";
import { X } from "lucide-react";
import { useUrlState } from "@/hooks/use-url-state";
import { useMoney } from "@/components/common/currency";
import { FILTER_KEYS, parseCsv, parseProps, serializeProps } from "@/lib/filters";
import { useTranslations } from "next-intl";

export function ActiveFilters() {
  const t = useTranslations("catalog");
  const { params, update } = useUrlState();
  const money = useMoney();
  const chips: { key: string; label: string; remove: () => void }[] = [];
  const q = params.get("q"); if (q) chips.push({ key: "q", label: `“${q}”`, remove: () => update({ q: undefined }) });
  const cat = params.get("category"); if (cat) chips.push({ key: "cat", label: cat.replace(/-/g, " "), remove: () => update({ category: undefined }) });
  const brands = parseCsv(params.get("brand")); brands.forEach((b) => chips.push({ key: `b-${b}`, label: b, remove: () => update({ brand: brands.filter((x) => x !== b).join(",") || undefined }) }));
  const min = params.get("minPrice"); const max = params.get("maxPrice");
  if (min || max) chips.push({ key: "price", label: `${min ? money(Number(min)) : t("any")} – ${max ? money(Number(max)) : t("any")}`, remove: () => update({ minPrice: undefined, maxPrice: undefined }) });
  const rating = params.get("minRating"); if (rating) chips.push({ key: "r", label: t("ratingUp", { rating }), remove: () => update({ minRating: undefined }) });
  if (params.get("inStock")) chips.push({ key: "s", label: t("inStockOnly"), remove: () => update({ inStock: undefined }) });
  if (params.get("onSale")) chips.push({ key: "o", label: t("onSale"), remove: () => update({ onSale: undefined }) });
  const props = parseProps(params.get("props"));
  Object.entries(props).forEach(([name, vals]) => vals.forEach((v) => chips.push({ key: `p-${name}-${v}`, label: `${name}: ${v}`, remove: () => update({ props: serializeProps({ ...props, [name]: vals.filter((x) => x !== v) }) }) })));
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={t("activeFilters")}>
      {chips.map((c) => (
        <button key={c.key} type="button" onClick={c.remove} aria-label={t("removeFilter", { filter: c.label })} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-tile pl-3 pr-2 text-xs font-medium capitalize hover:bg-muted">{c.label}<X className="size-3.5" /></button>
      ))}
      <button type="button" onClick={() => update({ q: undefined, ...Object.fromEntries(FILTER_KEYS.map((k) => [k, undefined])) })} className="text-xs font-medium underline underline-offset-4">{t("clearAll")}</button>
    </div>
  );
}
