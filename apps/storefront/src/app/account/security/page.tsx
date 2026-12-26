import type { Metadata } from "next";
import { PasswordForm } from "@/components/account/profile-form";
import { SessionList } from "@/components/account/session-list";
import { getSessions } from "@/lib/api/endpoints";
import { requireUser } from "@/lib/auth/session";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("account");
  return { title: t("security") };
}
export default async function SecurityPage() {
  const t = await getTranslations("account");
  await requireUser("/account/security");
  const sessions = await getSessions().catch(() => []);
  return (
    <div className="space-y-12">
      <section aria-labelledby="pw"><h2 id="pw" className="mb-6 text-xl font-semibold">{t("changePassword")}</h2><PasswordForm /></section>
      <section aria-labelledby="ss"><h2 id="ss" className="mb-6 text-xl font-semibold">{t("activeSessions")}</h2><SessionList sessions={sessions} /></section>
    </div>
  );
}
