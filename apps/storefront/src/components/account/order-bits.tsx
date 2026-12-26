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
import { useTranslations } from "next-intl";

export const STATUS_KEY: Record<OrderStatus, "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "returned"> = {
  PENDING: "pending", CONFIRMED: "confirmed", PROCESSING: "processing", SHIPPED: "shipped", DELIVERED: "delivered", CANCELLED: "cancelled", RETURNED: "returned",
};
const TONE: Record<OrderStatus, "neutral" | "warning" | "success" | "danger" | "dark"> = { PENDING: "warning", CONFIRMED: "neutral", PROCESSING: "neutral", SHIPPED: "dark", DELIVERED: "success", CANCELLED: "danger", RETURNED: "danger" };
export const StatusBadge = ({ status }: { status: OrderStatus }) => {
  const t = useTranslations("account");
  return <Badge tone={TONE[status]}>{t(STATUS_KEY[status])}</Badge>;
};

export function CancelOrderButton({ id }: { id: string }) {
  const t = useTranslations("account");
  const [pending, start] = useTransition(); const router = useRouter();
  return <Button variant="outline" disabled={pending} onClick={() => { if (!window.confirm(t("cancelOrderConfirm"))) return; start(async () => { const r = await cancelOrder(id); if (r.ok) { toast.success(t("orderCancelled")); router.refresh(); } else toast.error(t("genericError")); }); }}>{pending ? t("cancelling") : t("cancelOrder")}</Button>;
}

/** Re-adds an order's items using the current stock/prices from the server on the next cart validation. */
export function ReorderButton({ order }: { order: Order }) {
  const t = useTranslations("account");
  const add = useCart((s) => s.add); const open = useUI((s) => s.setCartOpen);
  return <Button onClick={() => { order.items.forEach((i) => add({ productId: i.productId, variantId: i.variantId, quantity: i.quantity, snapshot: { title: i.title, slug: i.productId, image: i.image, options: i.options, unitPrice: i.unitPrice, maxQty: 20 } })); toast.success(t("itemsAdded")); open(true); }}>{t("orderAgain")}</Button>;
}
