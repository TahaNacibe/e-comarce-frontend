"use client";
import { createContext, useContext } from "react";
import { DEFAULT_CURRENCY, formatMoney, type CurrencyConfig } from "@repo/shared";

const Ctx = createContext<CurrencyConfig>(DEFAULT_CURRENCY);
export const CurrencyProvider = ({ currency, children }: { currency: CurrencyConfig; children: React.ReactNode }) => <Ctx.Provider value={currency}>{children}</Ctx.Provider>;
export const useMoney = () => { const c = useContext(Ctx); return (amount: number) => formatMoney(amount, c); };
export function Money({ amount, className }: { amount: number; className?: string }) {
  const fmt = useMoney();
  return <span className={className}>{fmt(amount)}</span>;
}
