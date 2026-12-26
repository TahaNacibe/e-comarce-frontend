"use client";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useUrlState } from "@/hooks/use-url-state";
import { useTranslations } from "next-intl";

/** Shares the `q` param with the navbar search. */
export function SearchInput() {
  const t = useTranslations("common");
  const { params, update } = useUrlState();
  const [v, setV] = useState(params.get("q") ?? "");
  useEffect(() => setV(params.get("q") ?? ""), [params]);
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); update({ q: v.trim() || undefined }); }} className="relative w-full max-w-sm">
      <label htmlFor="list-q" className="sr-only">{t("searchProducts")}</label>
      <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input id="list-q" value={v} onChange={(e) => setV(e.target.value)} placeholder={t("searchProducts")} maxLength={100} className="h-10 w-full rounded-full bg-tile pl-10 pr-4 text-sm placeholder:text-muted-foreground" />
    </form>
  );
}
