import Link from "next/link";
import { cookies } from "next/headers";
import { Facebook, Instagram, Linkedin, Link2, MessageCircle, Music2, Send, Twitter, Youtube, type LucideIcon } from "lucide-react";
import type { SiteSettings } from "@repo/shared";
import { TrustBadges } from "@/components/home/trust-badges";
import { NewsletterForm } from "./newsletter-form";
import { getTranslations } from "next-intl/server";

const SOCIAL: Record<SiteSettings["socials"][number]["platform"], { icon: LucideIcon; label: string }> = {
  facebook: { icon: Facebook, label: "Facebook" }, instagram: { icon: Instagram, label: "Instagram" }, x: { icon: Twitter, label: "X" },
  tiktok: { icon: Music2, label: "TikTok" }, youtube: { icon: Youtube, label: "YouTube" }, linkedin: { icon: Linkedin, label: "LinkedIn" },
  whatsapp: { icon: MessageCircle, label: "WhatsApp" }, telegram: { icon: Send, label: "Telegram" }, other: { icon: Link2, label: "Link" },
};

export async function Footer({ site }: { site: SiteSettings }) {
  const localeCookie = (await cookies()).get("locale")?.value;
  const locale = localeCookie === "ar" || localeCookie === "fr" ? localeCookie : "en";
  const t = await getTranslations("footer");
  return (
    <footer className="mt-24">
      <TrustBadges settings={site} />
      <div className="container">
        <div className="grid gap-10 rounded-3xl bg-tile p-8 md:grid-cols-[1.4fr_repeat(3,1fr)] md:p-12">
          <div className="space-y-4">
            <p className="text-lg font-bold">{site.storeName}</p>
            {site.footer.about && <p className="max-w-xs text-sm text-muted-foreground">{site.footer.about[locale]}</p>}
            <div>
              <p className="mb-2 text-sm font-medium">{t("getNews")}</p>
              <NewsletterForm />
            </div>
          </div>
          {site.footer.columns.map((col) => (
            <nav key={col.title[locale]} aria-label={col.title[locale]}>
              <p className="mb-3 text-sm font-semibold">{col.title[locale]}</p>
              <ul className="space-y-2">{col.links.map((l) => <li key={l.href + l.label[locale]}><Link href={l.href} className="text-sm text-muted-foreground hover:text-foreground">{l.label[locale]}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-col gap-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p>© {new Date().getFullYear()} {site.storeName}. {t("rights")}.</p>
            <p className="flex flex-wrap gap-x-4">
              {site.contact.email && <a href={`mailto:${site.contact.email}`} className="hover:text-foreground">{site.contact.email}</a>}
              {site.contact.phone && <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="hover:text-foreground">{site.contact.phone}</a>}
            </p>
          </div>
          <ul className="flex items-center gap-2">
            {site.socials.map((s) => { const { icon: I, label } = SOCIAL[s.platform]; return (
              <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label ?? label} className="grid size-10 place-items-center rounded-full bg-tile hover:bg-muted"><I className="size-4" /></a></li>
            ); })}
          </ul>
        </div>
      </div>
    </footer>
  );
}
