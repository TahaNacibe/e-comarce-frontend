import type { Metadata } from "next";
import { getSite } from "@/lib/api/endpoints";
import { TrustBadges } from "@/components/home/trust-badges";

export const metadata: Metadata = { title: "About" };
export const revalidate = 300;
export default async function About() {
  const site = await getSite();
  return (
    <div className="container py-12"><div className="max-w-2xl"><h1 className="text-4xl font-semibold tracking-tight md:text-5xl">About {site.storeName}</h1>
      <p className="mt-6 text-lg text-muted-foreground">{site.footer.about ?? site.tagline}</p>
      <p className="mt-4 text-muted-foreground">We keep our range small, our fabrics durable and our prices fair. Every piece is designed to be worn often and repaired when it needs it.</p></div>
      <TrustBadges badges={site.trustBadges} /></div>
  );
}
