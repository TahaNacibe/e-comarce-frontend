"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ID, ImageAsset, Money } from "@repo/shared";

export interface CartSnapshot { title: string; slug: string; image: ImageAsset; options: Record<string, string>; unitPrice: Money; maxQty: number }
export interface CartLine { productId: ID; variantId: ID; quantity: number; snapshot: CartSnapshot }

interface CartState {
  lines: CartLine[];
  promoCode?: string;
  deliveryOptionId?: string;
  add: (line: Omit<CartLine, "quantity"> & { quantity?: number }) => void;
  setQty: (variantId: ID, quantity: number) => void;
  remove: (variantId: ID) => void;
  clear: () => void;
  setPromo: (code?: string) => void;
  setDelivery: (id?: string) => void;
  patchSnapshot: (variantId: ID, patch: Partial<CartSnapshot>) => void;
}

const clamp = (q: number, max: number) => Math.max(1, Math.min(q, Math.max(1, max), 99));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: ({ quantity = 1, ...line }) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variantId === line.variantId);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.variantId === line.variantId
                  ? { ...l, snapshot: line.snapshot, quantity: clamp(l.quantity + quantity, line.snapshot.maxQty) }
                  : l,
              ),
            };
          }
          return { lines: [...s.lines, { ...line, quantity: clamp(quantity, line.snapshot.maxQty) }] };
        }),
      setQty: (variantId, quantity) =>
        set((s) => ({ lines: s.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: clamp(quantity, l.snapshot.maxQty) } : l)) })),
      remove: (variantId) => set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      clear: () => set({ lines: [], promoCode: undefined }),
      setPromo: (promoCode) => set({ promoCode }),
      setDelivery: (deliveryOptionId) => set({ deliveryOptionId }),
      patchSnapshot: (variantId, patch) =>
        set((s) => ({ lines: s.lines.map((l) => (l.variantId === variantId ? { ...l, snapshot: { ...l.snapshot, ...patch } } : l)) })),
    }),
    {
      name: "cart:v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines, promoCode: s.promoCode, deliveryOptionId: s.deliveryOptionId }),
      migrate: (persisted) => persisted as CartState,
    },
  ),
);

export const selectCount = (s: CartState) => s.lines.reduce((n, l) => n + l.quantity, 0);
export const selectSubtotal = (s: CartState) => s.lines.reduce((n, l) => n + l.quantity * l.snapshot.unitPrice, 0);
