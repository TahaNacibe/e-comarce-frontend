import Link from "next/link";
import type { Category, SiteSettings } from "@repo/shared";
import { Img } from "@/components/common/image";
import { ThemeToggle } from "./theme-toggle";
import { MegaMenu } from "./mega-menu";
import { MobileMenu } from "./mobile-menu";
import { SearchBox } from "./search-box";
import { CartButton } from "./cart-button";
import { UserMenu } from "./user-menu";
import { WishlistLink } from "./wishlist-link";
import { StickyHeader } from "./sticky-header";
import { LanguageSwitcher } from "./language-switcher";
import { getTranslations } from "next-intl/server";

export async function Navbar({ site, categories, locale }: { site: SiteSettings; categories: Category[]; locale: "en" | "ar" | "fr" }) {
  const t = await getTranslations("nav");
  const logo = (
    <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight" aria-label={`${site.storeName} ${t("home")}`}>
      {site.logoLight || site.logoDark ? (
        <>
          {site.logoLight && <Img image={site.logoLight} sizes="140px" priority className={`h-8 w-auto bg-transparent ${site.logoDark ? "dark:hidden" : ""}`} />}
          {site.logoDark && <Img image={site.logoDark} sizes="140px" priority className="hidden h-8 w-auto bg-transparent dark:block" />}
        </>
      ) : site.storeName}
    </Link>
  );
  const link = "flex h-10 items-center rounded-full px-4 text-sm font-medium hover:bg-tile";
  return (
    <StickyHeader>
      <div className="container flex h-16 items-center gap-2">
        <MobileMenu categories={categories} storeName={site.storeName} locale={locale} />
        {logo}
        <nav aria-label={t("primary")} className="ms-6 hidden items-center gap-1 lg:flex">
          <Link href="/products" className={link}>{t("shop")}</Link>
          <MegaMenu categories={categories} />
          <Link href="/products?onSale=true" className={`${link} text-sale`}>{t("sale")}</Link>
          <Link href="/about" className={link}>{t("about")}</Link>
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <LanguageSwitcher locale={locale} />
          <SearchBox />
          <ThemeToggle />
          {site.features.wishlistEnabled && <WishlistLink />}
          <CartButton />
          <UserMenu />
        </div>
      </div>
    </StickyHeader>
  );
}
