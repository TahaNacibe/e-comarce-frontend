import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/api/endpoints";
import { absolute } from "@/lib/seo";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [{ url: absolute("/"), changeFrequency: "daily", priority: 1 }, { url: absolute("/products"), changeFrequency: "daily", priority: 0.9 }, { url: absolute("/about") }, { url: absolute("/contact") }];
  try {
    const cats = (await getCategories()).flatMap((c) => [c, ...(c.children ?? [])]);
    cats.forEach((c) => entries.push({ url: absolute(`/products?category=${c.slug}`), changeFrequency: "weekly", priority: 0.7 }));
    for (let page = 1; page <= 50; page++) {
      const { data, meta } = await getProducts({ page, limit: 100 });
      data.forEach((p) => entries.push({ url: absolute(`/products/${p.slug}`), changeFrequency: "weekly", priority: 0.8 }));
      if (!meta?.hasNext) break;
    }
  } catch { /* serve the static part if the API is unavailable */ }
  return entries;
}
