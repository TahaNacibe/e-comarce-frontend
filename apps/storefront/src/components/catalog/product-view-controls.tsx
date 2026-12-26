"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { DEFAULT_GRID_COLUMNS, GRID_COLUMN_OPTIONS, PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/filters";
import { useUrlState } from "@/hooks/use-url-state";

export function ProductViewControls() {
  const t = useTranslations("catalog");
  const { params, update } = useUrlState();
  const rawLimit = Number(params.get("limit"));
  const pageSize = PAGE_SIZE_OPTIONS.includes(rawLimit as (typeof PAGE_SIZE_OPTIONS)[number]) ? rawLimit : PAGE_SIZE;
  const rawColumns = Number(params.get("columns"));
  const columns = GRID_COLUMN_OPTIONS.includes(rawColumns as (typeof GRID_COLUMN_OPTIONS)[number]) ? rawColumns : DEFAULT_GRID_COLUMNS;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const expanded = hovered || focused || pinned;

  return (
    <div
      className="relative flex items-center"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="product-view-options"
        onClick={() => setPinned((value) => !value)}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-input bg-background px-3 text-sm text-foreground hover:bg-muted"
      >
        <SlidersHorizontal className="size-4" />
        <span className="whitespace-nowrap">{t("viewSummary", { columns, pageSize })}</span>
      </button>
      {expanded && (
        <div id="product-view-options" className="absolute end-0 top-full z-30 mt-2 flex min-w-max flex-wrap items-center gap-4 rounded-2xl border bg-background p-3 shadow-lg">
          <fieldset>
            <legend className="mb-1.5 text-xs font-medium text-muted-foreground">{t("productsPerRow")}</legend>
            <div role="group" aria-label={t("productsPerRow")} className="flex items-center gap-1">
              {GRID_COLUMN_OPTIONS.map((count) => (
                <button
                  key={count}
                  type="button"
                  aria-pressed={columns === count}
                  onClick={() => update({ columns: count === DEFAULT_GRID_COLUMNS ? undefined : String(count) })}
                  className={`h-8 min-w-9 rounded-full px-3 text-sm ${columns === count ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                >
                  {count}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-1.5 text-xs font-medium text-muted-foreground">{t("productsPerPage")}</legend>
            <div role="group" aria-label={t("productsPerPage")} className="flex items-center gap-1">
              {PAGE_SIZE_OPTIONS.map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={pageSize === size}
                  onClick={() => update({ limit: size === PAGE_SIZE ? undefined : String(size) })}
                  className={`h-8 min-w-9 rounded-full px-3 text-sm ${pageSize === size ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </div>
  );
}
