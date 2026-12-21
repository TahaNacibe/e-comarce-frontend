"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { changePasswordSchema, profileSchema, type ChangePasswordInput, type ProfileInput } from "./schemas";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { changePassword, updateProfile } from "@/app/account/actions";

export function ProfileForm({ name, email, phone }: { name: string; email: string; phone?: string }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting, isDirty } } = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: { name, phone: phone ?? "" } });
  return (
    <form noValidate className="max-w-lg space-y-4" onSubmit={handleSubmit(async (v) => {
      const r = await updateProfile(v);
      if (r.ok) toast.success("Profile updated"); else { toast.error(r.error); Object.entries(r.fieldErrors ?? {}).forEach(([k, m]) => setError(k as "name", { message: m?.[0] })); }
    })}>
      <Field label="Full name" htmlFor="p-name" error={errors.name?.message}><Input id="p-name" autoComplete="name" {...register("name")} /></Field>
      <Field label="Email" htmlFor="p-email" hint="Contact support to change your email."><Input id="p-email" value={email} disabled readOnly /></Field>
      <Field label="Phone (optional)" htmlFor="p-phone" error={errors.phone?.message}><Input id="p-phone" type="tel" autoComplete="tel" {...register("phone")} /></Field>
      <Button type="submit" disabled={isSubmitting || !isDirty}>{isSubmitting ? "Saving…" : "Save changes"}</Button>
    </form>
  );
}

export function PasswordForm() {
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });
  return (
    <form noValidate className="max-w-lg space-y-4" onSubmit={handleSubmit(async (v) => {
      const r = await changePassword(v);
      if (r.ok) { toast.success("Password changed"); reset(); } else if (r.error.toLowerCase().includes("current")) setError("currentPassword", { message: r.error }); else toast.error(r.error);
    })}>
      <Field label="Current password" htmlFor="cp" error={errors.currentPassword?.message}><Input id="cp" type="password" autoComplete="current-password" {...register("currentPassword")} /></Field>
      <Field label="New password" htmlFor="np" error={errors.newPassword?.message} hint="At least 8 characters"><Input id="np" type="password" autoComplete="new-password" {...register("newPassword")} /></Field>
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Updating…" : "Update password"}</Button>
    </form>
  );
}
