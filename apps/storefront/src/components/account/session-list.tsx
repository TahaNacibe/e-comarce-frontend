"use client";
import { useTransition } from "react";
import { toast } from "sonner";
import { Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { revokeSession } from "@/app/account/actions";
import { relativeDate } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";

export function SessionList({ sessions }: { sessions: { id: string; device: string; ip?: string; lastUsedAt: string; current: boolean }[] }) {
  const t = useTranslations("account");
  const locale = useLocale();
  const [pending, start] = useTransition();
  if (!sessions.length) return <p className="text-sm text-muted-foreground">{t("noOtherSessions")}</p>;
  return (
    <ul className="divide-y rounded-2xl bg-tile px-5">
      {sessions.map((s) => (
        <li key={s.id} className="flex items-center gap-4 py-4"><Monitor className="size-5 text-muted-foreground" aria-hidden />
          <div className="min-w-0 flex-1 text-sm"><p className="font-medium">{s.device} {s.current && <Badge tone="success" className="ml-1">{t("thisDevice")}</Badge>}</p><p className="text-muted-foreground">{s.ip ? `${s.ip} · ` : ""}{t("activeSince", { date: relativeDate(s.lastUsedAt, Date.now(), locale) })}</p></div>
          {!s.current && <Button size="sm" variant="outline" disabled={pending} onClick={() => start(async () => { const r = await revokeSession(s.id); r.ok ? toast.success(t("sessionSignedOut")) : toast.error(t("genericError")); })}>{t("signOut")}</Button>}
        </li>
      ))}
    </ul>
  );
}
