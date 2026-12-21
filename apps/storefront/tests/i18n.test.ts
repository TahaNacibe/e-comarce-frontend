import { describe, expect, it } from "vitest";
import en from "../messages/en.json";
import ar from "../messages/ar.json";
import fr from "../messages/fr.json";

function keys(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([key, child]) => keys(child, prefix ? `${prefix}.${key}` : key));
}

describe("message keys", () => {
  it("has exactly the same keys in every locale", () => {
    expect(keys(ar).sort()).toEqual(keys(en).sort());
    expect(keys(fr).sort()).toEqual(keys(en).sort());
  });
});
