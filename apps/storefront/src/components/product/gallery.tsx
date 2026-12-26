"use client";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import type { ImageAsset } from "@repo/shared";
import { Img } from "@/components/common/image";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

/** Main image with pointer zoom, thumbnails, keyboard arrows and a lightbox. A variant image can steer the active slide. */
export function Gallery({ images, jumpTo, title }: { images: ImageAsset[]; jumpTo?: string; title: string }) {
  const t = useTranslations("product");
  const common = useTranslations("common");
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);
  const touch = useRef<number | null>(null);
  const n = images.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);

  useEffect(() => { if (!jumpTo) return; const idx = images.findIndex((im) => im.url === jumpTo); if (idx >= 0) setI(idx); }, [jumpTo, images]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const cur = images[i]; if (!cur) return null;

  return (
    <div className="space-y-3" onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
      <div className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-3xl bg-tile" onPointerMove={onMove} onPointerLeave={() => setZoom(null)}
        onTouchStart={(e) => { touch.current = e.touches[0]?.clientX ?? null; }}
        onTouchEnd={(e) => { const s = touch.current; const x = e.changedTouches[0]?.clientX; if (s !== null && x !== undefined && Math.abs(x - s) > 40) go(x < s ? 1 : -1); touch.current = null; }}
        onClick={() => setOpen(true)} role="button" tabIndex={0} aria-label={t("openImage", { product: title, number: i + 1, total: n })} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(true); } }}>
        <Img image={cur} fill priority sizes="(min-width:1024px) 50vw, 100vw" alt={t("imageAlt", { product: title, number: i + 1 })} className="transition-transform duration-200"
          style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
        <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-background/90 opacity-0 shadow transition group-hover:opacity-100"><ZoomIn className="size-4" /></span>
        {n > 1 && (
          <>
            <button type="button" aria-label={t("previousImage")} onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-3 top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 shadow hover:bg-background md:grid"><ChevronLeft className="size-5" /></button>
            <button type="button" aria-label={t("nextImage")} onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-3 top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 shadow hover:bg-background md:grid"><ChevronRight className="size-5" /></button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 md:hidden" aria-hidden>{images.map((_, k) => <span key={k} className={cn("h-1.5 rounded-full bg-white/70", k === i ? "w-5 bg-white" : "w-1.5")} />)}</div>
          </>
        )}
      </div>
      {n > 1 && (
        <ul className="no-scrollbar flex gap-2 overflow-x-auto" aria-label={t("productImages")}>
          {images.map((im, k) => (
            <li key={im.url + k}>
              <button type="button" onClick={() => setI(k)} aria-label={t("showImage", { number: k + 1 })} aria-current={k === i} className={cn("relative block size-16 overflow-hidden rounded-xl border-2 sm:size-20", k === i ? "border-foreground" : "border-transparent opacity-70 hover:opacity-100")}>
                <Img image={im} fill sizes="80px" alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="sheet-overlay fixed inset-0 z-50 bg-black/90" />
          <Dialog.Content className="fixed inset-0 z-50 flex items-center justify-center p-4 outline-none" onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
            <Dialog.Title className="sr-only">{t("imageAlt", { product: title, number: i + 1 })}</Dialog.Title><Dialog.Description className="sr-only">{t("imagePosition", { number: i + 1, total: n })}</Dialog.Description>
            <div className="relative h-[86dvh] w-full max-w-5xl"><Img image={cur} fill sizes="100vw" alt={t("imageAlt", { product: title, number: i + 1 })} className="bg-transparent object-contain" /></div>
            <Dialog.Close aria-label={common("closeDialog")} className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><X /></Dialog.Close>
            {n > 1 && <>
              <button type="button" aria-label={t("previousImage")} onClick={() => go(-1)} className="absolute left-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><ChevronLeft /></button>
              <button type="button" aria-label={t("nextImage")} onClick={() => go(1)} className="absolute right-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><ChevronRight /></button>
            </>}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
