"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CartLineRow } from "./cart-line-row";
import { OrderSummary } from "./order-summary";
import { PromoBox } from "./promo-box";
import { useCart } from "@/stores/cart";
import { useQuote } from "@/hooks/use-quote";
import { useHasHydrated } from "@/hooks/use-has-hydrated";
import { useCartValidation } from "@/hooks/use-cart-validation";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

export function CartPage() {
  const t = useTranslations("cart");
  const hydrated = useHasHydrated(); const lines = useCart((s) => s.lines); const clear = useCart((s) => s.clear);
  const { lines: validatedLines } = useCartValidation(hydrated);
  const { quote, loading, error, promoError, clearPromoError, blocking } = useQuote();
  if (!hydrated) return <div className="grid gap-8 lg:grid-cols-[1fr_380px]"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>;
  if (!lines.length) return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-tile px-6 py-20 text-center"><span className="grid size-14 place-items-center rounded-full bg-background"><ShoppingBag className="size-6 text-muted-foreground" /></span>
      <h2 className="text-xl font-semibold">{t("emptyPage")}</h2><p className="text-sm text-muted-foreground">{t("emptyPageHint")}</p><Link href="/products" className={buttonVariants({ className: "mt-2" })}>{t("continueShopping")}</Link></div>
  );
  const blocked = blocking.length > 0;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <div>
        <ul className="divide-y border-y">{lines.map((l) => <CartLineRow key={l.variantId} line={l} quoteLine={validatedLines?.find((q) => q.variantId === l.variantId)} />)}</ul>
        <button type="button" onClick={clear} className="mt-4 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">{t("clearCart")}</button>
      </div>
      <aside className="space-y-5 rounded-3xl bg-tile p-6 lg:sticky lg:top-24" aria-label={t("orderSummary")}>
        <h2 className="text-lg font-semibold">{t("orderSummary")}</h2>
        <PromoBox externalError={promoError} onClearError={clearPromoError} />
        <OrderSummary quote={quote} loading={loading} shippingNote={t("calculatedAtCheckout")} />
        {error && <p role="alert" className="text-xs text-sale">{error}</p>}
        {blocked && <p role="alert" className="text-sm text-sale">{t("someItemsUnavailable")}</p>}
        <Link href="/checkout" aria-disabled={blocked} className={cn(buttonVariants({ size: "lg" }), "w-full", blocked && "pointer-events-none opacity-50")}>{t("proceedToCheckout")}</Link>
        <Link href="/products" className="block text-center text-sm underline underline-offset-4">{t("continueShopping")}</Link>
      </aside>
    </div>
  );
}
