import type { Metadata } from "next";
import { getWishlist } from "@/lib/api/endpoints";
import { requireUser } from "@/lib/auth/session";
import { ProductGrid } from "@/components/catalog/product-grid";
import { EmptyState } from "@/components/common/state";
import { Heart } from "lucide-react";

export const metadata: Metadata = { title: "Wishlist" };
export default async function WishlistPage() {
  await requireUser("/account/wishlist"); const items = await getWishlist();
  return (<section aria-labelledby="h"><h2 id="h" className="mb-6 text-xl font-semibold">Wishlist</h2>
    {items.length ? <ProductGrid products={items} columns="four" /> : <EmptyState icon={<Heart className="size-6" />} title="Nothing saved yet" text="Tap the heart on any product to save it for later." action={{ label: "Browse products", href: "/products" }} />}</section>);
}
