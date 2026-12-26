import "server-only";

export type DeliveryCountry = { code: string; name: string };
type CountriesNowResponse = { error?: unknown; data?: unknown };

const countriesUrl = "https://countriesnow.space/api/v0.1/countries/iso";
const citiesUrl = "https://countriesnow.space/api/v0.1/countries/cities";
const cityRequests = new Map<string, Promise<string[]>>();

function responseData(value: unknown): CountriesNowResponse {
  if (!value || typeof value !== "object") throw new Error("The location service returned invalid data.");
  return value as CountriesNowResponse;
}

export async function getDeliveryCountries(): Promise<DeliveryCountry[]> {
  const response = await fetch(countriesUrl, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`The location service returned ${response.status} for countries.`);
  const payload = responseData(await response.json());
  if (payload.error !== false || !Array.isArray(payload.data)) throw new Error("The location service could not provide countries.");

  const countries = payload.data.flatMap((entry): DeliveryCountry[] => {
    if (!entry || typeof entry !== "object") return [];
    const row = entry as Record<string, unknown>;
    const code = typeof row.Iso2 === "string" ? row.Iso2 : typeof row.iso2 === "string" ? row.iso2 : "";
    const name = typeof row.name === "string" ? row.name : "";
    return /^[A-Za-z]{2}$/.test(code) && name ? [{ code: code.toUpperCase(), name }] : [];
  });
  if (!countries.length) throw new Error("The location service returned no usable countries.");
  return countries.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getDeliveryCities(countryCode: string): Promise<string[]> {
  const code = countryCode.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) throw new Error("Choose a valid country.");
  const existing = cityRequests.get(code);
  if (existing) return existing;

  const request = (async () => {
    const country = (await getDeliveryCountries()).find((item) => item.code === code);
    if (!country) throw new Error("The selected country is not in the location catalog.");
    const response = await fetch(citiesUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ country: country.name }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`The location service returned ${response.status} for cities.`);
    const payload = responseData(await response.json());
    if (payload.error !== false || !Array.isArray(payload.data)) throw new Error("The location service could not provide cities.");
    const cities = [...new Set(payload.data.filter((city): city is string => typeof city === "string" && city.trim().length > 0).map((city) => city.trim()))]
      .sort((a, b) => a.localeCompare(b));
    if (!cities.length) throw new Error(`The location service returned no cities for ${country.name}.`);
    return cities;
  })();

  cityRequests.set(code, request);
  try {
    return await request;
  } catch (error) {
    cityRequests.delete(code);
    throw error;
  }
}
