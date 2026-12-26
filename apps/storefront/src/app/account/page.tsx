import { ProfileForm } from "@/components/account/profile-form";
import { requireUser } from "@/lib/auth/session";
import { getTranslations } from "next-intl/server";

export default async function ProfilePage() {
  const t = await getTranslations("account");
  const u = await requireUser("/account");
  return <section aria-labelledby="h"><h2 id="h" className="mb-6 text-xl font-semibold">{t("profile")}</h2><ProfileForm name={u.name} email={u.email} phone={u.phone} /></section>;
}
