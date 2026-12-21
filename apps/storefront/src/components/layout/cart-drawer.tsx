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

/** Quick cart. Opening it triggers server validation (prices, stock). */
export function CartDrawer({ freeShippingFrom }: { freeShippingFrom?: number }) {
  const open = useUI((s) => s.cartOpen);
  const setOpen = useUI((s) => s.setCartOpen);
  const hydrated = useHasHydrated();
  const lines = useCart((s) => s.lines);
  const subtotal = useCart(selectSubtotal);
  const { quote, loading, error, hasBlockingIssue } = useCartValidation(open && hydrated);
  const total = quote?.lines.reduce((n, l) => n + l.lineTotal, 0) ?? subtotal;
  const remaining = freeShippingFrom ? Math.max(0, freeShippingFrom - total) : 0;
  const progress = freeShippingFrom ? Math.min(100, Math.round((total / freeShippingFrom) * 100)) : 0;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent title={`Your cart${hydrated && lines.length ? ` (${lines.reduce((n, l) => n + l.quantity, 0)})` : ""}`} description="Items in your cart">
        {!hydrated || lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-tile"><ShoppingBag className="size-6 text-muted-foreground" /></span>
            <p className="font-semibold">Your cart is empty</p>
            <p className="text-sm text-muted-foreground">Add something you like and it will show up here.</p>
            <SheetClose asChild><Link href="/products" className={buttonVariants({ className: "mt-2" })}>Browse products</Link></SheetClose>
          </div>
        ) : (
          <>
            {freeShippingFrom ? (
              <div className="border-b px-5 py-3">
                <p className="text-xs">{remaining > 0 ? <>Add <Money amount={remaining} className="font-semibold" /> more for free delivery</> : <span className="font-medium text-success">You've unlocked free delivery</span>}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free delivery">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            ) : null}
            <ul className="flex-1 divide-y overflow-y-auto px-5">
              {lines.map((l) => <CartLineRow key={l.variantId} line={l} compact quoteLine={quote?.lines.find((q) => q.variantId === l.variantId)} />)}
            </ul>
            <div className="space-y-3 border-t p-5">
              {error && <p role="alert" className="text-xs text-sale">{error}</p>}
              {hasBlockingIssue && <p role="alert" className="text-xs text-sale">Some items need attention before you can check out.</p>}
              <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Subtotal</span>{loading ? <Skeleton className="h-5 w-20" /> : <Money amount={total} className="text-base font-semibold" />}</div>
              <p className="text-xs text-muted-foreground">Shipping and promo codes are applied at checkout.</p>
              <SheetClose asChild>
                <Link href="/checkout" aria-disabled={hasBlockingIssue} className={cn(buttonVariants({ size: "lg" }), "w-full", hasBlockingIssue && "pointer-events-none opacity-50")}>Checkout</Link>
              </SheetClose>
              <SheetClose asChild><Link href="/cart" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}>View cart</Link></SheetClose>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
