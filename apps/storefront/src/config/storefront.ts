import type { SiteSettings } from "@repo/shared";

type StorefrontIdentity = Partial<Pick<SiteSettings, "storeName" | "tagline" | "brandColor" | "logoLight" | "logoDark" | "favicon" | "seo">>;

export const storefrontConfig: {
  siteUrl: string;
  identity: StorefrontIdentity;
} = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  identity: {
    storeName: "Nordlane",
    tagline: "Everyday clothes, made to last.",
    brandColor: "#141414",
    seo: { title: "Nordlane | Everyday clothes, made to last." },
  },
};

export function withStorefrontIdentity(site: SiteSettings): SiteSettings {
  const identity = storefrontConfig.identity;
  return {
    ...site,
    storeName: site.storeName || identity.storeName || "Store",
    tagline: site.tagline ?? identity.tagline,
    brandColor: site.brandColor ?? identity.brandColor,
    logoLight: site.logoLight ?? identity.logoLight,
    logoDark: site.logoDark ?? identity.logoDark,
    favicon: site.favicon ?? identity.favicon,
    seo: { ...identity.seo, ...site.seo },
  };
}
