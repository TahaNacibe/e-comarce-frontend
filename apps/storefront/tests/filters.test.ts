import { describe, expect, it } from "vitest";
import { isIndexable, normalizeListing, parseProps, serializeProps, toggleProp } from "@/lib/filters";

describe("filters", () => {
  it("round-trips props lowercase", () => {
    const m = parseProps("Color:Red|Blue,size:L");
    expect(m).toEqual({ color: ["red", "blue"], size: ["l"] });
    expect(serializeProps(m)).toBe("color:red|blue,size:l");
  });
  it("toggles a value on and off", () => {
    const on = toggleProp({}, "Color", "Red"); expect(on).toEqual({ color: ["red"] });
    expect(serializeProps(toggleProp(on, "color", "RED"))).toBeUndefined();
  });
  it("normalises hostile or invalid params", () => {
    const q = normalizeListing({ page: "-3", sort: "drop table", minPrice: "abc", minRating: "9", category: "Men<script>", inStock: "yes" });
    expect(q).toMatchObject({ page: 1, sort: "newest", minPrice: undefined, minRating: undefined, category: "menscript", inStock: undefined });
  });
  it("accepts only supported product page sizes", () => {
    expect(normalizeListing({ limit: "36" }).limit).toBe(36);
    expect(normalizeListing({ limit: "999" }).limit).toBe(12);
  });
  it("accepts only supported product grid column counts", () => {
    expect(normalizeListing({ columns: "3" }).columns).toBe(3);
    expect(normalizeListing({ columns: "4" }).columns).toBe(4);
    expect(normalizeListing({ columns: "5" }).columns).toBe(5);
    expect(normalizeListing({ columns: "6" }).columns).toBe(4);
  });
  it("only indexes plain category pages", () => { expect(isIndexable(normalizeListing({ category: "men" }))).toBe(true); expect(isIndexable(normalizeListing({ q: "tee" }))).toBe(false); });
});
