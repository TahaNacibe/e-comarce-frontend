"use client";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import type { CurrencyConfig, SiteSettings } from "@repo/shared";
import { CurrencyProvider } from "./currency";
import { FeaturesProvider } from "./features";

export function Providers({ currency, features, children }: { currency: CurrencyConfig; features: SiteSettings["features"]; children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <CurrencyProvider currency={currency}><FeaturesProvider features={features}>{children}</FeaturesProvider></CurrencyProvider>
      <Toaster position="bottom-right" richColors closeButton />
    </ThemeProvider>
  );
}
