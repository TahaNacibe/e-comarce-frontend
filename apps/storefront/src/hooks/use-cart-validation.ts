"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { QuoteLine } from "@repo/shared";
import { useCart } from "@/stores/cart";
import { parseCartValidationLines } from "@/lib/cart-validation";
import { useTranslations } from "next-intl";

type State = { lines: QuoteLine[] | null; loading: boolean; error: string | null };

/** Server truth for the cart (POST /public/cart/validate). Syncs prices/stock back into the local snapshot. */
export function useCartValidation(enabled: boolean) {
  const t = useTranslations("cart");
  const lines = useCart((s) => s.lines);
  const patch = useCart((s) => s.patchSnapshot);
  const [state, setState] = useState<State>({ lines: null, loading: false, error: null });
  const seq = useRef(0);
  const key = lines.map((l) => `${l.variantId}:${l.quantity}`).join("|");

  const run = useCallback(async () => {
    const current = useCart.getState().lines;
    if (current.length === 0) { setState({ lines: null, loading: false, error: null }); return; }
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await fetch("/api/cart/validate", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines: current.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })) }),
      });
      const json = await res.json();
      if (id !== seq.current) return;
      if (!json.success) { setState({ lines: null, loading: false, error: t("couldNotCheckCart") }); return; }
      const validatedLines = parseCartValidationLines(json.data);
      for (const l of validatedLines) {
        const local = current.find((c) => c.variantId === l.variantId);
        if (local && (local.snapshot.unitPrice !== l.unitPrice || local.snapshot.maxQty !== Math.max(1, l.available))) {
          patch(l.variantId, { unitPrice: l.unitPrice, maxQty: Math.max(1, l.available) });
        }
      }
      setState({ lines: validatedLines, loading: false, error: null });
    } catch {
      if (id === seq.current) setState({ lines: null, loading: false, error: t("couldNotCheckCartConnection") });
    }
  }, [patch, t]);

  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(run, 250);
    return () => clearTimeout(t);
  }, [enabled, key, run]);

  const issues = state.lines?.filter((l) => !l.ok) ?? [];
  return { ...state, issues, hasBlockingIssue: issues.length > 0, refetch: run };
}
