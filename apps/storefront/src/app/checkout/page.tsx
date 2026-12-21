import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAddresses, getDeliveryOptions, getSite } from "@/lib/api/endpoints";
import { getCurrentUser } from "@/lib/auth/session";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Breadcrumbs } from "@/components/common/breadcrumbs";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const [site, user] = await Promise.all([getSite(), getCurrentUser()]);
  if (!user && !site.features.guestCheckout) redirect("/api/auth/refresh?next=/checkout");
  const [addresses, delivery] = await Promise.all([user ? getAddresses().catch(() => []) : Promise.resolve([]), getDeliveryOptions().catch(() => [])]);
  return (
    <div className="container py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <h1 className="mb-8 mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Checkout</h1>
      <CheckoutForm addresses={addresses} delivery={delivery} defaultName={user?.name} />
    </div>
  );
}
