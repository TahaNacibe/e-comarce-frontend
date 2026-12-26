"use client";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

/** Horizontal embla rail with arrows. Children must be <li>-like items; each gets a basis class. */
export function ScrollRail({ children, itemClass = "basis-[62%] sm:basis-[38%] md:basis-1/3 lg:basis-1/4", label }: { children: React.ReactNode[]; itemClass?: string; label: string }) {
  const t = useTranslations("common");
  const [ref, api] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps", dragFree: true });
  const [prev, setPrev] = useState(false);
  const [next, setNext] = useState(true);
  const sync = useCallback(() => { if (!api) return; setPrev(api.canScrollPrev()); setNext(api.canScrollNext()); }, [api]);
  useEffect(() => { if (!api) return; sync(); api.on("select", sync).on("reInit", sync).on("scroll", sync); return () => { api.off("select", sync).off("reInit", sync).off("scroll", sync); }; }, [api, sync]);
  const btn = "absolute top-[38%] z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full border bg-background shadow-lg transition hover:bg-tile disabled:pointer-events-none disabled:opacity-0 md:grid";
  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={ref} className="overflow-hidden"><ul className="-ml-4 flex">{children.map((c, i) => <li key={i} className={cn("min-w-0 shrink-0 grow-0 pl-4", itemClass)}>{c}</li>)}</ul></div>
      <button type="button" aria-label={t("previous")} disabled={!prev} onClick={() => api?.scrollPrev()} className={cn(btn, "-left-4")}><ChevronLeft className="size-5" /></button>
      <button type="button" aria-label={t("next")} disabled={!next} onClick={() => api?.scrollNext()} className={cn(btn, "-right-4")}><ChevronRight className="size-5" /></button>
    </div>
  );
}
