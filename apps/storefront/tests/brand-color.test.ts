import { describe, expect, it } from "vitest";
import { brandColorStyle } from "@/lib/brand-color";

describe("brandColorStyle", () => {
  it("creates accessible brand tokens from a valid hex color", () => {
    expect(brandColorStyle("#ffffff")).toEqual({
      "--primary": "0 0% 100%",
      "--primary-foreground": "0 0% 8%",
      "--ring": "0 0% 100%",
    });
    expect(brandColorStyle("#000")).toEqual({
      "--primary": "0 0% 0%",
      "--primary-foreground": "0 0% 100%",
      "--ring": "0 0% 0%",
    });
  });

  it("ignores invalid colors from stale site settings", () => {
    expect(brandColorStyle("red; background: url(https://example.test)")).toBeUndefined();
  });
});
