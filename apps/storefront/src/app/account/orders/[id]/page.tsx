import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import type { OrderStatus } from "@repo/shared";
import { getMyOrder } from "@/lib/api/endpoints";
import { requireUser } from "@/lib/auth/session";
import { ApiError } from "@/lib/api/errors";
import { formatDate } from "@/lib/utils";
import { Money } from "@/components/common/currency";
import { Img } from "@/components/common/image";
import { CancelOrderButton, ReorderButton, STATUS_LABEL, StatusBadge } from "@/components/account/order-bits";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Order details" };
const FLOW: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; await requireUser(`/account/orders/${id}`);
  const o = await getMyOrder(id).catch((e) => { if (e instanceof ApiError && e.code === "NOT_FOUND") notFound(); throw e; });
  const idx = FLOW.indexOf(o.status); const ended = o.status === "CANCELLED" || o.status === "RETURNED";
  const at = (s: OrderStatus) => o.statusHistory.find((h) => h.status === s)?.at;
  const a = o.shippingAddress;
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><Link href="/account/orders" className="text-sm text-muted-foreground underline underline-offset-4">All orders</Link><h2 className="mt-1 text-2xl font-semibold">{o.number}</h2><p className="text-sm text-muted-foreground">Placed {formatDate(o.createdAt)}</p></div>
        <div className="flex flex-wrap items-center gap-3"><StatusBadge status={o.status} />{o.status === "PENDING" && <CancelOrderButton id={o.id} />}<ReorderButton order={o} /></div></div>

      {ended ? <p className="rounded-2xl bg-sale/10 p-4 text-sm text-sale">This order was {STATUS_LABEL[o.status].toLowerCase()} on {formatDate(at(o.status) ?? o.updatedAt)}.</p> : (
        <ol className="grid gap-4 rounded-2xl bg-tile p-6 sm:grid-cols-5" aria-label="Order progress">
          {FLOW.map((s, i) => { const done = i <= idx; return (
            <li key={s} className="flex items-center gap-3 sm:flex-col sm:items-start" aria-current={i === idx ? "step" : undefined}>
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs", done ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground")}>{done ? <Check className="size-4" /> : i + 1}</span>
              <span className="text-sm"><span className={cn("block font-medium", !done && "text-muted-foreground")}>{STATUS_LABEL[s]}</span>{at(s) && <span className="text-xs text-muted-foreground">{formatDate(at(s)!)}</span>}</span></li>); })}
        </ol>)}

      <section aria-labelledby="it"><h3 id="it" className="mb-3 font-semibold">Items</h3>
        <ul className="divide-y rounded-2xl bg-tile px-5">{o.items.map((i) => (<li key={i.variantId} className="flex items-center gap-4 py-4"><span className="relative size-16 shrink-0 overflow-hidden rounded-xl"><Img image={i.image} fill sizes="64px" alt="" /></span>
          <span className="min-w-0 flex-1 text-sm"><span className="block font-medium">{i.title}</span><span className="text-muted-foreground">{Object.entries(i.options).map(([k, v]) => `${k}: ${v}`).join(" · ")}</span><span className="block text-muted-foreground">{i.quantity} × <Money amount={i.unitPrice} /></span></span><Money amount={i.lineTotal} className="text-sm font-medium" /></li>))}</ul></section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl bg-tile p-5 text-sm" aria-labelledby="sa"><h3 id="sa" className="mb-2 font-semibold">Shipping to</h3><p>{a.fullName}</p><p className="text-muted-foreground">{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}{a.region ? `, ${a.region}` : ""} {a.postalCode}<br />{a.country}<br />{a.phone}</p>{o.customerNote && <p className="mt-3 text-muted-foreground">Note: {o.customerNote}</p>}</section>
        <section className="rounded-2xl bg-tile p-5 text-sm" aria-labelledby="sm"><h3 id="sm" className="mb-3 font-semibold">Summary</h3>
          <dl className="space-y-2"><div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd><Money amount={o.subtotal} /></dd></div>
            {o.offerDiscount > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Offers</dt><dd className="text-success">−<Money amount={o.offerDiscount} /></dd></div>}
            {o.promoDiscount > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Promo {o.promoCode}</dt><dd className="text-success">−<Money amount={o.promoDiscount} /></dd></div>}
            <div className="flex justify-between"><dt className="text-muted-foreground">Delivery{o.delivery ? ` (${o.delivery.name})` : ""}</dt><dd>{o.shippingFee ? <Money amount={o.shippingFee} /> : "Free"}</dd></div>
            <div className="flex justify-between border-t pt-3 text-base font-semibold"><dt>Total</dt><dd><Money amount={o.total} /></dd></div></dl>
          <p className="mt-3 text-muted-foreground">Payment: cash on delivery · {o.paymentStatus === "PAID" ? "Paid" : "Unpaid"}</p></section>
      </div>
    </div>
  );
}
