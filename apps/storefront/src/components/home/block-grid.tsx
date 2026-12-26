import type { BlockGridConfig, LayoutBlock, Placement } from "@repo/shared";
import { BlockContent } from "./block-content";
import { CarouselBlock } from "./carousel-block";
import { cn } from "@/lib/utils";
import { getTranslations } from "next-intl/server";

const RADIUS = { NONE: "rounded-none", MD: "rounded-lg", XL: "rounded-2xl", "2XL": "rounded-3xl" } as const;

const vars = (b: LayoutBlock) => {
  const d: Placement = b.layout.desktop; const m: Placement = b.layout.mobile;
  return {
    "--d-col": d.col, "--d-cs": d.colSpan, "--d-row": d.row, "--d-rs": d.rowSpan, "--d-display": d.hidden ? "none" : "block",
    "--m-col": m.col, "--m-cs": m.colSpan, "--m-row": m.row, "--m-rs": m.rowSpan, "--m-display": m.hidden ? "none" : "block",
  } as React.CSSProperties;
};

/** Server component. Desktop/mobile placement is switched purely by CSS variables + a media query (no JS). */
export async function BlockGrid({ config }: { config: BlockGridConfig }) {
  const t = await getTranslations("home");
  if (!config.blocks?.length) return null; // no empty hero
  return (
    <section aria-label={t("featured")} className={cn("py-4 md:py-6", config.maxWidth === "full" ? "px-4" : "container")}>
      <div className="block-grid" style={{ "--row-h": `${config.rowHeight}px`, "--gap": `${config.gap}px` } as React.CSSProperties}>
        {config.blocks.map((b, i) => (
          <div key={b.id} className={cn("bg-item min-w-0 overflow-hidden", RADIUS[b.radius])} style={vars(b)}>
            {b.kind === "CAROUSEL" ? <CarouselBlock block={b} priority={i === 0} /> : <BlockContent block={b} priority={i === 0} />}
          </div>
        ))}
      </div>
    </section>
  );
}
