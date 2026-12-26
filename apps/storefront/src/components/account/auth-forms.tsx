"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "@repo/shared";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { refreshSession } from "@/lib/session-client";
import { useTranslations } from "next-intl";

type Json = { success: boolean; data?: unknown; error?: { code: string; message: string; details?: { fieldErrors?: Record<string, string[]> }; retryAfterSeconds?: number } };
async function post(url: string, body: unknown): Promise<Json> {
  try { return (await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })).json(); }
  catch { return { success: false, error: { code: "INTERNAL_ERROR", message: "Can't reach the store. Check your connection." } }; }
}
type AuthErrorKey = "rateLimited" | "connectionError" | "invalidCredentials" | "genericError";
const errText = (j: Json, t: (key: AuthErrorKey) => string) => {
  if (j.error?.code === "RATE_LIMITED" || j.error?.code === "TIMED_OUT") return t("rateLimited");
  if (j.error?.code === "INTERNAL_ERROR") return t("connectionError");
  if (j.error?.code === "UNAUTHENTICATED") return t("invalidCredentials");
  return t("genericError");
};

export function LoginForm({ next }: { next: string }) {
  const t = useTranslations("auth");
  const router = useRouter(); const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });
  const submit = handleSubmit(async (v) => {
    setError(null); const j = await post("/api/auth/login", v);
    if (j.success) { await refreshSession(); toast.success(t("welcomeToast")); router.push(next); router.refresh(); } else setError(errText(j, t));
  });
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label={t("email")} htmlFor="email" error={errors.email?.message}><Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} /></Field>
      <Field label={t("password")} htmlFor="password" error={errors.password?.message}><Input id="password" type="password" autoComplete="current-password" aria-invalid={Boolean(errors.password)} {...register("password")} /></Field>
      <div className="text-right"><Link href="/forgot-password" className="text-sm underline underline-offset-4">{t("forgotPassword")}</Link></div>
      {error && <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? t("signingIn") : t("signIn")}</Button>
      <p className="text-center text-sm text-muted-foreground">{t("newHere")} <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-medium text-foreground underline underline-offset-4">{t("createAccount")}</Link></p>
      <p className="rounded-xl bg-tile p-3 text-center text-xs text-muted-foreground">{t("demoAccount", { email: "demo@nordlane.example", password: "password123" })}</p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const t = useTranslations("auth");
  const router = useRouter(); const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, setError: setField, formState: { errors, isSubmitting } } = useForm<z.infer<typeof registerSchema>>({ resolver: zodResolver(registerSchema) });
  const submit = handleSubmit(async (v) => {
    setError(null); const j = await post("/api/auth/register", v);
    if (j.success) { await refreshSession(); toast.success(t("accountCreated")); router.push(next); router.refresh(); return; }
    if (j.error?.code === "CONFLICT") setField("email", { message: t("accountExists") });
    else if (j.error?.code === "VALIDATION_ERROR" && j.error.details?.fieldErrors) Object.keys(j.error.details.fieldErrors).forEach((key) => setField(key as "email", { message: t("genericError") }));
    else setError(errText(j, t));
  });
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label={t("fullName")} htmlFor="name" error={errors.name?.message}><Input id="name" autoComplete="name" aria-invalid={Boolean(errors.name)} {...register("name")} /></Field>
      <Field label={t("email")} htmlFor="email" error={errors.email?.message}><Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} /></Field>
      <Field label={t("password")} htmlFor="password" error={errors.password?.message} hint={t("passwordHint")}><Input id="password" type="password" autoComplete="new-password" aria-invalid={Boolean(errors.password)} {...register("password")} /></Field>
      {error && <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? t("creatingAccount") : t("createAccount")}</Button>
      <p className="text-center text-sm text-muted-foreground">{t("alreadyAccount")} <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-foreground underline underline-offset-4">{t("signIn")}</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const t = useTranslations("auth");
  const [sent, setSent] = useState(false); const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof forgotPasswordSchema>>({ resolver: zodResolver(forgotPasswordSchema) });
  if (sent) return <p role="status" className="rounded-2xl bg-tile p-5 text-sm">{t("emailSent")}</p>;
  return (
    <form onSubmit={handleSubmit(async (v) => { setError(null); const j = await post("/api/auth/forgot-password", v); if (j.success) setSent(true); else setError(errText(j, t)); })} noValidate className="space-y-4">
      <Field label={t("email")} htmlFor="email" error={errors.email?.message}><Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} /></Field>
      {error && <p role="alert" className="text-sm text-sale">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? t("sending") : t("sendResetLink")}</Button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const t = useTranslations("auth");
  const router = useRouter(); const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ password: string }>({ resolver: zodResolver(resetPasswordSchema.pick({ password: true })) });
  return (
    <form onSubmit={handleSubmit(async (v) => { setError(null); const j = await post("/api/auth/reset-password", { token, password: v.password }); if (j.success) { toast.success(t("passwordUpdated")); router.push("/login"); } else setError(j.error?.code === "BAD_REQUEST" || j.error?.code === "NOT_FOUND" ? t("invalidReset") : errText(j, t)); })} noValidate className="space-y-4">
      <Field label={t("newPassword")} htmlFor="password" error={errors.password?.message} hint={t("passwordHint")}><Input id="password" type="password" autoComplete="new-password" aria-invalid={Boolean(errors.password)} {...register("password")} /></Field>
      {error && <p role="alert" className="text-sm text-sale">{error} <Link href="/forgot-password" className="underline">{t("requestNewLink")}</Link></p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? t("saving") : t("setNewPassword")}</Button>
    </form>
  );
}
