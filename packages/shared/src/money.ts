import type { Money } from "./types";

export interface CurrencyConfig { code: string; symbol: string; position: "BEFORE" | "AFTER"; decimals: number }

export const DEFAULT_CURRENCY: CurrencyConfig = { code: "USD", symbol: "$", position: "BEFORE", decimals: 2 };

/** Formats integer minor units. UI only. */
export function formatMoney(amount: Money, currency: CurrencyConfig = DEFAULT_CURRENCY): string {
  const factor = 10 ** currency.decimals;
  const value = (amount / factor).toLocaleString("en-US", {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  });
  return currency.position === "BEFORE" ? `${currency.symbol}${value}` : `${value} ${currency.symbol}`;
}

export function percentOff(original: Money, current: Money): number {
  if (original <= 0 || current >= original) return 0;
  return Math.round(((original - current) / original) * 100);
}
