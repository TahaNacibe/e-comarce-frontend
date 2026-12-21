import { ProfileForm } from "@/components/account/profile-form";
import { requireUser } from "@/lib/auth/session";

export default async function ProfilePage() {
  const u = await requireUser("/account");
  return <section aria-labelledby="h"><h2 id="h" className="mb-6 text-xl font-semibold">Profile</h2><ProfileForm name={u.name} email={u.email} phone={u.phone} /></section>;
}
