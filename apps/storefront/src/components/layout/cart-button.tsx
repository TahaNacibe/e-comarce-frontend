"use client";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart, selectCount } from "@/stores/cart";
import { useUI } from "@/stores/ui";
import { useHasHydrated } from "@/hooks/use-has-hydrated";

export function CartButton() {
  const setOpen = useUI((s) => s.setCartOpen);
  const count = useCart(selectCount);
  const hydrated = useHasHydrated();
  return (
    <Button variant="ghost" size="icon" className="relative" aria-label={hydrated && count ? `Open cart, ${count} items` : "Open cart"} onClick={() => setOpen(true)}>
      <ShoppingBag />
      {hydrated && count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-[18px] text-primary-foreground">{count > 99 ? "99+" : count}</span>
      )}
    </Button>
  );
}
