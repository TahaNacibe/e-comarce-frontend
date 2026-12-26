"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Money } from "@/components/common/currency";
import { CartLineRow } from "@/components/checkout/cart-line-row";
import { useCart, selectSubtotal } from "@/stores/cart";
import { useUI } from "@/stores/ui";
import { useCartValidation } from "@/hooks/use-cart-validation";
import { useHasHydrated } from "@/hooks/use-has-hydrated";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

/** Quick cart. Opening it triggers server validation (prices, stock). */
export function CartDrawer() {
  const t = useTranslations("cart");
  const open = useUI((s) => s.cartOpen);
  const setOpen = useUI((s) => s.setCartOpen);
  const hydrated = useHasHydrated();
  const lines = useCart((s) => s.lines);
  const subtotal = useCart(selectSubtotal);
  const { lines: validatedLines, loading, error, hasBlockingIssue } = useCartValidation(open && hydrated);
  const total = validatedLines?.reduce((n, l) => n + l.lineTotal, 0) ?? subtotal;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent title={`${t("title")}${hydrated && lines.length ? ` (${lines.reduce((n, l) => n + l.quantity, 0)})` : ""}`} description={t("description")}>
        {!hydrated || lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-tile"><ShoppingBag className="size-6 text-muted-foreground" /></span>
            <p className="font-semibold">{t("empty")}</p>
            <p className="text-sm text-muted-foreground">{t("emptyHint")}</p>
            <SheetClose asChild><Link href="/products" className={buttonVariants({ className: "mt-2" })}>{t("browse")}</Link></SheetClose>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y overflow-y-auto px-5">
              {lines.map((l) => <CartLineRow key={l.variantId} line={l} compact quoteLine={validatedLines?.find((q) => q.variantId === l.variantId)} />)}
            </ul>
            <div className="space-y-3 border-t p-5">
              {error && <p role="alert" className="text-xs text-sale">{error}</p>}
              {hasBlockingIssue && <p role="alert" className="text-xs text-sale">{t("attention")}</p>}
              <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">{t("subtotal")}</span>{loading ? <Skeleton className="h-5 w-20" /> : <Money amount={total} className="text-base font-semibold" />}</div>
              <p className="text-xs text-muted-foreground">{t("checkoutHint")}</p>
              <SheetClose asChild>
                <Link href="/checkout" aria-disabled={hasBlockingIssue} className={cn(buttonVariants({ size: "lg" }), "w-full", hasBlockingIssue && "pointer-events-none opacity-50")}>{t("checkout")}</Link>
              </SheetClose>
              <SheetClose asChild><Link href="/cart" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}>{t("viewCart")}</Link></SheetClose>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
