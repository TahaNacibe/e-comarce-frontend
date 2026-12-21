"use client";
import { useUrlState } from "@/hooks/use-url-state";
import { DEFAULT_SORT, SORT_OPTIONS } from "@/lib/filters";

export function SortSelect() {
  const { params, update } = useUrlState();
  const value = params.get("sort") ?? DEFAULT_SORT;
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="hidden text-sm text-muted-foreground sm:block">Sort by</label>
      <select id="sort" value={value} onChange={(e) => update({ sort: e.target.value === DEFAULT_SORT ? undefined : e.target.value })}
        className="h-9 rounded-full border border-input bg-background px-4 text-sm">
        {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
