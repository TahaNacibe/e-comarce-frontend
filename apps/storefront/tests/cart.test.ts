import { beforeEach, describe, expect, it } from "vitest";
import { selectCount, selectSubtotal, useCart } from "@/stores/cart";

const img = { url: "u", publicId: "p", width: 1, height: 1 };
const line = (variantId: string, maxQty = 5, unitPrice = 1000) => ({ productId: "p", variantId, snapshot: { title: "T", slug: "t", image: img, options: {}, unitPrice, maxQty } });

describe("cart store", () => {
  beforeEach(() => useCart.getState().clear());
  it("merges the same variant and clamps to max stock", () => {
    const { add } = useCart.getState(); add(line("a", 3)); add({ ...line("a", 3), quantity: 5 });
    expect(useCart.getState().lines).toHaveLength(1); expect(useCart.getState().lines[0]?.quantity).toBe(3);
  });
  it("computes count and subtotal", () => {
    const { add, setQty } = useCart.getState(); add(line("a", 9, 2500)); add(line("b", 9, 1000)); setQty("a", 2);
    expect(selectCount(useCart.getState())).toBe(3); expect(selectSubtotal(useCart.getState())).toBe(6000);
  });
  it("never goes below 1 or above 99", () => { const { add, setQty } = useCart.getState(); add(line("a", 500)); setQty("a", 0); expect(useCart.getState().lines[0]?.quantity).toBe(1); setQty("a", 1000); expect(useCart.getState().lines[0]?.quantity).toBe(99); });
  it("removes a line", () => { const { add, remove } = useCart.getState(); add(line("a")); remove("a"); expect(useCart.getState().lines).toHaveLength(0); });
});
