import type { SiteSettings } from "@repo/shared";
import { BadgeIcon } from "./icons";

export function TrustBadges({ badges }: { badges: SiteSettings["trustBadges"] }) {
  if (!badges.length) return null;
  return (
    <section aria-label="Why shop with us" className="container py-8">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {badges.map((b) => (
          <li key={b.title} className="flex items-center gap-3 rounded-2xl bg-tile p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-background"><BadgeIcon name={b.icon} className="size-5" /></span>
            <div className="min-w-0"><p className="text-sm font-semibold">{b.title}</p><p className="text-xs text-muted-foreground">{b.text}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
