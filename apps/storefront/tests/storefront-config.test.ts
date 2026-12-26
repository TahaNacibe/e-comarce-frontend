import { describe, expect, it } from "vitest";
import { storefrontConfig, withStorefrontIdentity } from "@/config/storefront";
import { site } from "@/mocks/data";

describe("storefront identity configuration", () => {
  it("uses configured identity defaults when the controller omits optional values", () => {
    const resolved = withStorefrontIdentity({
      ...site,
      tagline: undefined,
      brandColor: undefined,
      seo: { description: "Controller description" },
    });

    expect(resolved.tagline).toBe(storefrontConfig.identity.tagline);
    expect(resolved.brandColor).toBe(storefrontConfig.identity.brandColor);
    expect(resolved.seo).toEqual({ ...storefrontConfig.identity.seo, description: "Controller description" });
  });

  it("keeps controller-provided identity values authoritative", () => {
    const resolved = withStorefrontIdentity({
      ...site,
      storeName: "Controller Store",
      tagline: "Controller tagline",
      brandColor: "#2a6fdb",
    });

    expect(resolved.storeName).toBe("Controller Store");
    expect(resolved.tagline).toBe("Controller tagline");
    expect(resolved.brandColor).toBe("#2a6fdb");
  });
});
