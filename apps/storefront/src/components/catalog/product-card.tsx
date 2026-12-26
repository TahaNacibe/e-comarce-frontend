import Link from "next/link";
import type { ImageAsset, ProductCard as Card } from "@repo/shared";
import { Img } from "@/components/common/image";
import { Money } from "@/components/common/currency";
import { StarDisplay } from "@/components/common/star-rating";
import { WishlistButton } from "@/components/common/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";

/** ProductCard may carry an optional second image from the API for the hover swap (not in the 00 contract, see README). */
export type CardData = Card & { hoverImage?: ImageAsset };

export function ProductCard({ product: p, priority, sizes }: { product: CardData; priority?: boolean; sizes?: string }) {
  const t = useTranslations("catalog");
  const soldOut = p.stockTotal <= 0;
  const range = p.priceMin !== p.priceMax;
  const original = p.discountPercent ? p.basePrice : p.compareAtPrice && p.compareAtPrice > p.priceMin ? p.compareAtPrice : undefined;
  const swatches = p.colorSwatches ?? [];
  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-tile">
        <Img image={p.mainImage} fill priority={priority} sizes={sizes ?? "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"} alt=""
          className={`transition duration-500 ${p.hoverImage ? "group-hover:opacity-0" : "group-hover:scale-[1.03]"} ${soldOut ? "opacity-60" : ""}`} />
        {p.hoverImage && <Img image={p.hoverImage} fill sizes="25vw" alt="" className="opacity-0 transition duration-500 group-hover:opacity-100" />}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {soldOut ? <Badge tone="dark">{t("soldOut")}</Badge> : p.discountPercent ? <Badge tone="sale">-{p.discountPercent}%</Badge> : p.isNew ? <Badge tone="neutral" className="bg-background">{t("new")}</Badge> : null}
        </div>
        <WishlistButton productId={p.id} title={p.title} className="absolute right-3 top-3 z-10" />
      </div>
      <div className="space-y-1 px-1 pt-3">
        <h3 className="text-sm font-medium leading-snug">
          <Link href={`/products/${p.slug}`} className="after:absolute after:inset-0 after:z-[1] after:content-[''] hover:underline">{p.title}</Link>
        </h3>
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className={`font-semibold ${p.discountPercent ? "text-sale" : ""}`}>{range && <span className="mr-1 font-normal text-muted-foreground">{t("from")}</span>}<Money amount={p.priceMin} /></span>
          {original && <Money amount={original} className="text-xs text-muted-foreground line-through" />}
        </p>
        <div className="flex items-center justify-between gap-2">
          {p.ratingCount > 0 ? <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><StarDisplay value={p.ratingAvg} size={12} /><span>({p.ratingCount})</span></span> : <span />}
          {swatches.length > 0 && (
            <span className="flex items-center gap-1" aria-label={t("colorsCount", { count: swatches.length })}>
              {swatches.slice(0, 4).map((hex, i) => <span key={i} className="size-3.5 rounded-full border border-black/10" style={{ backgroundColor: hex }} />)}
              {swatches.length > 4 && <span className="text-[11px] text-muted-foreground">+{swatches.length - 4}</span>}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
