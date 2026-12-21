import Link from "next/link";
import { cookies } from "next/headers";
import type { SiteSettings } from "@repo/shared";

export async function AnnouncementBar({ bar }: { bar?: SiteSettings["announcementBar"] }) {
  const localeCookie = (await cookies()).get("locale")?.value;
  const locale = localeCookie === "ar" || localeCookie === "fr" ? localeCookie : "en";
  const text = bar?.text[locale] ?? "";
  if (!bar?.isActive || !text.trim()) return null;
  const inner = <span className="text-xs font-medium">{text}</span>;
  return (
    <div className="bg-primary px-4 py-2 text-center text-primary-foreground">
      {bar.href ? <Link href={bar.href} className="hover:underline">{inner}</Link> : inner}
    </div>
  );
}
