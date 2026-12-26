import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCategories, getProduct, getRelated, getReviews, getSite } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/errors";
import { absolute } from "@/lib/seo";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { JsonLd } from "@/components/common/json-ld";
import { ProductView } from "@/components/product/product-view";
import { ReviewForm, ReviewList, Summary } from "@/components/product/reviews";
import { ProductCard } from "@/components/catalog/product-card";
import { ScrollRail } from "@/components/home/scroll-rail";
import { TrustBadges } from "@/components/home/trust-badges";
import type { Product } from "@repo/shared";
import { getTranslations } from "next-intl/server";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };

/** Empty list = pages are generated on first request, then cached and revalidated every 60s (on-demand ISR). */
export async function generateStaticParams() { return []; }

async function load(slug: string): Promise<Product> {
  try { return await getProduct(slug); }
  catch (e) { if (e instanceof ApiError && e.code === "NOT_FOUND") notFound(); throw e; }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const p = await load(slug);
  const desc = p.description.replace(/\s+/g, " ").slice(0, 160);
  return { title: p.title, description: desc, alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.title, description: desc, type: "website", images: [{ url: p.mainImage.url, width: p.mainImage.width, height: p.mainImage.height }] } };
}

export default async function ProductPage({ params }: Props) {
  const t = await getTranslations("product");
  const nav = await getTranslations("nav");
  const common = await getTranslations("common");
  const { slug } = await params;
  const [product, site, related, categories] = await Promise.all([load(slug), getSite(), getRelated(slug).catch(() => []), getCategories().catch(() => [])]);
  const reviews = site.features.reviewsEnabled ? await getReviews(slug, { page: 1, limit: 5 }).catch(() => null) : null;
  const flat = categories.flatMap((c) => [c, ...(c.children ?? [])]);
  const cat = flat.find((c) => c.id === product.categoryId); const parent = cat?.parentId ? flat.find((c) => c.id === cat.parentId) : undefined;
  const dec = 10 ** site.currency.decimals; const inStock = product.stockTotal > 0;

  return (
    <div className="container py-8">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Product", name: product.title, description: product.description, image: [product.mainImage.url, ...product.images.map((i) => i.url)],
        brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined, sku: product.variants?.[0]?.sku,
        offers: { "@type": "AggregateOffer", priceCurrency: site.currency.code, lowPrice: product.priceMin / dec, highPrice: product.priceMax / dec, offerCount: product.variants?.length ?? 1,
          availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: absolute(`/products/${product.slug}`) },
        aggregateRating: product.ratingCount > 0 ? { "@type": "AggregateRating", ratingValue: product.ratingAvg, reviewCount: product.ratingCount } : undefined,
      }} />
      <Breadcrumbs items={[{ label: nav("home"), href: "/" }, { label: common("products"), href: "/products" },
        ...(parent ? [{ label: parent.name, href: `/products?category=${parent.slug}` }] : []), ...(cat ? [{ label: cat.name, href: `/products?category=${cat.slug}` }] : []), { label: product.title }]} />


      <div className="mt-6"><ProductView product={product} reviewCount={reviews?.summary.count ?? product.ratingCount} /></div>

      <section className="mt-16" aria-labelledby="desc"><h2 id="desc" className="text-xl font-semibold">{t("description")}</h2>
        <div className="mt-4 space-y-4 text-muted-foreground">{product.description.split(/\n{2,}/).map((t, i) => <p key={i}>{t}</p>)}</div>
        {product.tags.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{product.tags.filter(Boolean).map((t) => <li key={t} className="rounded-full bg-tile px-3 py-1 text-xs">{t}</li>)}</ul>}
      </section>

      {site.features.reviewsEnabled && reviews && (
        <section id="reviews" className="mt-16 scroll-mt-24" aria-labelledby="rv"><h2 id="rv" className="mb-6 text-xl font-semibold">{t("customerReviews")}</h2>
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]"><div><Summary summary={reviews.summary} /><ReviewList slug={slug} initial={reviews.items} hasNext={Boolean(reviews.meta?.hasNext)} /></div>
            <ReviewForm slug={slug} autoApprove={site.features.reviewsAutoApprove} requirePurchase={site.features.reviewsRequirePurchase} /></div>
        </section>
      )}


      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="rel"><h2 id="rel" className="mb-6 text-xl font-semibold">{t("youMayAlsoLike")}</h2>
          <ScrollRail label={t("youMayAlsoLike")}>{related.map((p) => <ProductCard key={p.id} product={p} />)}</ScrollRail></section>
      )}
      <TrustBadges settings={site} />
    </div>
  );
}
