import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth/session";
import { first, type SearchParamsInput } from "@/lib/utils";
import { LoginForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<SearchParamsInput> }) {
  const sp = await searchParams; const next = safeNext(first(sp.next));
  if (await getCurrentUser()) redirect(next);
  void sp;
  return (<><h1 className="text-2xl font-semibold tracking-tight">Sign in</h1><p className="mb-6 mt-1 text-sm text-muted-foreground">Welcome back. Sign in to track orders and save favorites.</p><LoginForm next={next} /></>);
}
