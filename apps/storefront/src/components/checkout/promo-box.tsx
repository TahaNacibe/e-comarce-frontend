"use client";
import { useState } from "react";
import { Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/stores/cart";
import { promoReasonText } from "@/lib/api/errors";

export function PromoBox({ externalError, onClearError }: { externalError?: string | null; onClearError?: () => void }) {
  const lines = useCart((s) => s.lines); const code = useCart((s) => s.promoCode); const setPromo = useCart((s) => s.setPromo);
  const [value, setValue] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  const apply = async (e: React.FormEvent) => {
    e.preventDefault(); const c = value.trim(); if (!c) return;
    setBusy(true); setError(null); onClearError?.();
    try {
      const res = await fetch("/api/promo/validate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: c, lines: lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })) }) });
      const json = await res.json();
      if (json.success) { setPromo(json.data.code); setValue(""); } else setError(json.error?.code === "PROMO_INVALID" ? promoReasonText(json.error.details) : json.error?.message ?? "Couldn't check that code.");
    } catch { setError("Couldn't check that code. Try again."); } finally { setBusy(false); }
  };
  const msg = error ?? externalError;
  return (
    <div>
      {code ? (
        <div className="flex items-center justify-between rounded-xl bg-success/10 px-4 py-2.5 text-sm"><span className="inline-flex items-center gap-2 font-medium text-success"><Tag className="size-4" />{code} applied</span>
          <button type="button" onClick={() => setPromo(undefined)} aria-label="Remove promo code" className="grid size-7 place-items-center rounded-full hover:bg-success/15"><X className="size-4" /></button></div>
      ) : (
        <form onSubmit={apply} className="flex gap-2" noValidate>
          <label htmlFor="promo" className="sr-only">Promo code</label>
          <Input id="promo" placeholder="Promo code" value={value} onChange={(e) => setValue(e.target.value.toUpperCase())} aria-invalid={Boolean(msg)} maxLength={40} autoComplete="off" />
          <Button type="submit" variant="outline" disabled={busy || !value.trim()}>{busy ? "Checking…" : "Apply"}</Button>
        </form>
      )}
      {msg && !code && <p role="alert" className="mt-1.5 text-xs text-sale">{msg}</p>}
    </div>
  );
}
