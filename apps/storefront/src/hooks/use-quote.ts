"use client";
import { useEffect, useRef, useState } from "react";
import type { DeliveryDestination, Quote } from "@repo/shared";
import { useCart } from "@/stores/cart";
import { promoReasonKey } from "@/lib/api/errors";
import { useTranslations } from "next-intl";

/** Server-computed totals (POST /public/checkout/quote). The browser never calculates money. */
export function useQuote(deliveryOptionId?: string, destination?: DeliveryDestination) {
  const t = useTranslations("cart");
  const lines = useCart((s) => s.lines);
  const promoCode = useCart((s) => s.promoCode);
  const setPromo = useCart((s) => s.setPromo);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const seq = useRef(0);
  const key = `${lines.map((l) => `${l.variantId}:${l.quantity}`).join("|")}#${promoCode ?? ""}#${deliveryOptionId ?? ""}#${JSON.stringify(destination ?? null)}`;

  const run = async () => {
    if (!lines.length) { setQuote(null); return; }
    const id = ++seq.current; setLoading(true); setError(null);
    try {
      const res = await fetch("/api/checkout/quote", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines: lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })), promoCode, deliveryOptionId, destination }) });
      const json = await res.json(); if (id !== seq.current) return;
      if (json.success) { setQuote(json.data); setPromoError(null); }
      else if (json.error?.code === "PROMO_INVALID") { setPromoError(t(promoReasonKey(json.error.details) ?? "promoInvalid")); setPromo(undefined); }
      else setError(t("couldNotCalculate"));
    } catch { if (id === seq.current) setError(t("couldNotCalculateConnection")); }
    finally { if (id === seq.current) setLoading(false); }
  };
  useEffect(() => { const t = setTimeout(run, 200); return () => clearTimeout(t); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const blocking = quote?.lines.filter((l) => !l.ok) ?? [];
  return { quote, loading, error, promoError, clearPromoError: () => setPromoError(null), blocking, refetch: run };
}
