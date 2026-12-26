import { describe, expect, it } from "vitest";
import type { QuoteLine } from "@repo/shared";
import { parseCartValidationLines } from "@/lib/cart-validation";

const line: QuoteLine = {
  productId: "product",
  variantId: "variant",
  title: "Test product",
  image: { url: "", publicId: "", width: 0, height: 0 },
  options: {},
  unitPrice: 1200,
  quantity: 1,
  lineTotal: 1200,
  available: 4,
  ok: true,
};

describe("cart validation response", () => {
  it("accepts the API's array of validated cart lines", () => {
    expect(parseCartValidationLines([line])).toEqual([line]);
  });

  it("rejects a quote-shaped object instead of an array", () => {
    expect(() => parseCartValidationLines({ lines: [line] })).toThrow("cart validation response");
  });
});
