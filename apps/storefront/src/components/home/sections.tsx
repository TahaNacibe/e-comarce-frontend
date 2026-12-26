import Link from "next/link";
import type { BlockGridConfig, CategoryTilesConfig, DealBannerConfig, ProductRailConfig } from "@repo/shared";
import type { HomeSectionData } from "@/types/api";
import { BlockGrid } from "./block-grid";
import { BlockContent } from "./block-content";
import { Countdown } from "./countdown";
import { ScrollRail } from "./scroll-rail";
import { TrustBadges } from "./trust-badges";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductGrid } from "@/components/catalog/product-grid";
import { StarDisplay } from "@/components/common/star-rating";
import { Img } from "@/components/common/image";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { relativeDate } from "@/lib/utils";
import type { SiteSettings } from "@repo/shared";
import { getLocale, getTranslations } from "next-intl/server";

type Labels = { viewAll: string; shopAll: string; featured: string; limitedOffer: string; newsletter: string; joinNewsletter: string };

function Heading({ title, href, cta }: { title?: string; href?: string; cta?: string }) {
  if (!title) return null;
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
      {href && <Link href={href} className="shrink-0 text-sm font-medium underline underline-offset-4">{cta}</Link>}
    </div>
  );
}

function ProductRail({ s, labels }: { s: HomeSectionData; labels: Labels }) {
  const cfg = s.config as ProductRailConfig; const items = (s.products ?? []).slice(0, cfg.limit ?? 8);
  if (!items.length) return null;
  return (
    <section className="container py-10" aria-label={s.title ?? labels.featured}>
      <Heading title={s.title} href={cfg.viewAllHref} cta={labels.viewAll} />
      {cfg.layout === "CAROUSEL"
        ? <ScrollRail label={s.title ?? labels.featured}>{items.map((p) => <ProductCard key={p.id} product={p} />)}</ScrollRail>
        : <ProductGrid products={items} columns={4} />}
    </section>
  );
}

function CategoryTiles({ s, labels }: { s: HomeSectionData; labels: Labels }) {
  const cfg = s.config as CategoryTilesConfig; const cats = (s.categories ?? []).slice(0, cfg.limit ?? 6);
  if (!cats.length) return null;
  return (
    <section className="container py-10" aria-label={s.title ?? labels.featured}>
      <Heading title={s.title} href="/products" cta={labels.shopAll} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cats.map((c) => (
          <li key={c.id}>
            <Link href={`/products?category=${c.slug}`} className="group relative block aspect-square overflow-hidden rounded-3xl bg-tile">
              {c.image && <Img image={c.image} fill sizes="(min-width:1024px) 16vw, 33vw" alt="" className="transition duration-500 group-hover:scale-105" />}
              <span className="absolute bottom-3 left-3 rounded-full bg-background px-3.5 py-1.5 text-sm font-medium shadow-sm">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DealBanner({ s, labels }: { s: HomeSectionData; labels: Labels }) {
  const cfg = s.config as DealBannerConfig; if (!cfg.block) return null;
  return (
    <section className="container py-10" aria-label={labels.limitedOffer}>
      <div className="relative h-[360px] overflow-hidden rounded-3xl bg-neutral-900 md:h-[420px]">
        <BlockContent block={{ ...cfg.block, overlay: Math.max(cfg.block.overlay, 20) }} label={labels.limitedOffer} />
        {cfg.showCountdown && s.offer?.endsAt && <div className="absolute bottom-5 right-5 z-20 md:bottom-8 md:right-8"><Countdown endsAt={s.offer.endsAt} /></div>}
      </div>
    </section>
  );
}

function ReviewsStrip({ s, locale }: { s: HomeSectionData; locale: string }) {
  const items = s.reviews ?? []; if (!items.length) return null;
  return (
    <section className="container py-10" aria-label={s.title}>
      <Heading title={s.title} />
      <ul className="grid gap-3 md:grid-cols-3 lg:grid-cols-5">
        {items.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 rounded-2xl bg-tile p-5">
            <StarDisplay value={r.rating} />
            <p className="line-clamp-5 text-sm">{r.body}</p>
            <p className="mt-auto text-xs text-muted-foreground">{r.authorName} · {relativeDate(r.createdAt, Date.now(), locale)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Newsletter({ s, labels }: { s: HomeSectionData; labels: Labels }) {
  return (
    <section className="container py-10" aria-label={labels.newsletter}>
      <div className="flex flex-col items-start gap-6 rounded-3xl bg-primary p-8 text-primary-foreground md:flex-row md:items-center md:justify-between md:p-12">
        <h2 className="max-w-md text-2xl font-semibold tracking-tight md:text-3xl">{s.title ?? labels.joinNewsletter}</h2>
        <NewsletterForm dark />
      </div>
    </section>
  );
}

function RichText({ s }: { s: HomeSectionData }) {
  const raw = (s.config as Record<string, unknown>).content;
  const content = typeof raw === "string" ? raw : "";
  if (!content) return null;
  return (
    <section className="container py-10">
      <Heading title={s.title} />
      <div className="space-y-4 text-muted-foreground">{content.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>
    </section>
  );
}

/** Maps HomeSection.type to a component, in the manager's order. Inactive sections are skipped. */
export async function SectionRenderer({ sections, site }: { sections: HomeSectionData[]; site: SiteSettings }) {
  const t = await getTranslations("home");
  const locale = await getLocale();
  const labels = {
    viewAll: t("viewAll"),
    shopAll: t("shopAll"),
    featured: t("featured"),
    limitedOffer: t("limitedOffer"),
    newsletter: t("newsletter"),
    joinNewsletter: t("joinNewsletter"),
  };
  return (
    <>
      {[...sections].filter((s) => s.isActive).sort((a, b) => a.order - b.order).map((s) => {
        switch (s.type) {
          case "BLOCK_GRID": return <BlockGrid key={s.id} config={s.config as BlockGridConfig} />;
          case "CATEGORY_TILES": return <CategoryTiles key={s.id} s={s} labels={labels} />;
          case "PRODUCT_RAIL": return <ProductRail key={s.id} s={s} labels={labels} />;
          case "DEAL_BANNER": return <DealBanner key={s.id} s={s} labels={labels} />;
          case "TRUST_BADGES": return <TrustBadges key={s.id} settings={site} />;
          case "REVIEWS_STRIP": return site.features.reviewsEnabled ? <ReviewsStrip key={s.id} s={s} locale={locale} /> : null;
          case "NEWSLETTER": return <Newsletter key={s.id} s={s} labels={labels} />;
          case "RICH_TEXT": return <RichText key={s.id} s={s} />;
          default: return null;
        }
      })}
    </>
  );
}
