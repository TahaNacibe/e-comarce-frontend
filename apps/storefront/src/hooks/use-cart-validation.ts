"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Quote } from "@repo/shared";
import { useCart } from "@/stores/cart";

type State = { quote: Quote | null; loading: boolean; error: string | null };

/** Server truth for the cart (POST /public/cart/validate). Syncs prices/stock back into the local snapshot. */
export function useCartValidation(enabled: boolean) {
  const lines = useCart((s) => s.lines);
  const patch = useCart((s) => s.patchSnapshot);
  const [state, setState] = useState<State>({ quote: null, loading: false, error: null });
  const seq = useRef(0);
  const key = lines.map((l) => `${l.variantId}:${l.quantity}`).join("|");

  const run = useCallback(async () => {
    const current = useCart.getState().lines;
    if (current.length === 0) { setState({ quote: null, loading: false, error: null }); return; }
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await fetch("/api/cart/validate", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines: current.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })) }),
      });
      const json = await res.json();
      if (id !== seq.current) return;
      if (!json.success) { setState({ quote: null, loading: false, error: json.error?.message ?? "Couldn't check your cart." }); return; }
      const quote = json.data as Quote;
      for (const l of quote.lines) {
        const local = current.find((c) => c.variantId === l.variantId);
        if (local && (local.snapshot.unitPrice !== l.unitPrice || local.snapshot.maxQty !== Math.max(1, l.available))) {
          patch(l.variantId, { unitPrice: l.unitPrice, maxQty: Math.max(1, l.available) });
        }
      }
      setState({ quote, loading: false, error: null });
    } catch {
      if (id === seq.current) setState({ quote: null, loading: false, error: "Couldn't check your cart. Check your connection." });
    }
  }, [patch]);

  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(run, 250);
    return () => clearTimeout(t);
  }, [enabled, key, run]);

  const issues = state.quote?.lines.filter((l) => !l.ok) ?? [];
  return { ...state, issues, hasBlockingIssue: issues.length > 0, refetch: run };
}
