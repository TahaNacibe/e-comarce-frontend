"use client";
import { useEffect, useRef, useState } from "react";
import type { Quote } from "@repo/shared";
import { useCart } from "@/stores/cart";
import { promoReasonText } from "@/lib/api/errors";

/** Server-computed totals (POST /public/checkout/quote). The browser never calculates money. */
export function useQuote(deliveryOptionId?: string) {
  const lines = useCart((s) => s.lines);
  const promoCode = useCart((s) => s.promoCode);
  const setPromo = useCart((s) => s.setPromo);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const seq = useRef(0);
  const key = `${lines.map((l) => `${l.variantId}:${l.quantity}`).join("|")}#${promoCode ?? ""}#${deliveryOptionId ?? ""}`;

  const run = async () => {
    if (!lines.length) { setQuote(null); return; }
    const id = ++seq.current; setLoading(true); setError(null);
    try {
      const res = await fetch("/api/checkout/quote", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines: lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })), promoCode, deliveryOptionId }) });
      const json = await res.json(); if (id !== seq.current) return;
      if (json.success) { setQuote(json.data); setPromoError(null); }
      else if (json.error?.code === "PROMO_INVALID") { setPromoError(promoReasonText(json.error.details)); setPromo(undefined); }
      else setError(json.error?.message ?? "Couldn't calculate your total.");
    } catch { if (id === seq.current) setError("Couldn't calculate your total. Check your connection."); }
    finally { if (id === seq.current) setLoading(false); }
  };
  useEffect(() => { const t = setTimeout(run, 200); return () => clearTimeout(t); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const blocking = quote?.lines.filter((l) => !l.ok) ?? [];
  return { quote, loading, error, promoError, clearPromoError: () => setPromoError(null), blocking, refetch: run };
}
