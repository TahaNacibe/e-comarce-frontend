import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth/session";
import { first, type SearchParamsInput } from "@/lib/utils";
import { ForgotForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "Forgot your password?", robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<SearchParamsInput> }) {
  const sp = await searchParams; const next = safeNext(first(sp.next));
  if (await getCurrentUser()) redirect(next);
  void sp;
  return (<><h1 className="text-2xl font-semibold tracking-tight">Forgot your password?</h1><p className="mb-6 mt-1 text-sm text-muted-foreground">Enter your email and we'll send you a reset link.</p><ForgotForm /></>);
}
