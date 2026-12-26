"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Banknote, Check } from "lucide-react";
import { addressSchema, type Address, type AddressInput, type DeliveryDestination, type DeliveryOption } from "@repo/shared";
import { useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Money } from "@/components/common/currency";
import { Img } from "@/components/common/image";
import { AddressFields } from "./address-fields";
import { OrderSummary } from "./order-summary";
import { PromoBox } from "./promo-box";
import { useCart } from "@/stores/cart";
import { useQuote } from "@/hooks/use-quote";
import { useHasHydrated } from "@/hooks/use-has-hydrated";
import { useCartValidation } from "@/hooks/use-cart-validation";
import { deliveryDistricts, deliveryOptionsForDestination } from "@/lib/delivery-options";
import type { DeliveryCountry } from "@/lib/delivery-catalog";
import { cn } from "@/lib/utils";

const card = (on: boolean) => cn("flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors", on ? "border-foreground bg-tile" : "hover:bg-tile/60");
const fieldClass = "h-12 w-full rounded-xl border border-input bg-background px-3 text-sm";
const serviceLabelKeys = { HOME: "homeDelivery", MAIL_OFFICE: "mailOffice", FAST_DELIVERY: "fastDelivery" } as const;
const normalize = (value: string | undefined) => value?.trim().toLocaleLowerCase() ?? "";
type CityCatalogState = { countryCode: string; cities: string[]; loading: boolean; error?: string };

function initialDestination(countries: DeliveryCountry[], options: DeliveryOption[], addresses: Address[]) {
  const saved = addresses.find((address) => address.isDefault) ?? addresses[0];
  const savedCountry = countries.find((country) => normalize(country.name) === normalize(saved?.country));
  const localeCode = typeof navigator === "undefined" ? "" : navigator.language.split("-").pop()?.toUpperCase() ?? "";
  const currentCountry = countries.find((country) => country.code === localeCode)
    ?? countries.find((country) => country.code === "DZ")
    ?? countries[0];
  const country = savedCountry ?? currentCountry;
  const city = savedCountry ? saved?.city ?? "" : "";
  const districts = country ? deliveryDistricts(options, country.code, city) : [];
  const district = districts.find((item) => normalize(item) === normalize(saved?.region)) ?? "";
  return { countryCode: country?.code ?? "", city, district };
}

