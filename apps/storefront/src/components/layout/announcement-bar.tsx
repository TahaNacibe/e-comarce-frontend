import Link from "next/link";
import type { SiteSettings } from "@repo/shared";

export function AnnouncementBar({ bar }: { bar?: SiteSettings["announcementBar"] }) {
  if (!bar?.isActive || !bar.text) return null;
  const inner = <span className="text-xs font-medium">{bar.text}</span>;
  return (
    <div className="bg-primary px-4 py-2 text-center text-primary-foreground">
      {bar.href ? <Link href={bar.href} className="hover:underline">{inner}</Link> : inner}
    </div>
  );
}
