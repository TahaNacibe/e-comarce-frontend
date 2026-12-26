import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/account/auth-forms";
import { first, type SearchParamsInput } from "@/lib/utils";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("chooseNewPassword"), robots: { index: false } };
}
export default async function ResetPage({ searchParams }: { searchParams: Promise<SearchParamsInput> }) {
  const t = await getTranslations("auth");
  const token = first((await searchParams).token);
  if (!token) return (<><h1 className="text-2xl font-semibold">{t("linkNotValid")}</h1><p className="mt-2 text-sm text-muted-foreground">{t("missingToken")} <Link href="/forgot-password" className="underline">{t("requestNewOne")}</Link>.</p></>);
  return (<><h1 className="text-2xl font-semibold tracking-tight">{t("chooseNewPassword")}</h1><p className="mb-6 mt-1 text-sm text-muted-foreground">{t("passwordHint")}</p><ResetForm token={token} /></>);
}
