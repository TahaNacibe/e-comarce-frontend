import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth/session";
import { first, type SearchParamsInput } from "@/lib/utils";
import { RegisterForm } from "@/components/account/auth-forms";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("createAccount"), robots: { index: false } };
}
export default async function Page({ searchParams }: { searchParams: Promise<SearchParamsInput> }) {
  const t = await getTranslations("auth");
  const sp = await searchParams; const next = safeNext(first(sp.next));
  if (await getCurrentUser()) redirect(next);
  void sp;
  return (<><h1 className="text-2xl font-semibold tracking-tight">{t("createAccount")}</h1><p className="mb-6 mt-1 text-sm text-muted-foreground">{t("registerIntro")}</p><RegisterForm next={next} /></>);
}