export function CheckoutForm({ addresses, delivery, countries: countryCatalog, countryCatalogError, defaultName }: {
  addresses: Address[];
  delivery: DeliveryOption[];
  countries: DeliveryCountry[];
  countryCatalogError: string | null;
  defaultName?: string;
}) {
  const t = useTranslations("checkout");
  const cartT = useTranslations("cart");
  const accountT = useTranslations("account");
  const router = useRouter();
  const hydrated = useHasHydrated();
  const lines = useCart((state) => state.lines);
  const promoCode = useCart((state) => state.promoCode);
  const clear = useCart((state) => state.clear);
  const options = useMemo(() => delivery.filter((option) => option.isActive).sort((a, b) => a.order - b.order), [delivery]);
  const hasScopedDelivery = options.some((option) => Boolean(option.destination));
  const [addressId, setAddressId] = useState<string>(addresses.find((address) => address.isDefault)?.id ?? addresses[0]?.id ?? "new");
  const [location, setLocation] = useState(() => initialDestination(countryCatalog, options, addresses));
  const [cityCatalog, setCityCatalog] = useState<CityCatalogState>({ countryCode: "", cities: [], loading: false });
  const [citySuggestionsOpen, setCitySuggestionsOpen] = useState(false);
  const [activeCityIndex, setActiveCityIndex] = useState(-1);
  const [deliveryId, setDeliveryId] = useState<string | undefined>(options[0]?.id);
  const [note, setNote] = useState("");
  const [saveAddress, setSaveAddress] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: defaultName ?? "",
      country: countryCatalog.find((country) => country.code === location.countryCode)?.name ?? "",
      city: location.city,
      region: location.district,
    },
  });
  const cityRequestId = useRef(0);
  const loadCities = useCallback(async (countryCode: string) => {
    const requestId = ++cityRequestId.current;
    setCityCatalog({ countryCode, cities: [], loading: true });
    try {
      const response = await fetch(`/api/delivery-catalog/cities?countryCode=${encodeURIComponent(countryCode)}`);
      const payload = await response.json() as { cities?: unknown; error?: string };
      if (!response.ok || !Array.isArray(payload.cities)) throw new Error(payload.error ?? t("cityCatalogUnavailable"));
      const cities = [...new Set(payload.cities
        .filter((city): city is string => typeof city === "string" && city.trim().length > 0)
        .map((city) => city.trim()))].sort((a, b) => a.localeCompare(b));
      if (!cities.length) throw new Error(t("cityCatalogUnavailable"));
      if (requestId === cityRequestId.current) setCityCatalog({ countryCode, cities, loading: false });
    } catch (error) {
      if (requestId === cityRequestId.current) {
        setCityCatalog({
          countryCode,
          cities: [],
          loading: false,
          error: error instanceof Error ? error.message : t("cityCatalogUnavailable"),
        });
      }
    }
  }, [t]);
  const country = countryCatalog.find((item) => item.code === location.countryCode);
  const districts = useMemo(() => deliveryDistricts(options, location.countryCode, location.city), [options, location.countryCode, location.city]);
  const cityOptions = useMemo(
    () => cityCatalog.countryCode === location.countryCode ? cityCatalog.cities : [],
    [cityCatalog.cities, cityCatalog.countryCode, location.countryCode],
  );
  const cityQuery = normalize(location.city);
  const filteredCities = useMemo(
    () => cityQuery
      ? cityOptions.filter((cityName) => normalize(cityName).includes(cityQuery)).slice(0, 50)
      : cityOptions.slice(0, 50),
    [cityOptions, cityQuery],
  );
  const hasCitywideService = options.some((option) => {
    const destination = option.destination;
    return destination?.countryCode?.toUpperCase() === location.countryCode
      && normalize(destination.city) === normalize(location.city)
      && !destination.district;
  });
  const destinationComplete = Boolean(country && location.city.trim() && (!districts.length || location.district || hasCitywideService));
  const destination: DeliveryDestination | undefined = hasScopedDelivery && destinationComplete && country
    ? { countryCode: country.code, country: country.name, city: location.city, ...(location.district ? { district: location.district } : {}) }
    : undefined;
  const visibleOptions = hasScopedDelivery && !destination
    ? []
    : deliveryOptionsForDestination(options, destination);
  const selectedDeliveryId = visibleOptions.some((option) => option.id === deliveryId)
    ? deliveryId
    : visibleOptions[0]?.id;
  const { quote, loading, promoError, clearPromoError, blocking, refetch } = useQuote(selectedDeliveryId, destination);
  const { refetch: revalidateCart } = useCartValidation(false);
  const selectedAddress = addresses.find((address) => address.id === addressId);
  const savedAddressMatchesDestination = !hasScopedDelivery || !selectedAddress || !destination
    || (normalize(selectedAddress.country) === normalize(destination.country)
      && normalize(selectedAddress.city) === normalize(destination.city)
      && (!destination.district || normalize(selectedAddress.region) === normalize(destination.district)));

  useEffect(() => {
    if (hasScopedDelivery && location.countryCode && cityCatalog.countryCode !== location.countryCode) {
      void loadCities(location.countryCode);
    }
  }, [cityCatalog.countryCode, hasScopedDelivery, loadCities, location.countryCode]);

  useEffect(() => {
    if (!hasScopedDelivery || !country) return;
    form.setValue("country", country.name, { shouldValidate: false });
    form.setValue("city", location.city, { shouldValidate: false });
    form.setValue("region", location.district, { shouldValidate: false });
  }, [country, form, hasScopedDelivery, location.city, location.district]);

  const chooseAddress = (id: string) => {
    setAddressId(id);
    const address = addresses.find((item) => item.id === id);
    const matchedCountry = countryCatalog.find((item) => normalize(item.name) === normalize(address?.country));
    if (!address || !matchedCountry) return;
    const matchedDistrict = deliveryDistricts(options, matchedCountry.code, address.city)
      .find((item) => normalize(item) === normalize(address.region)) ?? "";
    setLocation({ countryCode: matchedCountry.code, city: address.city, district: matchedDistrict });
    setCitySuggestionsOpen(false);
  };

  if (!hydrated) return null;
  if (!lines.length) return (
    <div className="rounded-3xl bg-tile px-6 py-16 text-center">
      <h2 className="text-xl font-semibold">{cartT("emptyPage")}</h2>
      <Link href="/products" className={buttonVariants({ className: "mt-4" })}>{cartT("browse")}</Link>
    </div>
  );

  const place = async () => {
    setFormError(null);
    if (hasScopedDelivery && !destination) {
      setFormError(t("destinationRequired"));
      return;
    }

    let shippingAddress: Omit<AddressInput, "isDefault" | "label"> & { label?: string };
    if (addressId === "new") {
      if (!(await form.trigger())) {
        document.getElementById("addr-fullName")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const { isDefault: _default, ...value } = form.getValues();
      shippingAddress = value;
    } else {
      const address = addresses.find((item) => item.id === addressId);
      if (!address) return;
      if (!savedAddressMatchesDestination) {
        setFormError(t("savedAddressMismatch"));
        return;
      }
      const { id: _id, isDefault: _default, ...value } = address;
      shippingAddress = value;
    }
    if (destination) {
      shippingAddress = {
        ...shippingAddress,
        country: destination.country,
        city: destination.city,
        region: destination.district || undefined,
      };
    }
    if (options.length && !selectedDeliveryId) {
      setFormError(t("destinationRequired"));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lines: lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
          promoCode,
          deliveryOptionId: selectedDeliveryId,
          destination,
          paymentMethod: "COD",
          shippingAddress,
          saveAddress: addressId === "new" ? saveAddress : false,
          customerNote: note.trim() || undefined,
        }),
      });
      const json = await response.json();
      if (json.success) {
        clear();
        router.push(`/checkout/success?id=${encodeURIComponent(json.data.id)}`);
        return;
      }
      const code = json.error?.code;
      if (code === "OUT_OF_STOCK") {
        setFormError(t("someOutOfStock"));
        void revalidateCart();
        void refetch();
      } else if (code === "PROMO_INVALID") {
        setFormError(t("promoNoLongerValid"));
        useCart.getState().setPromo(undefined);
      } else if (code === "UNAUTHENTICATED" || code === "TOKEN_EXPIRED") {
        router.push("/login?next=/checkout");
      } else if (code === "RATE_LIMITED" || code === "TIMED_OUT") {
        setFormError(t("orderFailed"));
      } else {
        setFormError(t("orderFailed"));
      }
    } catch {
      setFormError(t("connectionError"));
    } finally {
      setSubmitting(false);
    }
  };

  const blocked = blocking.length > 0;
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_400px]">
      <div className="space-y-10">
        {hasScopedDelivery && (
          <section aria-labelledby="destination-heading" className="space-y-4">
            <div>
              <h2 id="destination-heading" className="text-lg font-semibold">{t("deliveryDestination")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("configuredLocationsOnly")}</p>
              {countryCatalogError && <p role="alert" className="mt-2 text-sm text-sale">{t("countryCatalogUnavailable")}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                <span>{t("country")}</span>
                <select
                  className={fieldClass}
                  value={location.countryCode}
                  onChange={(event) => {
                    setLocation({ countryCode: event.target.value, city: "", district: "" });
                    setCitySuggestionsOpen(false);
                    setActiveCityIndex(-1);
                  }}
                >
                  <option value="">{t("selectCountry")}</option>
                  {countryCatalog.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>{t("city")}</span>
                <div
                  className="relative"
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setCitySuggestionsOpen(false);
                  }}
                >
                  <input
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={citySuggestionsOpen}
                    aria-controls="checkout-city-suggestions"
                    aria-activedescendant={activeCityIndex >= 0 && filteredCities[activeCityIndex] ? `checkout-city-option-${activeCityIndex}` : undefined}
                    autoComplete="off"
                    className={fieldClass}
                    value={location.city}
                    placeholder={cityCatalog.loading && cityCatalog.countryCode === location.countryCode ? t("loadingCities") : t("searchCity")}
                    onChange={(event) => {
                      setLocation((current) => ({ ...current, city: event.target.value, district: "" }));
                      setActiveCityIndex(-1);
                      setCitySuggestionsOpen(true);
                    }}
                    onFocus={() => setCitySuggestionsOpen(true)}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setCitySuggestionsOpen(true);
                        setActiveCityIndex((index) => Math.min(index + 1, filteredCities.length - 1));
                      } else if (event.key === "ArrowUp") {
                        event.preventDefault();
                        setActiveCityIndex((index) => Math.max(0, index - 1));
                      } else if (event.key === "Enter" && citySuggestionsOpen && activeCityIndex >= 0 && filteredCities[activeCityIndex]) {
                        event.preventDefault();
                        const cityName = filteredCities[activeCityIndex];
                        setLocation((current) => ({ ...current, city: cityName, district: "" }));
                        setCitySuggestionsOpen(false);
                      } else if (event.key === "Escape") {
                        setCitySuggestionsOpen(false);
                      }
                    }}
                    disabled={!location.countryCode}
                  />
                  {cityCatalog.loading && cityCatalog.countryCode === location.countryCode && (
                    <p role="status" className="mt-1 text-xs text-muted-foreground">{t("loadingCities")}</p>
                  )}
                  {cityCatalog.error && cityCatalog.countryCode === location.countryCode && (
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p role="alert" className="text-xs text-sale">{t("cityCatalogUnavailable")}</p>
                      <button type="button" className="text-xs underline" onClick={() => void loadCities(location.countryCode)}>{t("retry")}</button>
                    </div>
                  )}
                  {citySuggestionsOpen && !cityCatalog.loading && !cityCatalog.error && cityOptions.length > 0 && (
                    <div
                      id="checkout-city-suggestions"
                      role="listbox"
                      aria-label={t("city")}
                      className="absolute inset-x-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border bg-background p-1"
                    >
                      {filteredCities.map((cityName, index) => (
                        <button
                          key={cityName}
                          id={`checkout-city-option-${index}`}
                          type="button"
                          role="option"
                          aria-selected={activeCityIndex === index}
                          onMouseEnter={() => setActiveCityIndex(index)}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            setLocation((current) => ({ ...current, city: cityName, district: "" }));
                            setCitySuggestionsOpen(false);
                            setActiveCityIndex(-1);
                          }}
                          className={`w-full rounded-lg px-3 py-2 text-start text-sm hover:bg-tile ${activeCityIndex === index ? "bg-tile" : ""}`}
                        >
                          {cityName}
                        </button>
                      ))}
                      {!cityQuery && cityOptions.length > 50 && <p className="px-3 py-2 text-xs text-muted-foreground">{t("showingFirstCities")}</p>}
                      {cityQuery && filteredCities.length === 0 && <p className="px-3 py-2 text-xs text-muted-foreground">{t("noCityMatches")}</p>}
                    </div>
                  )}
                </div>
              </label>
              {districts.length > 0 && (
                <label className="space-y-2 text-sm font-medium sm:col-span-2">
                  <span>{t("district")}</span>
                  <select
                    className={fieldClass}
                    value={location.district}
                    onChange={(event) => setLocation((current) => ({ ...current, district: event.target.value }))}
                    disabled={!location.city}
                  >
                    <option value="" disabled={!hasCitywideService}>{hasCitywideService ? t("allDistricts") : t("selectDistrict")}</option>
                    {districts.map((district) => <option key={district} value={district}>{district}</option>)}
                  </select>
                </label>
              )}
            </div>
          </section>
        )}

        <section aria-labelledby="ship">
          <h2 id="ship" className="mb-4 text-lg font-semibold">{t("shippingAddress")}</h2>
          <div className="space-y-3" role="radiogroup" aria-labelledby="ship">
            {addresses.map((address) => (
              <label key={address.id} className={card(addressId === address.id)}>
                <input type="radio" name="address" className="mt-1 accent-[hsl(var(--primary))]" checked={addressId === address.id} onChange={() => chooseAddress(address.id)} />
                <span className="text-sm">
                  <span className="block font-medium">{address.label ?? address.fullName}{address.isDefault && <span className="ml-2 text-xs text-muted-foreground">{accountT("default")}</span>}</span>
                  <span className="text-muted-foreground">{address.fullName}, {address.line1}{address.line2 ? `, ${address.line2}` : ""}, {address.city}{address.postalCode ? ` ${address.postalCode}` : ""}, {address.country} · {address.phone}</span>
                </span>
              </label>
            ))}
            <label className={card(addressId === "new")}>
              <input type="radio" name="address" className="mt-1 accent-[hsl(var(--primary))]" checked={addressId === "new"} onChange={() => setAddressId("new")} />
              <span className="text-sm font-medium">{t("useNewAddress")}</span>
            </label>
          </div>
          {addressId === "new" && (
            <div className="mt-5 space-y-4">
              <AddressFields register={form.register} errors={form.formState.errors} hideLocation={hasScopedDelivery} />
              <label className="flex items-center gap-2.5 text-sm">
                <input type="checkbox" checked={saveAddress} onChange={(event) => setSaveAddress(event.target.checked)} className="size-4 accent-[hsl(var(--primary))]" />
                {t("saveAddress")}
              </label>
            </div>
          )}
          {selectedAddress && hasScopedDelivery && !savedAddressMatchesDestination && (
            <p role="alert" className="mt-3 rounded-xl bg-sale/10 p-3 text-sm text-sale">{t("savedAddressMismatch")}</p>
          )}
        </section>

        {options.length > 0 && (
          <section aria-labelledby="del">
            <h2 id="del" className="mb-4 text-lg font-semibold">{t("deliveryService")}</h2>
            {visibleOptions.length ? (
              <div className="space-y-3" role="radiogroup" aria-labelledby="del">
                {visibleOptions.map((option) => (
                  <label key={option.id} className={card(selectedDeliveryId === option.id)}>
                    <input type="radio" name="delivery" className="mt-1 accent-[hsl(var(--primary))]" checked={selectedDeliveryId === option.id} onChange={() => setDeliveryId(option.id)} />
                    <span className="flex flex-1 items-start justify-between gap-4 text-sm">
                      <span>
                        <span className="block font-medium">{option.serviceType ? t(serviceLabelKeys[option.serviceType]) : option.name}</span>
                        <span className="text-muted-foreground">
                          {option.description}
                          {option.estimatedDaysMin !== undefined ? ` · ${option.estimatedDaysMax !== undefined && option.estimatedDaysMax !== option.estimatedDaysMin
                            ? t("estimatedDaysRange", { min: option.estimatedDaysMin, max: option.estimatedDaysMax })
                            : t("estimatedDays", { days: option.estimatedDaysMin })}` : ""}
                        </span>
                      </span>
                      <span className="font-medium">{option.price === 0 ? cartT("free") : <Money amount={option.price} />}</span>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p role="status" className="rounded-xl bg-tile p-4 text-sm text-muted-foreground">
                {destinationComplete ? t("noServices") : t("chooseLocation")}
              </p>
            )}
          </section>
        )}

        <section aria-labelledby="pay">
          <h2 id="pay" className="mb-4 text-lg font-semibold">{t("payment")}</h2>
          <div className="flex items-start gap-3 rounded-2xl border border-foreground bg-tile p-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-background"><Banknote className="size-4" /></span>
            <div className="flex-1 text-sm"><p className="font-medium">{t("cashOnDelivery")}</p><p className="text-muted-foreground">{t("cashOnDeliveryHint")}</p></div>
            <Check className="size-5" aria-label={t("selected")} />
          </div>
        </section>

        <section>
          <label htmlFor="note" className="mb-2 block text-sm font-semibold">{t("orderNote")}</label>
          <Textarea id="note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} placeholder={t("orderNotePlaceholder")} />
        </section>
      </div>

      <aside className="space-y-5 rounded-3xl bg-tile p-6 lg:sticky lg:top-24" aria-label={cartT("orderSummary")}>
        <h2 className="text-lg font-semibold">{cartT("orderSummary")}</h2>
        <ul className="max-h-60 space-y-3 overflow-y-auto">
          {lines.map((line) => (
            <li key={line.variantId} className="flex items-center gap-3">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                <Img image={line.snapshot.image} fill sizes="56px" alt="" />
                <span className="absolute -right-0 -top-0 grid min-w-5 place-items-center rounded-bl-lg bg-primary px-1 text-[11px] text-primary-foreground">{line.quantity}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{line.snapshot.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{Object.values(line.snapshot.options).join(" / ")}</span>
              </span>
              <Money amount={line.snapshot.unitPrice * line.quantity} className="text-sm" />
            </li>
          ))}
        </ul>
        <PromoBox externalError={promoError} onClearError={clearPromoError} />
        <OrderSummary quote={quote} loading={loading} />
        {blocked && <p role="alert" className="text-sm text-sale">{cartT("someItemsUnavailable")} <Link href="/cart" className="underline">{cartT("reviewCart")}</Link>.</p>}
        {formError && <p role="alert" className="rounded-xl bg-sale/10 p-3 text-sm text-sale">{formError}</p>}
        <Button size="lg" className="w-full" onClick={place} disabled={submitting || loading || blocked || !quote || (options.length > 0 && !selectedDeliveryId)}>
          {submitting ? t("placingOrder") : t("placeOrder")}
        </Button>
        <p className="text-center text-xs text-muted-foreground">{t("agreeToPay")}</p>
      </aside>
    </div>
  );
}
