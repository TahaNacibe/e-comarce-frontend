import type { SiteSettings } from "@repo/shared";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { BadgeIcon } from "./icons";

export async function TrustBadges({ settings }: { settings: SiteSettings }) {
  const localeCookie = (await cookies()).get("locale")?.value;
  const locale = localeCookie === "ar" || localeCookie === "fr" ? localeCookie : "en";
  const badges = settings.trustBadges.filter((badge) => badge.isActive);
  const t = await getTranslations("common");
  if (!settings.trustBadgesEnabled || !badges.length) return null;
  return (
    <section aria-label={t("whyShopWithUs")} className="container py-8">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {badges.map((b) => (
          <li key={b.id} className="flex items-center gap-3 rounded-2xl bg-tile p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-background"><BadgeIcon name={b.icon} className="size-5" /></span>
            <div className="min-w-0"><p className="text-sm font-semibold">{b.title[locale]}</p><p className="text-xs text-muted-foreground">{b.text[locale]}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
