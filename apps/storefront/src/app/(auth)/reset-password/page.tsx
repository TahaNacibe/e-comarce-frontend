import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/account/auth-forms";
import { first, type SearchParamsInput } from "@/lib/utils";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };
export default async function ResetPage({ searchParams }: { searchParams: Promise<SearchParamsInput> }) {
  const token = first((await searchParams).token);
  if (!token) return (<><h1 className="text-2xl font-semibold">Link not valid</h1><p className="mt-2 text-sm text-muted-foreground">This reset link is missing its token. <Link href="/forgot-password" className="underline">Request a new one</Link>.</p></>);
  return (<><h1 className="text-2xl font-semibold tracking-tight">Choose a new password</h1><p className="mb-6 mt-1 text-sm text-muted-foreground">Use at least 8 characters.</p><ResetForm token={token} /></>);
}
