"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import type { Category } from "@repo/shared";
import { Img } from "@/components/common/image";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

/** Hover / focus / click activated animated panel. Links use the same filter URL as the listing page. */
export function MegaMenu({ categories }: { categories: Category[] }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(categories[0]?.id ?? "");
  const pathname = usePathname();
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reduce = useReducedMotion();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); root.current?.querySelector("button")?.focus(); } };
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey); document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [open]);

  const enter = () => { clearTimeout(timer.current); setOpen(true); };
  const leave = () => { timer.current = setTimeout(() => setOpen(false), 140); };
  const current = categories.find((c) => c.id === active) ?? categories[0];

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const n = categories[(i + (e.key === "ArrowDown" ? 1 : -1) + categories.length) % categories.length];
    if (n) { setActive(n.id); (root.current?.querySelectorAll<HTMLElement>("[data-tab]")[categories.indexOf(n)])?.focus(); }
  };

  if (!categories.length) return null;
  return (
    <div ref={root} onMouseEnter={enter} onMouseLeave={leave} onFocus={enter}
      onBlur={(e) => { if (!root.current?.contains(e.relatedTarget as Node)) leave(); }} className="relative">
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}
        className={cn("flex h-10 items-center gap-1 rounded-full px-4 text-sm font-medium hover:bg-tile", open && "bg-tile")}>
        {t("categories")} <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      <AnimatePresence>
        {open && current && (
          <motion.div id={panelId} role="region" aria-label={t("categories")}
            initial={reduce ? false : { opacity: 0, y: 8, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduce ? undefined : { opacity: 0, y: 6, scale: 0.99 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="absolute left-0 top-full z-50 mt-2 w-[min(860px,92vw)] origin-top-left overflow-hidden rounded-3xl border bg-background shadow-2xl">
            <div className="grid grid-cols-[200px_1fr_220px]">
              <ul className="space-y-1 border-r bg-tile/60 p-3">
                {categories.map((c, i) => (
                  <li key={c.id}>
                    <button data-tab type="button" onMouseEnter={() => setActive(c.id)} onFocus={() => setActive(c.id)} onKeyDown={(e) => onTabKey(e, i)}
                      className={cn("flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium", c.id === current.id ? "bg-background shadow-sm" : "hover:bg-background/60")}>
                      {c.name}<span className="text-xs text-muted-foreground">{c.productCount ?? 0}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="p-6">
                <motion.div key={current.id} initial={reduce ? false : { opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.18 }}>
                  <p className="mb-3 text-sm font-semibold">{current.name}</p>
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                    {(current.children ?? []).map((ch) => (
                      <li key={ch.id}><Link href={`/products?category=${ch.slug}`} className="block rounded-lg px-2 py-2 text-sm text-muted-foreground hover:bg-tile hover:text-foreground">{ch.name}</Link></li>
                    ))}
                  </ul>
                  <Link href={`/products?category=${current.slug}`} className="mt-4 inline-block text-sm font-medium underline underline-offset-4">{t("viewAllCategory", { category: current.name })}</Link>
                </motion.div>
              </div>
              <div className="p-3">{current.image && <div className="relative aspect-[4/5] overflow-hidden rounded-2xl"><Img image={current.image} fill sizes="220px" alt="" /></div>}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
