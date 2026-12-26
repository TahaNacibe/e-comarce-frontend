"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Money } from "@/components/common/currency";
import { Img } from "@/components/common/image";
import type { Suggestion } from "@/types/api";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

export function SearchBox() {
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setItems([]); return; }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const json = await res.json();
        setItems(json.success ? json.data : []);
      } catch { /* aborted */ } finally { setLoading(false); }
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDown); return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); const term = q.trim(); if (!term) return;
    setOpen(false); router.push(`/products?q=${encodeURIComponent(term)}`);
  };

  return (
    <div ref={wrap} className="relative">
      {!open ? (
        <Button variant="ghost" size="icon" aria-label={t("search")} onClick={() => setOpen(true)}><Search /></Button>
      ) : (
        <form onSubmit={submit} role="search" className="flex h-10 w-[min(72vw,320px)] items-center gap-2 rounded-full bg-tile pl-4 pr-1">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            placeholder={t("searchProducts")} aria-label={t("searchProducts")} role="combobox" aria-expanded={items.length > 0} aria-controls={listId} autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0" />
          {loading ? <Loader2 className="mr-2 size-4 animate-spin text-muted-foreground" aria-label={t("searching")} /> :
            <Button type="button" variant="ghost" size="icon-sm" aria-label={t("closeSearch")} onClick={() => setOpen(false)}><X /></Button>}
        </form>
      )}
      {open && q.trim().length >= 2 && (
        <div id={listId} className={cn("absolute right-0 top-full z-50 mt-2 w-[min(92vw,380px)] overflow-hidden rounded-2xl border bg-background shadow-2xl")}>
          {items.length === 0 && !loading ? (
            <p className="p-4 text-sm text-muted-foreground">{t("noSearchMatches", { query: q.trim() })}</p>
          ) : (
            <ul>
              {items.map((s) => (
                <li key={s.id}>
                  <Link href={`/products/${s.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 py-2.5 hover:bg-tile">
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-lg"><Img image={s.image} fill sizes="48px" alt="" /></span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{s.title}</span>
                    <Money amount={s.price} className="text-sm text-muted-foreground" />
                  </Link>
                </li>
              ))}
              <li className="border-t"><button type="button" onClick={submit} className="w-full px-4 py-3 text-left text-sm font-medium hover:bg-tile">{t("seeAllSearchResults", { query: q.trim() })}</button></li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
