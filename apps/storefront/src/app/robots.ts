import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/utils";
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/account", "/checkout", "/cart", "/api", "/login", "/register"] }], sitemap: `${siteUrl()}/sitemap.xml` };
}
