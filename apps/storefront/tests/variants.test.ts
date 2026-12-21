import { describe, expect, it } from "vitest";
import type { Product, Variant } from "@repo/shared";
import { clampQuantity, defaultSelection, displayPrice, isValueDisabled, resolveVariant, stockState } from "@/lib/variants";

const img = { url: "u", publicId: "p", width: 1, height: 1 };
const v = (id: string, size: string, color: string, stock: number, extra: Partial<Variant> = {}): Variant => ({ id, productId: "p", sku: id, options: { Size: size, Color: color }, stock, isActive: true, ...extra });
const product = {
  id: "p", basePrice: 10000, priceMin: 8000, priceMax: 8000, discountPercent: 20,
  properties: [{ name: "Size", type: "TEXT", values: [{ value: "S" }, { value: "M" }] }, { name: "Color", type: "COLOR", values: [{ value: "Black", hex: "#000" }, { value: "Sand", hex: "#cc9" }] }],
  variants: [v("1", "S", "Black", 0), v("2", "S", "Sand", 4), v("3", "M", "Black", 30, { price: 12000 }), v("4", "M", "Sand", 5, { isActive: false })],
  mainImage: img, images: [],
} as unknown as Product;

describe("variants", () => {
  it("resolves a variant case-insensitively and only when the selection is complete", () => {
    expect(resolveVariant(product, { Size: "m", Color: "black" })?.id).toBe("3");
    expect(resolveVariant(product, { Size: "M" })).toBeUndefined();
  });
  it("disables values with no purchasable combination", () => {
    expect(isValueDisabled(product, "Color", "Black", { Size: "S" })).toBe(true); // S/Black has 0 stock
    expect(isValueDisabled(product, "Color", "Sand", { Size: "S" })).toBe(false);
    expect(isValueDisabled(product, "Color", "Sand", { Size: "M" })).toBe(true); // inactive
  });
  it("preselects the first purchasable combination", () => { expect(defaultSelection(product)).toEqual({ Size: "S", Color: "Sand" }); });
  it("classifies stock", () => {
    expect(stockState(undefined).kind).toBe("OUT"); expect(stockState(v("x", "S", "B", 0)).kind).toBe("OUT");
    expect(stockState(v("x", "S", "B", 3))).toEqual({ kind: "LOW", left: 3 }); expect(stockState(v("x", "S", "B", 9)).kind).toBe("IN_STOCK"); expect(stockState(v("x", "S", "B", 20)).kind).toBe("MANY");
  });
  it("applies the product discount to a variant's list price", () => {
    expect(displayPrice(product, product.variants![2])).toEqual({ current: 9600, original: 12000 });
    expect(displayPrice(product)).toEqual({ current: 8000, original: 10000 });
  });
  it("clamps quantity to stock", () => { expect(clampQuantity(50, product.variants![1])).toBe(4); expect(clampQuantity(0, product.variants![1])).toBe(1); expect(clampQuantity(3, product.variants![0])).toBe(0); });
});
