import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { storefrontConfig } from "@/config/storefront";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("") || "?");
}

/** Deterministic hue from a string; used for avatar backgrounds. */
export function hashHue(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h % 360;
}

export function relativeDate(iso: string, now = Date.now(), locale = "en"): string {
  const diff = Math.round((new Date(iso).getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [unit, secs] of units) if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit);
  return rtf.format(0, "second");
}

export function formatDate(iso: string, locale = "en"): string {
  return new Date(iso).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
}

export type SearchParamsInput = Record<string, string | string[] | undefined>;

/** Build a query string, dropping empty values. */
export function toQueryString(params: Record<string, string | number | boolean | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export function first(v: string | string[] | undefined): string | undefined { return Array.isArray(v) ? v[0] : v; }

export const siteUrl = () => storefrontConfig.siteUrl;
