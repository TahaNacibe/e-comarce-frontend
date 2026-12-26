"use client";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { AddressInput } from "@repo/shared";
import { Field, Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";

export function AddressFields({ register, errors, hideLocation = false }: { register: UseFormRegister<AddressInput>; errors: FieldErrors<AddressInput>; hideLocation?: boolean }) {
  const t = useTranslations("account");
  const checkout = useTranslations("checkout");
  const f = (name: keyof AddressInput, label: string, props: { autoComplete?: string; hint?: string } = {}) => (
    <Field label={label} htmlFor={`addr-${name}`} error={errors[name]?.message as string | undefined} hint={props.hint}>
      <Input id={`addr-${name}`} autoComplete={props.autoComplete} aria-invalid={Boolean(errors[name])} {...register(name as "fullName")} />
    </Field>
  );
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">{f("label", t("labelOptional"), { hint: t("addressLabelHint") })}</div>
      {f("fullName", t("fullName"), { autoComplete: "name" })}{f("phone", t("phone"), { autoComplete: "tel" })}
      <div className="sm:col-span-2">{f("line1", t("address"), { autoComplete: "address-line1" })}</div>
      <div className="sm:col-span-2">{f("line2", t("apartmentOptional"), { autoComplete: "address-line2" })}</div>
      {!hideLocation && <>{f("city", t("city"), { autoComplete: "address-level2" })}{f("region", t("regionOptional"), { autoComplete: "address-level1" })}</>}
      {f("postalCode", t("postalCodeOptional"), { autoComplete: "postal-code" })}
      {!hideLocation && f("country", checkout("country"), { autoComplete: "country-name" })}
      {hideLocation && <>
        <input type="hidden" {...register("city")} />
        <input type="hidden" {...register("region")} />
        <input type="hidden" {...register("country")} />
      </>}
    </div>
  );
}
