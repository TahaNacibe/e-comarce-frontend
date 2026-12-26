"use client";
import type { Quote } from "@repo/shared";
import { Money } from "@/components/common/currency";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "next-intl";

export function OrderSummary({ quote, loading, shippingNote }: { quote: Quote | null; loading?: boolean; shippingNote?: string }) {
  const t = useTranslations("cart");
  if (!quote) return <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-5 w-full" />)}</div>;
  const row = "flex items-center justify-between text-sm";
  return (
    <dl className={`space-y-3 transition-opacity ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
      <div className={row}><dt className="text-muted-foreground">{t("subtotal")}</dt><dd><Money amount={quote.subtotal} /></dd></div>
      {quote.offerDiscount > 0 && <div className={row}><dt className="text-muted-foreground">{t("offers")}</dt><dd className="text-success">−<Money amount={quote.offerDiscount} /></dd></div>}
      {quote.promoDiscount > 0 && <div className={row}><dt className="text-muted-foreground">{t("promo", { code: quote.promo?.code ?? "" })}</dt><dd className="text-success">−<Money amount={quote.promoDiscount} /></dd></div>}
      <div className={row}><dt className="text-muted-foreground">{t("delivery")}</dt><dd>{shippingNote ?? (quote.shippingFee === 0 ? t("free") : <Money amount={quote.shippingFee} />)}</dd></div>
      <div className="flex items-center justify-between border-t pt-4 text-base font-semibold"><dt>{t("total")}</dt><dd><Money amount={quote.total} /></dd></div>
    </dl>
  );
}
