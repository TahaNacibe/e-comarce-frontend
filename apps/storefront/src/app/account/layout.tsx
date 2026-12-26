import type { Metadata } from "next";
import { AccountNav } from "@/components/account/nav";
import { InitialsAvatar } from "@/components/common/avatar";
import { requireUser } from "@/lib/auth/session";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("account");
  return { title: { default: t("account"), template: `%s | ${t("account")}` }, robots: { index: false } };
}

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");
  return (
    <div className="container py-8">
      <div className="mb-8 flex items-center gap-4"><InitialsAvatar name={user.name} size={56} /><div><h1 className="text-2xl font-semibold tracking-tight">{user.name}</h1><p className="text-sm text-muted-foreground">{user.email}</p></div></div>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]"><AccountNav /><div className="min-w-0">{children}</div></div>
    </div>
  );
}
