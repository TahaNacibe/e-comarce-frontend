"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@repo/shared";
import { Gallery } from "./gallery";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Money } from "@/components/common/currency";
import { StarDisplay } from "@/components/common/star-rating";
import { WishlistButton } from "@/components/common/wishlist-button";
import { useCart } from "@/stores/cart";
import { useUI } from "@/stores/ui";
import { clampQuantity, defaultSelection, displayPrice, hasProperties, isComplete, isValueDisabled, maxQuantity, resolveVariant, stockState, type Selection } from "@/lib/variants";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

export function ProductView({ product, reviewCount }: { product: Product; reviewCount: number }) {
  const t = useTranslations("product");
  const router = useRouter();
  const add = useCart((s) => s.add);
  const setCartOpen = useUI((s) => s.setCartOpen);
  const [selection, setSelection] = useState<Selection>(() => defaultSelection(product));
  const [qty, setQty] = useState(1);
  const [showHint, setShowHint] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [ctaVisible, setCtaVisible] = useState(true);

  const variant = useMemo(() => resolveVariant(product, selection), [product, selection]);
  const complete = !hasProperties(product) || isComplete(product.properties, selection);
  const state = stockState(variant);
  const price = displayPrice(product, variant);
  const max = maxQuantity(variant);
  const missing = product.properties.find((p) => !selection[p.name]);
  const canBuy = complete && state.kind !== "OUT";
  const images = useMemo(() => {
    const all = [product.mainImage, ...product.images];
    if (variant?.image && !all.some((i) => i.url === variant.image!.url)) all.unshift(variant.image);
    return all;
  }, [product, variant]);

  useEffect(() => setQty((q) => clampQuantity(q, variant) || 1), [variant]);
  useEffect(() => {
    const el = ctaRef.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setCtaVisible(Boolean(e?.isIntersecting)), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, []);

  const pick = (name: string, value: string) => { setSelection((s) => ({ ...s, [name]: s[name] === value ? "" : value })); setShowHint(false); };

  const addToCart = (): boolean => {
    if (!complete || !variant) { setShowHint(true); return false; }
    if (state.kind === "OUT") return false;
    add({
      productId: product.id, variantId: variant.id, quantity: qty,
      snapshot: { title: product.title, slug: product.slug, image: variant.image ?? product.mainImage, options: variant.options, unitPrice: price.current, maxQty: Math.max(1, max) },
    });
    return true;
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      <Gallery images={images} jumpTo={variant?.image?.url} title={product.title} />
      <div className="lg:py-2">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {product.brand && <span className="font-medium text-foreground">{product.brand}</span>}
          {product.discountPercent ? <Badge tone="sale">-{product.discountPercent}%</Badge> : null}
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{product.title}</h1>
        {product.ratingCount > 0 && (
          <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm"><StarDisplay value={product.ratingAvg} size={16} /><span className="text-muted-foreground underline-offset-4 hover:underline">{product.ratingAvg.toFixed(1)} · {t("reviews", { count: reviewCount || product.ratingCount })}</span></a>
        )}
        <p className="mt-5 flex flex-wrap items-baseline gap-3" aria-live="polite">
          {price.range && !variant ? <span className="text-2xl font-semibold"><Money amount={price.range[0]} /> – <Money amount={price.range[1]} /></span>
            : <span className={cn("text-3xl font-semibold", price.original && "text-sale")}><Money amount={price.current} /></span>}
          {price.original && <Money amount={price.original} className="text-lg text-muted-foreground line-through" />}
        </p>

        <div className="mt-7 space-y-6">
          {product.properties.map((prop) => (
            <fieldset key={prop.name}>
              <legend className="mb-3 text-sm"><span className="font-semibold">{prop.name}</span>{selection[prop.name] && <span className="ml-2 text-muted-foreground">{selection[prop.name]}</span>}</legend>
              <div className="flex flex-wrap gap-2.5">
                {prop.values.map((v) => {
                  const on = selection[prop.name] === v.value; const disabled = isValueDisabled(product, prop.name, v.value, selection);
                  return prop.type === "COLOR" ? (
                    <button key={v.value} type="button" aria-pressed={on} aria-label={disabled ? t("colorUnavailable", { color: v.value }) : v.value} title={v.value} onClick={() => pick(prop.name, v.value)}
                      className={cn("relative size-10 rounded-full border-2 p-0.5", on ? "border-foreground" : "border-transparent", disabled && "opacity-40")}>
                      <span className="block size-full rounded-full border border-black/10" style={{ backgroundColor: v.hex }} />
                      {disabled && <span aria-hidden className="absolute inset-x-1 top-1/2 h-px -rotate-45 bg-foreground/70" />}
                    </button>
                  ) : (
                    <button key={v.value} type="button" aria-pressed={on} aria-disabled={disabled} onClick={() => !disabled && pick(prop.name, v.value)}
                      className={cn("h-11 min-w-12 rounded-full border px-4 text-sm font-medium", on ? "border-foreground bg-primary text-primary-foreground" : "hover:border-foreground", disabled && "cursor-not-allowed text-muted-foreground line-through opacity-50 hover:border-border")}>
                      {v.value}<span className="sr-only">{disabled ? ` (${t("unavailable")})` : ""}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <p className="mt-5 min-h-5 text-sm" role="status">
          {complete && state.kind === "OUT" && <span className="font-medium text-sale">{t("outOfStock")}</span>}
          {complete && state.kind === "LOW" && <span className="font-medium text-warning">{t("onlyLeft", { count: state.left })}</span>}
          {complete && state.kind === "MANY" && <span className="text-success">{t("manyAvailable")}</span>}
          {complete && state.kind === "IN_STOCK" && <span className="text-success">{t("inStock")}</span>}
          {showHint && !complete && <span className="font-medium text-sale">{t("chooseFirst", { option: missing?.name.toLowerCase() ?? t("options") })}</span>}
        </p>

        <div ref={ctaRef} className="mt-4 flex flex-wrap items-center gap-3">
          <div className="inline-flex h-12 items-center rounded-full border" role="group" aria-label={t("quantity")}>
            <button type="button" aria-label={t("decreaseQuantity")} disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-12 place-items-center rounded-full hover:bg-tile disabled:opacity-40"><Minus className="size-4" /></button>
            <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">{qty}</span>
            <button type="button" aria-label={t("increaseQuantity")} disabled={!canBuy || qty >= max} onClick={() => setQty((q) => Math.min(max, q + 1))} className="grid size-12 place-items-center rounded-full hover:bg-tile disabled:opacity-40"><Plus className="size-4" /></button>
          </div>
          <Button size="lg" className="min-w-0 flex-1" disabled={complete && state.kind === "OUT"} onClick={() => { if (addToCart()) { toast.success(t("addedToCart")); setCartOpen(true); } }}>
            <ShoppingBag />{complete && state.kind === "OUT" ? t("outOfStock") : t("addToCart")}
          </Button>
          <WishlistButton productId={product.id} title={product.title} className="size-12 border" />
        </div>
        <Button variant="outline" size="lg" className="mt-3 w-full" disabled={complete && state.kind === "OUT"} onClick={() => { if (addToCart()) router.push("/checkout"); }}>{t("buyNow")}</Button>
      </div>

      {!ctaVisible && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-background/95 p-3 backdrop-blur lg:hidden">
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{product.title}</p><Money amount={price.current} className="text-sm font-semibold" /></div>
          <Button disabled={complete && state.kind === "OUT"} onClick={() => { if (addToCart()) { toast.success(t("addedToCart")); setCartOpen(true); } else window.scrollTo({ top: ctaRef.current?.offsetTop ? ctaRef.current.offsetTop - 200 : 0, behavior: "smooth" }); }}>{complete && state.kind === "OUT" ? t("outOfStock") : complete ? t("addToCart") : t("selectOption", { option: missing?.name.toLowerCase() ?? t("options") })}</Button>
        </div>
      )}
    </div>
  );
}
