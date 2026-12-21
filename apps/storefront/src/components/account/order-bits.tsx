"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Order, OrderStatus } from "@repo/shared";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cancelOrder } from "@/app/account/actions";
import { useCart } from "@/stores/cart";
import { useUI } from "@/stores/ui";

export const STATUS_LABEL: Record<OrderStatus, string> = { PENDING: "Pending", CONFIRMED: "Confirmed", PROCESSING: "Processing", SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled", RETURNED: "Returned" };
const TONE: Record<OrderStatus, "neutral" | "warning" | "success" | "danger" | "dark"> = { PENDING: "warning", CONFIRMED: "neutral", PROCESSING: "neutral", SHIPPED: "dark", DELIVERED: "success", CANCELLED: "danger", RETURNED: "danger" };
export const StatusBadge = ({ status }: { status: OrderStatus }) => <Badge tone={TONE[status]}>{STATUS_LABEL[status]}</Badge>;

export function CancelOrderButton({ id }: { id: string }) {
  const [pending, start] = useTransition(); const router = useRouter();
  return <Button variant="outline" disabled={pending} onClick={() => { if (!window.confirm("Cancel this order? This can't be undone.")) return; start(async () => { const r = await cancelOrder(id); if (r.ok) { toast.success("Order cancelled"); router.refresh(); } else toast.error(r.error); }); }}>{pending ? "Cancelling…" : "Cancel order"}</Button>;
}

/** Re-adds an order's items using the current stock/prices from the server on the next cart validation. */
export function ReorderButton({ order }: { order: Order }) {
  const add = useCart((s) => s.add); const open = useUI((s) => s.setCartOpen);
  return <Button onClick={() => { order.items.forEach((i) => add({ productId: i.productId, variantId: i.variantId, quantity: i.quantity, snapshot: { title: i.title, slug: i.productId, image: i.image, options: i.options, unitPrice: i.unitPrice, maxQty: 20 } })); toast.success("Items added to your cart"); open(true); }}>Order again</Button>;
}
