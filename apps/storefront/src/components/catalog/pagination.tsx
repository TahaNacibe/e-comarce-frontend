import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PageMeta } from "@repo/shared";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

function pages(page: number, total: number): (number | "…")[] {
  const set = new Set([1, total, page, page - 1, page + 1].filter((n) => n >= 1 && n <= total));
  const sorted = [...set].sort((a, b) => a - b); const out: (number | "…")[] = [];
  sorted.forEach((n, i) => { if (i && n - (sorted[i - 1] as number) > 1) out.push("…"); out.push(n); });
  return out;
}

/** Real links so it works without JS and is crawlable. `hrefFor` builds the URL for a page number. */
export function Pagination({ meta, hrefFor }: { meta: PageMeta; hrefFor: (page: number) => string }) {
  const t = useTranslations("catalog");
  if (meta.totalPages <= 1) return null;
  const base = "inline-grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm";
  return (
    <nav aria-label={t("pagination")} className="mt-12 flex items-center justify-center gap-1.5">
      {meta.hasPrev ? <Link href={hrefFor(meta.page - 1)} rel="prev" aria-label={t("previousPage")} className={cn(base, "hover:bg-tile")}><ChevronLeft className="size-4" /></Link>
        : <span aria-hidden className={cn(base, "opacity-30")}><ChevronLeft className="size-4" /></span>}
      {pages(meta.page, meta.totalPages).map((p, i) => p === "…" ? <span key={`e${i}`} className={cn(base, "text-muted-foreground")}>…</span> : (
        <Link key={p} href={hrefFor(p)} aria-current={p === meta.page ? "page" : undefined} aria-label={t("pageNumber", { number: p })} className={cn(base, p === meta.page ? "bg-primary text-primary-foreground" : "hover:bg-tile")}>{p}</Link>
      ))}
      {meta.hasNext ? <Link href={hrefFor(meta.page + 1)} rel="next" aria-label={t("nextPage")} className={cn(base, "hover:bg-tile")}><ChevronRight className="size-4" /></Link>
        : <span aria-hidden className={cn(base, "opacity-30")}><ChevronRight className="size-4" /></span>}
    </nav>
  );
}
