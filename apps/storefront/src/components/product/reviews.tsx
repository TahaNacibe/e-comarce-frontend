"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { reviewSchema, type Review, type ReviewInput } from "@repo/shared";
import { BadgeCheck } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { InitialsAvatar } from "@/components/common/avatar";
import { StarDisplay, StarInput } from "@/components/common/star-rating";
import { useSession } from "@/stores/session";
import { relativeDate } from "@/lib/utils";
import type { ReviewSummary } from "@/types/api";
import { useLocale, useTranslations } from "next-intl";

export function Summary({ summary }: { summary: ReviewSummary }) {
  const t = useTranslations("product");
  return (
    <div className="grid gap-6 rounded-2xl bg-tile p-6 sm:grid-cols-[auto_1fr] sm:items-center">
      <div className="text-center sm:px-6"><p className="text-5xl font-semibold tracking-tight">{summary.avg.toFixed(1)}</p><StarDisplay value={summary.avg} size={16} className="mt-2" /><p className="mt-1 text-sm text-muted-foreground">{t("reviews", { count: summary.count })}</p></div>
      <ul className="space-y-1.5" aria-label={t("ratingDistribution")}>
        {(["5", "4", "3", "2", "1"] as const).map((k) => {
          const n = summary.histogram[k]; const pct = summary.count ? Math.round((n / summary.count) * 100) : 0;
          return <li key={k} className="flex items-center gap-3 text-sm"><span className="w-10 shrink-0">{k} {t("star")}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-background"><div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} /></div><span className="w-8 text-right tabular-nums text-muted-foreground">{n}</span></li>;
        })}
      </ul>
    </div>
  );
}

function Item({ r }: { r: Review }) {
  const locale = useLocale();
  const t = useTranslations("product");
  return (
    <li className="flex gap-4 py-6">
      <InitialsAvatar name={r.authorName} size={40} />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="text-sm font-semibold">{r.authorName}</span>
          {r.verifiedPurchase && <span className="inline-flex items-center gap-1 text-xs text-success"><BadgeCheck className="size-3.5" />{t("verifiedPurchase")}</span>}
          <span className="text-xs text-muted-foreground">{relativeDate(r.createdAt, Date.now(), locale)}</span></div>
        <StarDisplay value={r.rating} />
        {r.title && <p className="text-sm font-medium">{r.title}</p>}
        <p className="text-sm text-muted-foreground">{r.body}</p>
      </div>
    </li>
  );
}

export function ReviewList({ slug, initial, hasNext }: { slug: string; initial: Review[]; hasNext: boolean }) {
  const t = useTranslations("product");
  const [items, setItems] = useState(initial); const [page, setPage] = useState(1); const [more, setMore] = useState(hasNext); const [loading, setLoading] = useState(false);
  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reviews/${slug}?page=${page + 1}`); const json = await res.json();
      if (!json.success) throw new Error();
      setItems((v) => [...v, ...json.data.items]); setPage((p) => p + 1); setMore(Boolean(json.meta?.hasNext));
    } catch { toast.error(t("loadReviewsError")); } finally { setLoading(false); }
  };
  if (!items.length) return <p className="py-8 text-sm text-muted-foreground">{t("noReviews")}</p>;
  return (<><ul className="divide-y">{items.map((r) => <Item key={r.id} r={r} />)}</ul>{more && <div className="pt-4 text-center"><Button variant="outline" onClick={load} disabled={loading}>{loading ? t("loadingReviews") : t("loadMoreReviews")}</Button></div>}</>);
}

export function ReviewForm({ slug, autoApprove, requirePurchase }: { slug: string; autoApprove: boolean; requirePurchase: boolean }) {
  const t = useTranslations("product");
  const user = useSession((s) => s.user); const ready = useSession((s) => s.ready);
  const [done, setDone] = useState(false);
  const { register, control, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ReviewInput>({ resolver: zodResolver(reviewSchema), defaultValues: { rating: 0, title: "", body: "" } });
  if (!ready) return null;
  if (!user) return <div className="rounded-2xl bg-tile p-6"><p className="font-medium">{t("shareExperience")}</p><p className="mt-1 text-sm text-muted-foreground">{t("signInToReview")}</p><Link href={`/login?next=${encodeURIComponent(`/products/${slug}#reviews`)}`} className={buttonVariants({ className: "mt-4" })}>{t("signIn")}</Link></div>;
  if (done) return <div role="status" className="rounded-2xl bg-tile p-6"><p className="font-medium">{t("thanksForReview")}</p><p className="mt-1 text-sm text-muted-foreground">{autoApprove ? t("reviewLive") : t("reviewPending")}</p></div>;
  const onSubmit = async (v: ReviewInput) => {
    const res = await fetch(`/api/reviews/${slug}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(v) }); const json = await res.json();
    if (json.success) { setDone(true); reset(); return; }
    if (json.error?.code === "FORBIDDEN" && requirePurchase) setError("root", { message: t("purchaseRequired") });
    else if (json.error?.code === "CONFLICT") setError("root", { message: t("alreadyReviewed") });
    else setError("root", { message: t("submitReviewError") });
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-2xl bg-tile p-6">
      <p className="font-medium">{t("writeReview")}</p>
      <Field label={t("yourRating")} error={errors.rating?.message}><Controller control={control} name="rating" render={({ field }) => <StarInput value={field.value} onChange={field.onChange} />} /></Field>
      <Field label={t("optionalTitle")} htmlFor="rv-title"><Input id="rv-title" className="bg-background" {...register("title")} /></Field>
      <Field label={t("review")} htmlFor="rv-body" error={errors.body?.message}><Textarea id="rv-body" aria-invalid={Boolean(errors.body)} className="bg-background" {...register("body")} /></Field>
      {errors.root && <p role="alert" className="text-sm text-sale">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? t("submittingReview") : t("submitReview")}</Button>
    </form>
  );
}
