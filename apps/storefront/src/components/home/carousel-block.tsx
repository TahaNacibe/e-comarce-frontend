"use client";
import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { LayoutBlock } from "@repo/shared";
import { BlockContent } from "./block-content";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

/** Client island. Slide 1 is present in the server HTML; embla enhances it after hydration. */
export function CarouselBlock({ block, priority }: { block: LayoutBlock; priority?: boolean }) {
  const t = useTranslations("home");
  const common = useTranslations("common");
  const slides = block.slides ?? [];
  const autoplay = block.autoplayMs && slides.length > 1 ? [Autoplay({ delay: block.autoplayMs, stopOnInteraction: false, stopOnMouseEnter: true })] : [];
  const [ref, api] = useEmblaCarousel({ loop: slides.length > 1 }, autoplay);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!api) return;
    const on = () => setIndex(api.selectedScrollSnap()); on(); api.on("select", on);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) api.plugins().autoplay?.stop();
    return () => { api.off("select", on); };
  }, [api]);
  const go = useCallback((dir: 1 | -1) => (dir === 1 ? api?.scrollNext() : api?.scrollPrev()), [api]);
  if (!slides.length) return null;
  const arrow = "absolute top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 shadow backdrop-blur hover:bg-background";
  return (
    <div className="relative size-full" role="region" aria-roledescription="carousel" aria-label={t("featuredCollections")}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
      <div ref={ref} className="size-full overflow-hidden rounded-[inherit]">
        <div className="flex size-full">
          {slides.map((s, i) => (
            <div key={i} className="relative size-full min-w-0 shrink-0 grow-0 basis-full" role="group" aria-roledescription="slide" aria-label={common("slidePosition", { number: i + 1, total: slides.length })}>
              <BlockContent block={{ ...s, radius: s.radius ?? block.radius }} priority={priority && i === 0} label={`Slide ${i + 1}`} />
            </div>
          ))}
        </div>
      </div>
      {block.showArrows && slides.length > 1 && (
        <>
          <button type="button" aria-label={common("previousSlide")} onClick={() => go(-1)} className={cn(arrow, "left-4 hidden md:grid")}><ChevronLeft className="size-5" /></button>
          <button type="button" aria-label={common("nextSlide")} onClick={() => go(1)} className={cn(arrow, "right-4 hidden md:grid")}><ChevronRight className="size-5" /></button>
        </>
      )}
      {block.showDots && slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center gap-2" role="tablist" aria-label={common("chooseSlide")}>
          {slides.map((_, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === index} aria-label={common("goToSlide", { number: i + 1 })} onClick={() => api?.scrollTo(i)}
              className={cn("h-2 rounded-full bg-white/70 shadow transition-all", i === index ? "w-6 bg-white" : "w-2")} />
          ))}
        </div>
      )}
    </div>
  );
}
