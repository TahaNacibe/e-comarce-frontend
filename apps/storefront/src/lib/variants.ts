import { LOW_STOCK_THRESHOLD, STOCK_REPORT_CAP, type Money, type Product, type ProductProperty, type Variant } from "@repo/shared";

export type Selection = Record<string, string>;

const norm = (s: string) => s.trim().toLowerCase();

/** Case-insensitive options lookup (API option keys and values follow the manager's casing). */
function optionOf(variant: Variant, prop: string): string | undefined {
  const key = Object.keys(variant.options).find((k) => norm(k) === norm(prop));
  return key ? variant.options[key] : undefined;
}

export const isPurchasable = (v: Variant) => v.isActive && v.stock > 0;

/** A product without properties uses its single default variant. */
export function hasProperties(product: Pick<Product, "properties">): boolean {
  return product.properties.length > 0;
}

export function isComplete(properties: ProductProperty[], selection: Selection): boolean {
  return properties.every((p) => Boolean(selection[p.name]));
}

/** Resolve the exact variant for a full selection, or undefined. */
export function resolveVariant(product: Pick<Product, "properties" | "variants">, selection: Selection): Variant | undefined {
  const variants = product.variants ?? [];
  if (!hasProperties(product)) return variants.find((v) => v.isActive) ?? variants[0];
  if (!isComplete(product.properties, selection)) return undefined;
  return variants.find((v) =>
    product.properties.every((p) => {
      const o = optionOf(v, p.name);
      return o !== undefined && norm(o) === norm(selection[p.name] ?? "");
    }),
  );
}

/**
 * A value is disabled when no active, in-stock variant exists that has this value
 * combined with the other currently selected values.
 */
export function isValueDisabled(
  product: Pick<Product, "properties" | "variants">, propName: string, value: string, selection: Selection,
): boolean {
  const others = Object.entries(selection).filter(([k, v]) => norm(k) !== norm(propName) && v);
  return !(product.variants ?? []).some((v) => {
    if (!isPurchasable(v)) return false;
    const o = optionOf(v, propName);
    if (o === undefined || norm(o) !== norm(value)) return false;
    return others.every(([k, val]) => {
      const ov = optionOf(v, k);
      return ov !== undefined && norm(ov) === norm(val);
    });
  });
}

export type StockState = { kind: "IN_STOCK" } | { kind: "LOW"; left: number } | { kind: "OUT" } | { kind: "MANY" };

/** The API caps reported stock at 20; treat 20 as "20+". */
export function stockState(variant: Variant | undefined): StockState {
  if (!variant || !variant.isActive || variant.stock <= 0) return { kind: "OUT" };
  if (variant.stock <= LOW_STOCK_THRESHOLD) return { kind: "LOW", left: variant.stock };
  if (variant.stock >= STOCK_REPORT_CAP) return { kind: "MANY" };
  return { kind: "IN_STOCK" };
}

export const maxQuantity = (variant: Variant | undefined) => (variant ? Math.max(0, Math.min(variant.stock, 99)) : 0);

export const clampQuantity = (q: number, variant: Variant | undefined) => {
  const max = maxQuantity(variant);
  return Math.max(max === 0 ? 0 : 1, Math.min(q, max));
};

/**
 * Display price for the selected variant. `effective` is the API's already-discounted price range;
 * a variant price override is the *list* price, so when a variant is selected we scale the product's
 * best discount onto it.
 */
export function displayPrice(product: Pick<Product, "basePrice" | "priceMin" | "priceMax" | "discountPercent" | "compareAtPrice">, variant?: Variant):
  { current: Money; original?: Money; range?: [Money, Money] } {
  if (!variant) {
    return product.priceMin === product.priceMax
      ? { current: product.priceMin, original: product.compareAtPrice ?? (product.discountPercent ? product.basePrice : undefined) }
      : { current: product.priceMin, range: [product.priceMin, product.priceMax] };
  }
  const list = variant.price ?? product.basePrice;
  const pct = product.discountPercent ?? 0;
  const current = pct > 0 ? Math.round(list * (1 - pct / 100)) : list;
  const original = pct > 0 ? list : product.compareAtPrice && product.compareAtPrice > current ? product.compareAtPrice : undefined;
  return { current, original };
}

/** First selection that leads to a purchasable variant (used to preselect the first in-stock combination). */
export function defaultSelection(product: Pick<Product, "properties" | "variants">): Selection {
  if (!hasProperties(product)) return {};
  const v = (product.variants ?? []).find(isPurchasable);
  if (!v) return {};
  const sel: Selection = {};
  for (const p of product.properties) {
    const o = optionOf(v, p.name);
    if (o) sel[p.name] = o;
  }
  return sel;
}
