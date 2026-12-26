import type { DeliveryDestination, DeliveryOption } from "@repo/shared";

export type DeliveryCountryChoice = { countryCode: string; country: string };

const normalize = (value: string | undefined) => value?.trim().toLocaleLowerCase() ?? "";

export function deliveryCountries(options: DeliveryOption[]): DeliveryCountryChoice[] {
  const countries = new Map<string, DeliveryCountryChoice>();
  for (const option of options) {
    const destination = option.destination;
    if (!destination?.countryCode || !destination.country) continue;
    countries.set(destination.countryCode.toUpperCase(), { countryCode: destination.countryCode.toUpperCase(), country: destination.country });
  }
  return [...countries.values()].sort((a, b) => a.country.localeCompare(b.country));
}

export function deliveryCities(options: DeliveryOption[], countryCode: string): string[] {
  const code = countryCode.toUpperCase();
  return [...new Set(options.flatMap((option) => (
    option.destination?.countryCode?.toUpperCase() === code && option.destination.city
      ? [option.destination.city]
      : []
  )))].sort((a, b) => a.localeCompare(b));
}

export function deliveryDistricts(options: DeliveryOption[], countryCode: string, city: string): string[] {
  const code = countryCode.toUpperCase();
  return [...new Set(options.flatMap((option) => {
    const destination = option.destination;
    return destination?.countryCode?.toUpperCase() === code
      && normalize(destination.city) === normalize(city)
      && destination.district
      ? [destination.district]
      : [];
  }))].sort((a, b) => a.localeCompare(b));
}

export function deliveryOptionsForDestination(options: DeliveryOption[], destination?: DeliveryDestination): DeliveryOption[] {
  return options.filter((option) => {
    const configured = option.destination;
    if (!configured) return true;
    if (!destination) return false;
    if (configured.countryCode && destination.countryCode && configured.countryCode.toUpperCase() !== destination.countryCode.toUpperCase()) return false;
    if (normalize(configured.country) !== normalize(destination.country)) return false;
    if (normalize(configured.city) !== normalize(destination.city)) return false;
    if (configured.district && normalize(configured.district) !== normalize(destination.district)) return false;
    return true;
  });
}
