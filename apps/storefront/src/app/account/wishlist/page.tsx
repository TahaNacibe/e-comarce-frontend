import type { Metadata } from "next";
import { getWishlist } from "@/lib/api/endpoints";
import { requireUser } from "@/lib/auth/session";
import { ProductGrid } from "@/components/catalog/product-grid";
import { EmptyState } from "@/components/common/state";
import { Heart } from "lucide-react";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("account");
  return { title: t("wishlist") };
}
export default async function WishlistPage() {
  const t = await getTranslations("account");
  const common = await getTranslations("common");
  await requireUser("/account/wishlist"); const items = await getWishlist();
  return (<section aria-labelledby="h"><h2 id="h" className="mb-6 text-xl font-semibold">{t("wishlist")}</h2>
    {items.length ? <ProductGrid products={items} columns={4} /> : <EmptyState icon={<Heart className="size-6" />} title={t("wishlistEmpty")} text={t("wishlistHint")} action={{ label: common("products"), href: "/products" }} />}</section>);
}
