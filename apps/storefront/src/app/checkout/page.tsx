import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAddresses, getDeliveryOptions, getSite } from "@/lib/api/endpoints";
import { getCurrentUser } from "@/lib/auth/session";
import { getDeliveryCountries, type DeliveryCountry } from "@/lib/delivery-catalog";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("checkout");
  return { title: t("checkout"), robots: { index: false } };
}

export default async function CheckoutPage() {
  const t = await getTranslations("checkout");
  const nav = await getTranslations("nav");
  const cartT = await getTranslations("cart");
  const [site, user] = await Promise.all([getSite(), getCurrentUser()]);
  if (!user && !site.features.guestCheckout) redirect("/api/auth/refresh?next=/checkout");
  const [addresses, delivery] = await Promise.all([user ? getAddresses().catch(() => []) : Promise.resolve([]), getDeliveryOptions().catch(() => [])]);
  const countryCatalog = delivery.some((option) => option.destination)
    ? await getDeliveryCountries()
      .then((countries) => ({ countries, error: null as string | null }))
      .catch((error: unknown) => ({
        countries: [] as DeliveryCountry[],
        error: error instanceof Error ? error.message : "Could not load country data.",
      }))
    : { countries: [] as DeliveryCountry[], error: null };
  return (
    <div className="container py-8">
      <Breadcrumbs items={[{ label: nav("home"), href: "/" }, { label: cartT("title"), href: "/cart" }, { label: t("checkout") }]} />
      <h1 className="mb-8 mt-4 text-3xl font-semibold tracking-tight md:text-4xl">{t("checkout")}</h1>
      <CheckoutForm addresses={addresses} delivery={delivery} countries={countryCatalog.countries} countryCatalogError={countryCatalog.error} defaultName={user?.name} />
    </div>
  );
}
