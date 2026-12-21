"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Banknote, Check } from "lucide-react";
import { addressSchema, type Address, type AddressInput, type DeliveryOption } from "@repo/shared";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Money } from "@/components/common/currency";
import { Img } from "@/components/common/image";
import { AddressFields } from "./address-fields";
import { OrderSummary } from "./order-summary";
import { PromoBox } from "./promo-box";
import { useCart } from "@/stores/cart";
import { useQuote } from "@/hooks/use-quote";
import { useHasHydrated } from "@/hooks/use-has-hydrated";
import { useCartValidation } from "@/hooks/use-cart-validation";
import { cn } from "@/lib/utils";

const card = (on: boolean) => cn("flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors", on ? "border-foreground bg-tile" : "hover:bg-tile/60");

export function CheckoutForm({ addresses, delivery, defaultName }: { addresses: Address[]; delivery: DeliveryOption[]; defaultName?: string }) {
  const router = useRouter(); const hydrated = useHasHydrated();
  const lines = useCart((s) => s.lines); const promoCode = useCart((s) => s.promoCode); const clear = useCart((s) => s.clear);
  const options = delivery.filter((d) => d.isActive).sort((a, b) => a.order - b.order);
  const [addressId, setAddressId] = useState<string>(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? "new");
  const [deliveryId, setDeliveryId] = useState<string | undefined>(options[0]?.id);
  const [note, setNote] = useState(""); const [saveAddress, setSaveAddress] = useState(true); const [submitting, setSubmitting] = useState(false); const [formError, setFormError] = useState<string | null>(null);
  const { quote, loading, promoError, clearPromoError, blocking, refetch } = useQuote(deliveryId);
  const { refetch: revalidateCart } = useCartValidation(false);
  const form = useForm<AddressInput>({ resolver: zodResolver(addressSchema), defaultValues: { fullName: defaultName ?? "", country: "" } });
  useEffect(() => { if (!deliveryId && options[0]) setDeliveryId(options[0].id); }, [deliveryId, options]);

  if (!hydrated) return null;
  if (!lines.length) return (<div className="rounded-3xl bg-tile px-6 py-16 text-center"><h2 className="text-xl font-semibold">Your cart is empty</h2><Link href="/products" className={buttonVariants({ className: "mt-4" })}>Browse products</Link></div>);

  const place = async () => {
    setFormError(null);
    let shippingAddress: Omit<AddressInput, "isDefault" | "label"> & { label?: string };
    if (addressId === "new") { if (!(await form.trigger())) { document.getElementById("addr-fullName")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; } const { isDefault: _d, ...v } = form.getValues(); shippingAddress = v; }
    else { const a = addresses.find((x) => x.id === addressId); if (!a) return; const { id: _i, isDefault: _d, ...v } = a; shippingAddress = v; }
    if (options.length && !deliveryId) { setFormError("Choose a delivery option."); return; }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
        lines: lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })), promoCode, deliveryOptionId: deliveryId, paymentMethod: "COD",
        shippingAddress, saveAddress: addressId === "new" ? saveAddress : false, customerNote: note.trim() || undefined }) });
      const json = await res.json();
      if (json.success) { clear(); router.push(`/checkout/success?id=${encodeURIComponent(json.data.id)}`); return; }
      const code = json.error?.code;
      if (code === "OUT_OF_STOCK") { setFormError("Some items just went out of stock. We've updated your cart, review it and try again."); void revalidateCart(); void refetch(); }
      else if (code === "PROMO_INVALID") { setFormError("Your promo code is no longer valid and was removed."); useCart.getState().setPromo(undefined); }
      else if (code === "UNAUTHENTICATED" || code === "TOKEN_EXPIRED") { router.push("/login?next=/checkout"); }
      else if (code === "RATE_LIMITED" || code === "TIMED_OUT") setFormError(json.error.message);
      else setFormError(json.error?.message ?? "We couldn't place your order. Try again.");
    } catch { setFormError("We couldn't reach the store. Check your connection and try again."); }
    finally { setSubmitting(false); }
  };

  const blocked = blocking.length > 0;
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_400px]">
      <div className="space-y-10">
        <section aria-labelledby="ship"><h2 id="ship" className="mb-4 text-lg font-semibold">Shipping address</h2>
          <div className="space-y-3" role="radiogroup" aria-labelledby="ship">
            {addresses.map((a) => (
              <label key={a.id} className={card(addressId === a.id)}><input type="radio" name="address" className="mt-1 accent-[hsl(var(--primary))]" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
                <span className="text-sm"><span className="block font-medium">{a.label ?? a.fullName}{a.isDefault && <span className="ml-2 text-xs text-muted-foreground">Default</span>}</span>
                  <span className="text-muted-foreground">{a.fullName}, {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}{a.postalCode ? ` ${a.postalCode}` : ""}, {a.country} · {a.phone}</span></span></label>
            ))}
            <label className={card(addressId === "new")}><input type="radio" name="address" className="mt-1 accent-[hsl(var(--primary))]" checked={addressId === "new"} onChange={() => setAddressId("new")} /><span className="text-sm font-medium">Use a new address</span></label>
          </div>
          {addressId === "new" && (
            <div className="mt-5 space-y-4"><AddressFields register={form.register} errors={form.formState.errors} />
              <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="size-4 accent-[hsl(var(--primary))]" />Save this address for next time</label></div>
          )}
        </section>

        {options.length > 0 && (
          <section aria-labelledby="del"><h2 id="del" className="mb-4 text-lg font-semibold">Delivery</h2>
            <div className="space-y-3" role="radiogroup" aria-labelledby="del">
              {options.map((o) => (
                <label key={o.id} className={card(deliveryId === o.id)}><input type="radio" name="delivery" className="mt-1 accent-[hsl(var(--primary))]" checked={deliveryId === o.id} onChange={() => setDeliveryId(o.id)} />
                  <span className="flex flex-1 items-start justify-between gap-4 text-sm"><span><span className="block font-medium">{o.name}</span>
                    <span className="text-muted-foreground">{o.description}{o.estimatedDaysMin ? ` · ${o.estimatedDaysMin}${o.estimatedDaysMax && o.estimatedDaysMax !== o.estimatedDaysMin ? `–${o.estimatedDaysMax}` : ""} days` : ""}</span></span>
                    <span className="font-medium">{o.price === 0 ? "Free" : <Money amount={o.price} />}</span></span></label>
              ))}
            </div></section>
        )}

        <section aria-labelledby="pay"><h2 id="pay" className="mb-4 text-lg font-semibold">Payment</h2>
          <div className="flex items-start gap-3 rounded-2xl border border-foreground bg-tile p-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-background"><Banknote className="size-4" /></span>
            <div className="flex-1 text-sm"><p className="font-medium">Cash on delivery</p><p className="text-muted-foreground">Pay in cash when your order arrives.</p></div><Check className="size-5" aria-label="Selected" /></div></section>

        <section><label htmlFor="note" className="mb-2 block text-sm font-semibold">Order note (optional)</label><Textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Delivery instructions, gift message…" /></section>
      </div>

      <aside className="space-y-5 rounded-3xl bg-tile p-6 lg:sticky lg:top-24" aria-label="Order summary">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <ul className="max-h-60 space-y-3 overflow-y-auto">
          {lines.map((l) => (<li key={l.variantId} className="flex items-center gap-3"><span className="relative size-14 shrink-0 overflow-hidden rounded-lg"><Img image={l.snapshot.image} fill sizes="56px" alt="" /><span className="absolute -right-0 -top-0 grid min-w-5 place-items-center rounded-bl-lg bg-primary px-1 text-[11px] text-primary-foreground">{l.quantity}</span></span>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{l.snapshot.title}</span><span className="block truncate text-xs text-muted-foreground">{Object.values(l.snapshot.options).join(" / ")}</span></span>
            <Money amount={l.snapshot.unitPrice * l.quantity} className="text-sm" /></li>))}
        </ul>
        <PromoBox externalError={promoError} onClearError={clearPromoError} />
        <OrderSummary quote={quote} loading={loading} />
        {blocked && <p role="alert" className="text-sm text-sale">Some items aren't available in your chosen quantity. <Link href="/cart" className="underline">Review your cart</Link>.</p>}
        {formError && <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{formError}</p>}
        <Button size="lg" className="w-full" onClick={place} disabled={submitting || loading || blocked || !quote}>{submitting ? "Placing order…" : "Place order"}</Button>
        <p className="text-center text-xs text-muted-foreground">By placing your order you agree to pay on delivery.</p>
      </aside>
    </div>
  );
}
