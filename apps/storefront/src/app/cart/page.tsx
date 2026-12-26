import type { Metadata } from "next";
import { CartPage } from "@/components/checkout/cart-page";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("cart");
  return { title: t("title"), robots: { index: false } };
}
export default async function Cart() {
  const t = await getTranslations("cart");
  const nav = await getTranslations("nav");
  return <div className="container py-8"><Breadcrumbs items={[{ label: nav("home"), href: "/" }, { label: t("title") }]} /><h1 className="mb-8 mt-4 text-3xl font-semibold tracking-tight md:text-4xl">{t("title")}</h1><CartPage /></div>;
}
