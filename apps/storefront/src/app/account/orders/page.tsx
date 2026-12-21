import type { Metadata } from "next";
import Link from "next/link";
import { getMyOrders } from "@/lib/api/endpoints";
import { requireUser } from "@/lib/auth/session";
import { first, formatDate, toQueryString, type SearchParamsInput } from "@/lib/utils";
import { OrderStatus } from "@repo/shared";
import { EmptyState } from "@/components/common/state";
import { Money } from "@/components/common/currency";
import { Img } from "@/components/common/image";
import { Pagination } from "@/components/catalog/pagination";
import { StatusBadge, STATUS_LABEL } from "@/components/account/order-bits";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };
const TABS = [{ value: "", label: "All" }, { value: "PENDING", label: "Pending" }, { value: "SHIPPED", label: "Shipped" }, { value: "DELIVERED", label: "Delivered" }, { value: "CANCELLED", label: "Cancelled" }];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<SearchParamsInput> }) {
  await requireUser("/account/orders");
  const sp = await searchParams; const raw = first(sp.status) ?? ""; const status = (OrderStatus as readonly string[]).includes(raw) ? raw : "";
  const page = Math.max(1, Number(first(sp.page)) || 1);
  const { data: orders, meta } = await getMyOrders({ status: status || undefined, page, limit: 10, sort: "createdAt:desc" });
  return (
    <section aria-labelledby="h"><h2 id="h" className="mb-5 text-xl font-semibold">Your orders</h2>
      <nav aria-label="Filter by status" className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">{TABS.map((t) => <Link key={t.value} href={`/account/orders${toQueryString({ status: t.value || undefined })}`} aria-current={status === t.value} className={cn("inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-medium", status === t.value ? "bg-primary text-primary-foreground" : "bg-tile hover:bg-muted")}>{t.label}</Link>)}</nav>
      {!orders.length ? <EmptyState title={status ? `No ${STATUS_LABEL[status as OrderStatus].toLowerCase()} orders` : "No orders yet"} text="When you place an order it will show up here." action={{ label: "Start shopping", href: "/products" }} /> : (
        <ul className="space-y-4">{orders.map((o) => (
          <li key={o.id}><Link href={`/account/orders/${o.id}`} className="block rounded-2xl bg-tile p-5 transition hover:bg-muted">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold">{o.number}</p><p className="text-sm text-muted-foreground">Placed {formatDate(o.createdAt)}</p></div><div className="flex items-center gap-4"><StatusBadge status={o.status} /><Money amount={o.total} className="font-semibold" /></div></div>
            <div className="mt-4 flex gap-2">{o.items.slice(0, 5).map((i) => <span key={i.variantId} className="relative size-14 overflow-hidden rounded-lg"><Img image={i.image} fill sizes="56px" alt={i.title} /></span>)}{o.items.length > 5 && <span className="grid size-14 place-items-center rounded-lg bg-background text-sm">+{o.items.length - 5}</span>}</div>
          </Link></li>))}</ul>)}
      {meta && <Pagination meta={meta} hrefFor={(p) => `/account/orders${toQueryString({ status: status || undefined, page: p > 1 ? p : undefined })}`} />}
    </section>
  );
}
