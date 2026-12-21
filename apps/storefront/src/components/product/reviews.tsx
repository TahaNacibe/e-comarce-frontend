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

export function Summary({ summary }: { summary: ReviewSummary }) {
  return (
    <div className="grid gap-6 rounded-2xl bg-tile p-6 sm:grid-cols-[auto_1fr] sm:items-center">
      <div className="text-center sm:px-6"><p className="text-5xl font-semibold tracking-tight">{summary.avg.toFixed(1)}</p><StarDisplay value={summary.avg} size={16} className="mt-2" /><p className="mt-1 text-sm text-muted-foreground">{summary.count} reviews</p></div>
      <ul className="space-y-1.5" aria-label="Rating distribution">
        {(["5", "4", "3", "2", "1"] as const).map((k) => {
          const n = summary.histogram[k]; const pct = summary.count ? Math.round((n / summary.count) * 100) : 0;
          return <li key={k} className="flex items-center gap-3 text-sm"><span className="w-10 shrink-0">{k} star</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-background"><div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} /></div><span className="w-8 text-right tabular-nums text-muted-foreground">{n}</span></li>;
        })}
      </ul>
    </div>
  );
}

function Item({ r }: { r: Review }) {
  return (
    <li className="flex gap-4 py-6">
      <InitialsAvatar name={r.authorName} size={40} />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="text-sm font-semibold">{r.authorName}</span>
          {r.verifiedPurchase && <span className="inline-flex items-center gap-1 text-xs text-success"><BadgeCheck className="size-3.5" />Verified purchase</span>}
          <span className="text-xs text-muted-foreground">{relativeDate(r.createdAt)}</span></div>
        <StarDisplay value={r.rating} />
        {r.title && <p className="text-sm font-medium">{r.title}</p>}
        <p className="text-sm text-muted-foreground">{r.body}</p>
      </div>
    </li>
  );
}

export function ReviewList({ slug, initial, hasNext }: { slug: string; initial: Review[]; hasNext: boolean }) {
  const [items, setItems] = useState(initial); const [page, setPage] = useState(1); const [more, setMore] = useState(hasNext); const [loading, setLoading] = useState(false);
  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reviews/${slug}?page=${page + 1}`); const json = await res.json();
      if (!json.success) throw new Error();
      setItems((v) => [...v, ...json.data.items]); setPage((p) => p + 1); setMore(Boolean(json.meta?.hasNext));
    } catch { toast.error("Couldn't load more reviews."); } finally { setLoading(false); }
  };
  if (!items.length) return <p className="py-8 text-sm text-muted-foreground">No reviews yet. Be the first to share your experience.</p>;
  return (<><ul className="divide-y">{items.map((r) => <Item key={r.id} r={r} />)}</ul>{more && <div className="pt-4 text-center"><Button variant="outline" onClick={load} disabled={loading}>{loading ? "Loading…" : "Load more reviews"}</Button></div>}</>);
}

export function ReviewForm({ slug, autoApprove, requirePurchase }: { slug: string; autoApprove: boolean; requirePurchase: boolean }) {
  const user = useSession((s) => s.user); const ready = useSession((s) => s.ready);
  const [done, setDone] = useState(false);
  const { register, control, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ReviewInput>({ resolver: zodResolver(reviewSchema), defaultValues: { rating: 0, title: "", body: "" } });
  if (!ready) return null;
  if (!user) return <div className="rounded-2xl bg-tile p-6"><p className="font-medium">Share your experience</p><p className="mt-1 text-sm text-muted-foreground">Sign in to write a review.</p><Link href={`/login?next=${encodeURIComponent(`/products/${slug}#reviews`)}`} className={buttonVariants({ className: "mt-4" })}>Sign in</Link></div>;
  if (done) return <div role="status" className="rounded-2xl bg-tile p-6"><p className="font-medium">Thanks for your review</p><p className="mt-1 text-sm text-muted-foreground">{autoApprove ? "It's now live on this page." : "It will appear once our team has approved it."}</p></div>;
  const onSubmit = async (v: ReviewInput) => {
    const res = await fetch(`/api/reviews/${slug}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(v) }); const json = await res.json();
    if (json.success) { setDone(true); reset(); return; }
    if (json.error?.code === "FORBIDDEN") setError("root", { message: requirePurchase ? "Only customers who bought this product can review it." : json.error.message });
    else if (json.error?.code === "CONFLICT") setError("root", { message: "You've already reviewed this product." });
    else setError("root", { message: json.error?.message ?? "Couldn't submit your review." });
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 rounded-2xl bg-tile p-6">
      <p className="font-medium">Write a review</p>
      <Field label="Your rating" error={errors.rating?.message}><Controller control={control} name="rating" render={({ field }) => <StarInput value={field.value} onChange={field.onChange} />} /></Field>
      <Field label="Title (optional)" htmlFor="rv-title"><Input id="rv-title" className="bg-background" {...register("title")} /></Field>
      <Field label="Review" htmlFor="rv-body" error={errors.body?.message}><Textarea id="rv-body" aria-invalid={Boolean(errors.body)} className="bg-background" {...register("body")} /></Field>
      {errors.root && <p role="alert" className="text-sm text-sale">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : "Submit review"}</Button>
    </form>
  );
}
