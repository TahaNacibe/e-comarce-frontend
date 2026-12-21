import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth/session";
import { first, type SearchParamsInput } from "@/lib/utils";
import { RegisterForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<SearchParamsInput> }) {
  const sp = await searchParams; const next = safeNext(first(sp.next));
  if (await getCurrentUser()) redirect(next);
  void sp;
  return (<><h1 className="text-2xl font-semibold tracking-tight">Create an account</h1><p className="mb-6 mt-1 text-sm text-muted-foreground">Check out faster and keep track of your orders.</p><RegisterForm next={next} /></>);
}
