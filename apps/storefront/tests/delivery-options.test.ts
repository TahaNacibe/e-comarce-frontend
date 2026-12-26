import { describe, expect, it } from "vitest";
import type { DeliveryOption } from "@repo/shared";
import { deliveryCities, deliveryCountries, deliveryDistricts, deliveryOptionsForDestination } from "@/lib/delivery-options";

const options: DeliveryOption[] = [
  { id: "home", name: "Home", price: 600, isActive: true, order: 0, serviceType: "HOME", destination: { countryCode: "DZ", country: "Algeria", city: "Constantine" } },
  { id: "office", name: "Mail office", price: 400, isActive: true, order: 1, serviceType: "MAIL_OFFICE", destination: { countryCode: "DZ", country: "Algeria", city: "Constantine", district: "El Khroub" } },
  { id: "fast", name: "Fast", price: 1200, isActive: true, order: 2, serviceType: "FAST_DELIVERY", destination: { countryCode: "DZ", country: "Algeria", city: "Constantine" } },
  { id: "oran", name: "Oran home", price: 500, isActive: true, order: 3, destination: { countryCode: "DZ", country: "Algeria", city: "Oran" } },
  { id: "legacy", name: "Legacy", price: 700, isActive: true, order: 4 },
];

describe("delivery destinations", () => {
  it("only exposes configured countries, cities and districts", () => {
    expect(deliveryCountries(options)).toEqual([{ countryCode: "DZ", country: "Algeria" }]);
    expect(deliveryCities(options, "DZ")).toEqual(["Constantine", "Oran"]);
    expect(deliveryDistricts(options, "DZ", "Constantine")).toEqual(["El Khroub"]);
  });

  it("returns only methods matching the selected destination plus legacy global methods", () => {
    expect(deliveryOptionsForDestination(options, {
      countryCode: "DZ", country: "Algeria", city: "Constantine", district: "El Khroub",
    }).map((option) => option.id)).toEqual(["home", "office", "fast", "legacy"]);
    expect(deliveryOptionsForDestination(options, {
      countryCode: "DZ", country: "Algeria", city: "Oran",
    }).map((option) => option.id)).toEqual(["oran", "legacy"]);
  });
});
