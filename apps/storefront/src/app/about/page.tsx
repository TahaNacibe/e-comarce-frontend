import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getSite } from "@/lib/api/endpoints";
import { TrustBadges } from "@/components/home/trust-badges";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pages");
  return { title: t("about") };
}
export const revalidate = 300;
export default async function About() {
  const t = await getTranslations("pages");
  const site = await getSite();
  const localeCookie = (await cookies()).get("locale")?.value;
  const locale = localeCookie === "ar" || localeCookie === "fr" ? localeCookie : "en";
  return (
    <div className="container py-12"><div><h1 className="text-4xl font-semibold tracking-tight md:text-5xl">{t("aboutHeading", { store: site.storeName })}</h1>
      <p className="mt-6 text-lg text-muted-foreground">{site.footer.about?.[locale]}</p>
      <p className="mt-4 text-muted-foreground">{t("aboutCopy")}</p></div>
      <TrustBadges settings={site} /></div>
  );
}
