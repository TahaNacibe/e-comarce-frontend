import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ImageAsset, LayoutBlock } from "@repo/shared";
import { Img } from "@/components/common/image";
import { cn } from "@/lib/utils";

type Visual = Pick<LayoutBlock, "image" | "mobileImage" | "fit" | "focal" | "bgColor" | "radius" | "overlay" | "text" | "href">;

const RADIUS = { NONE: "rounded-none", MD: "rounded-lg", XL: "rounded-2xl", "2XL": "rounded-3xl" } as const;
const POS = {
  TL: "items-start justify-start text-left", TC: "items-start justify-center text-center", TR: "items-start justify-end text-right",
  ML: "items-center justify-start text-left", MC: "items-center justify-center text-center", MR: "items-center justify-end text-right",
  BL: "items-end justify-start text-left", BC: "items-end justify-center text-center", BR: "items-end justify-end text-right",
} as const;
const SIZE = { SM: "text-lg md:text-xl", MD: "text-xl md:text-3xl", LG: "text-2xl md:text-4xl", XL: "text-3xl md:text-5xl" } as const;

function Pic({ image, fit, focal, priority, className }: { image: ImageAsset; fit: Visual["fit"]; focal: Visual["focal"]; priority?: boolean; className?: string }) {
  return <Img image={image} fill priority={priority} alt={image.alt ?? ""} sizes="(min-width: 1360px) 900px, 100vw"
    className={cn(fit === "CONTAIN" ? "object-contain" : "object-cover", className)} style={{ objectPosition: `${focal.x}% ${focal.y}%` }} />;
}

/** One visual tile: image (with optional mobile art direction), overlay, text, CTA, whole-tile link. No hooks, safe on server and client. */
export function BlockContent({ block, priority, label }: { block: Visual; priority?: boolean; label?: string }) {
  const t = block.text;
  const dark = t?.color === "DARK";
  return (
    <div className={cn("relative size-full overflow-hidden", RADIUS[block.radius])} style={{ backgroundColor: block.bgColor }}>
      {block.image && (block.mobileImage ? (
        <>
          <Pic image={block.mobileImage} fit={block.fit} focal={block.focal} priority={priority} className="md:hidden" />
          <Pic image={block.image} fit={block.fit} focal={block.focal} priority={priority} className="hidden md:block" />
        </>
      ) : <Pic image={block.image} fit={block.fit} focal={block.focal} priority={priority} />)}
      {block.overlay > 0 && <div aria-hidden className="absolute inset-0 bg-black" style={{ opacity: block.overlay / 100 }} />}
      {t && (t.title || t.subtitle || t.badge || t.ctaLabel) && (
        <div className={cn("pointer-events-none absolute inset-0 flex p-5 md:p-8", POS[t.position])}>
          <div className={cn("max-w-[24ch] space-y-2 md:space-y-3", dark ? "text-neutral-900" : "text-white")}>
            {t.badge && <span className={cn("inline-block rounded-full px-3 py-1 text-xs font-medium", dark ? "bg-white/80" : "bg-black/40 backdrop-blur")}>{t.badge}</span>}
            {t.title && <p className={cn("font-semibold leading-[1.05] tracking-tight", SIZE[t.size])}>{t.title}</p>}
            {t.subtitle && <p className="text-sm opacity-90 md:text-base">{t.subtitle}</p>}
            {t.ctaLabel && t.ctaHref && (
              <Link href={t.ctaHref} className="pointer-events-auto relative z-20 mt-1 inline-flex h-10 items-center rounded-full bg-black px-5 text-sm font-medium text-white hover:bg-black/80">{t.ctaLabel}</Link>
            )}
          </div>
        </div>
      )}
      {block.href && (
        <>
          <Link href={block.href} aria-label={t?.title ?? label ?? "Open"} className="absolute inset-0 z-10" />
          <span aria-hidden className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-background text-foreground shadow"><ArrowUpRight className="size-4" /></span>
        </>
      )}
    </div>
  );
}
