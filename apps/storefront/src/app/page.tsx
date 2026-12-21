import { getHome, getSite } from "@/lib/api/endpoints";
import { SectionRenderer } from "@/components/home/sections";
import { JsonLd } from "@/components/common/json-ld";
import { absolute } from "@/lib/seo";

export const revalidate = 60;

export default async function HomePage() {
  const [sections, site] = await Promise.all([getHome(), getSite()]);
  return (
    <>
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "Organization", name: site.storeName, url: absolute("/"), logo: site.logoLight?.url },
        { "@context": "https://schema.org", "@type": "WebSite", name: site.storeName, url: absolute("/"),
          potentialAction: { "@type": "SearchAction", target: `${absolute("/products")}?q={search_term_string}`, "query-input": "required name=search_term_string" } },
      ]} />
      <h1 className="sr-only">{site.storeName}</h1>
      <SectionRenderer sections={sections} site={site} />
    </>
  );
}
