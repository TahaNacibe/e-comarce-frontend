import { describe, expect, it } from "vitest";
import { addressSchema, createOrderSchema, formatMoney, percentOff, registerSchema } from "@repo/shared";

describe("shared", () => {
  it("formats integer minor units", () => { expect(formatMoney(123456)).toBe("$1,234.56"); expect(formatMoney(500, { code: "DZD", symbol: "DA", position: "AFTER", decimals: 0 })).toBe("500 DA"); });
  it("computes discount percent", () => { expect(percentOff(10000, 8000)).toBe(20); expect(percentOff(100, 100)).toBe(0); });
  it("validates registration", () => { expect(registerSchema.safeParse({ name: "A", email: "bad", password: "123" }).success).toBe(false); expect(registerSchema.safeParse({ name: "Ann Lee", email: "A@B.co", password: "longenough" }).success).toBe(true); });
  it("requires an address and at least one line to order", () => {
    expect(createOrderSchema.safeParse({ lines: [], paymentMethod: "COD", shippingAddress: {} }).success).toBe(false);
    const addr = { fullName: "Ann Lee", phone: "12345", line1: "1 Main", city: "Oran", country: "DZ" };
    expect(addressSchema.safeParse(addr).success).toBe(true);
    expect(createOrderSchema.safeParse({ lines: [{ productId: "p", variantId: "v", quantity: 1 }], paymentMethod: "COD", shippingAddress: addr }).success).toBe(true);
  });
});
