import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getCategories, getDeliveryOptions, getSite } from "@/lib/api/endpoints";
import { Providers } from "@/components/common/providers";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { SessionBootstrap } from "@/components/layout/session-bootstrap";
import { BackToTop } from "@/components/layout/back-to-top";
import { siteUrl } from "@/lib/utils";
import "@/styles/globals.css";

const arabicFont = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-arabic" });

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: site.seo.title ?? site.storeName, template: `%s | ${site.storeName}` },
    description: site.seo.description ?? site.tagline,
    icons: site.favicon ? { icon: site.favicon.url } : undefined,
    openGraph: { siteName: site.storeName, images: site.seo.ogImage ? [site.seo.ogImage.url] : undefined, type: "website" },
  };
}
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#0f0f0f" }] };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const localeCookie = (await cookies()).get("locale")?.value;
  const locale = localeCookie === "ar" || localeCookie === "fr" ? localeCookie : "en";
  const messages = (await import(`../../messages/${locale}.json`)).default;
  const t = await getTranslations("common");
  const [site, categories, delivery] = await Promise.all([getSite(), getCategories(), getDeliveryOptions().catch(() => [])]);
  const thresholds = delivery.filter((d) => d.isActive && d.freeAbove).map((d) => d.freeAbove as number);
  const freeShippingFrom = thresholds.length ? Math.min(...thresholds) : undefined;
  const topLevel = categories.filter((c) => c.isActive);

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} suppressHydrationWarning className={`${GeistSans.variable} ${locale === "ar" ? arabicFont.variable : ""}`}>
      <body className={`min-h-dvh ${locale === "ar" ? "font-arabic" : "font-sans"}`}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers currency={site.currency} features={site.features}>
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">{t("skipToContent")}</a>
            <AnnouncementBar bar={site.announcementBar} />
            <Navbar site={site} categories={topLevel} locale={locale} />
            <main id="main">{children}</main>
            <Footer site={site} />
            <CartDrawer freeShippingFrom={freeShippingFrom} />
            <SessionBootstrap />
            <BackToTop />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
