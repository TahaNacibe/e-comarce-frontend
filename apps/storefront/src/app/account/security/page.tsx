import type { Metadata } from "next";
import { PasswordForm } from "@/components/account/profile-form";
import { SessionList } from "@/components/account/session-list";
import { getSessions } from "@/lib/api/endpoints";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Security" };
export default async function SecurityPage() {
  await requireUser("/account/security");
  const sessions = await getSessions().catch(() => []);
  return (
    <div className="space-y-12">
      <section aria-labelledby="pw"><h2 id="pw" className="mb-6 text-xl font-semibold">Change password</h2><PasswordForm /></section>
      <section aria-labelledby="ss"><h2 id="ss" className="mb-6 text-xl font-semibold">Active sessions</h2><SessionList sessions={sessions} /></section>
    </div>
  );
}
