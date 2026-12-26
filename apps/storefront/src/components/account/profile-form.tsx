"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { changePasswordSchema, profileSchema, type ChangePasswordInput, type ProfileInput } from "./schemas";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { changePassword, updateProfile } from "@/app/account/actions";
import { useTranslations } from "next-intl";

export function ProfileForm({ name, email, phone }: { name: string; email: string; phone?: string }) {
  const t = useTranslations("account");
  const { register, handleSubmit, setError, formState: { errors, isSubmitting, isDirty } } = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: { name, phone: phone ?? "" } });
  return (
    <form noValidate className="max-w-lg space-y-4" onSubmit={handleSubmit(async (v) => {
      const r = await updateProfile(v);
      if (r.ok) toast.success(t("profileUpdated")); else { toast.error(t("genericError")); Object.entries(r.fieldErrors ?? {}).forEach(([k, m]) => setError(k as "name", { message: m?.[0] })); }
    })}>
      <Field label={t("fullName")} htmlFor="p-name" error={errors.name?.message}><Input id="p-name" autoComplete="name" {...register("name")} /></Field>
      <Field label={t("email")} htmlFor="p-email" hint={t("emailChangeHint")}><Input id="p-email" value={email} disabled readOnly /></Field>
      <Field label={t("phoneOptional")} htmlFor="p-phone" error={errors.phone?.message}><Input id="p-phone" type="tel" autoComplete="tel" {...register("phone")} /></Field>
      <Button type="submit" disabled={isSubmitting || !isDirty}>{isSubmitting ? t("saving") : t("saveChanges")}</Button>
    </form>
  );
}

export function PasswordForm() {
  const t = useTranslations("account");
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });
  return (
    <form noValidate className="max-w-lg space-y-4" onSubmit={handleSubmit(async (v) => {
      const r = await changePassword(v);
      if (r.ok) { toast.success(t("passwordChanged")); reset(); } else if (r.error.toLowerCase().includes("current")) setError("currentPassword", { message: t("incorrectCurrentPassword") }); else toast.error(t("genericError"));
    })}>
      <Field label={t("currentPassword")} htmlFor="cp" error={errors.currentPassword?.message}><Input id="cp" type="password" autoComplete="current-password" {...register("currentPassword")} /></Field>
      <Field label={t("newPassword")} htmlFor="np" error={errors.newPassword?.message} hint={t("passwordHint")}><Input id="np" type="password" autoComplete="new-password" {...register("newPassword")} /></Field>
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? t("updating") : t("updatePassword")}</Button>
    </form>
  );
}
