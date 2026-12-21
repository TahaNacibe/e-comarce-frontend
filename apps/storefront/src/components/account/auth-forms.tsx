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
import { friendlyMessage } from "@/lib/api/errors";

type Json = { success: boolean; data?: unknown; error?: { code: string; message: string; details?: { fieldErrors?: Record<string, string[]> }; retryAfterSeconds?: number } };
async function post(url: string, body: unknown): Promise<Json> {
  try { return (await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })).json(); }
  catch { return { success: false, error: { code: "INTERNAL_ERROR", message: "Can't reach the store. Check your connection." } }; }
}
const errText = (j: Json) => (j.error?.code === "RATE_LIMITED" || j.error?.code === "TIMED_OUT"
  ? friendlyMessage({ isThrottle: true, retryAfterSeconds: j.error.retryAfterSeconds, code: j.error.code, message: j.error.message, name: "ApiError" } as never) : j.error?.message ?? "Something went wrong.");

export function LoginForm({ next }: { next: string }) {
  const router = useRouter(); const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });
  const submit = handleSubmit(async (v) => {
    setError(null); const j = await post("/api/auth/login", v);
    if (j.success) { await refreshSession(); toast.success("Welcome back"); router.push(next); router.refresh(); } else setError(errText(j));
  });
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label="Email" htmlFor="email" error={errors.email?.message}><Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} /></Field>
      <Field label="Password" htmlFor="password" error={errors.password?.message}><Input id="password" type="password" autoComplete="current-password" aria-invalid={Boolean(errors.password)} {...register("password")} /></Field>
      <div className="text-right"><Link href="/forgot-password" className="text-sm underline underline-offset-4">Forgot password?</Link></div>
      {error && <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in"}</Button>
      <p className="text-center text-sm text-muted-foreground">New here? <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-medium text-foreground underline underline-offset-4">Create an account</Link></p>
      <p className="rounded-xl bg-tile p-3 text-center text-xs text-muted-foreground">Demo account: demo@nordlane.example / password123</p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const router = useRouter(); const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, setError: setField, formState: { errors, isSubmitting } } = useForm<z.infer<typeof registerSchema>>({ resolver: zodResolver(registerSchema) });
  const submit = handleSubmit(async (v) => {
    setError(null); const j = await post("/api/auth/register", v);
    if (j.success) { await refreshSession(); toast.success("Account created"); router.push(next); router.refresh(); return; }
    if (j.error?.code === "CONFLICT") setField("email", { message: "An account with this email already exists" });
    else if (j.error?.code === "VALIDATION_ERROR" && j.error.details?.fieldErrors) Object.entries(j.error.details.fieldErrors).forEach(([k, m]) => setField(k as "email", { message: m[0] }));
    else setError(errText(j));
  });
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label="Full name" htmlFor="name" error={errors.name?.message}><Input id="name" autoComplete="name" aria-invalid={Boolean(errors.name)} {...register("name")} /></Field>
      <Field label="Email" htmlFor="email" error={errors.email?.message}><Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} /></Field>
      <Field label="Password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters"><Input id="password" type="password" autoComplete="new-password" aria-invalid={Boolean(errors.password)} {...register("password")} /></Field>
      {error && <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Creating account…" : "Create account"}</Button>
      <p className="text-center text-sm text-muted-foreground">Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-foreground underline underline-offset-4">Sign in</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [sent, setSent] = useState(false); const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof forgotPasswordSchema>>({ resolver: zodResolver(forgotPasswordSchema) });
  if (sent) return <p role="status" className="rounded-2xl bg-tile p-5 text-sm">If an account exists for that email, we've sent a link to reset your password.</p>;
  return (
    <form onSubmit={handleSubmit(async (v) => { setError(null); const j = await post("/api/auth/forgot-password", v); if (j.success) setSent(true); else setError(errText(j)); })} noValidate className="space-y-4">
      <Field label="Email" htmlFor="email" error={errors.email?.message}><Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} /></Field>
      {error && <p role="alert" className="text-sm text-sale">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send reset link"}</Button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const router = useRouter(); const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ password: string }>({ resolver: zodResolver(resetPasswordSchema.pick({ password: true })) });
  return (
    <form onSubmit={handleSubmit(async (v) => { setError(null); const j = await post("/api/auth/reset-password", { token, password: v.password }); if (j.success) { toast.success("Password updated. Sign in with your new password."); router.push("/login"); } else setError(j.error?.code === "BAD_REQUEST" || j.error?.code === "NOT_FOUND" ? "This reset link is invalid or has expired. Request a new one." : errText(j)); })} noValidate className="space-y-4">
      <Field label="New password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters"><Input id="password" type="password" autoComplete="new-password" aria-invalid={Boolean(errors.password)} {...register("password")} /></Field>
      {error && <p role="alert" className="text-sm text-sale">{error} <Link href="/forgot-password" className="underline">Request a new link</Link></p>}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Set new password"}</Button>
    </form>
  );
}
