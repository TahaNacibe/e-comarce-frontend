"use client";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { AddressInput } from "@repo/shared";
import { Field, Input } from "@/components/ui/input";

export function AddressFields({ register, errors }: { register: UseFormRegister<AddressInput>; errors: FieldErrors<AddressInput> }) {
  const f = (name: keyof AddressInput, label: string, props: { autoComplete?: string; hint?: string } = {}) => (
    <Field label={label} htmlFor={`addr-${name}`} error={errors[name]?.message as string | undefined} hint={props.hint}>
      <Input id={`addr-${name}`} autoComplete={props.autoComplete} aria-invalid={Boolean(errors[name])} {...register(name as "fullName")} />
    </Field>
  );
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">{f("label", "Label (optional)", { hint: "For example Home or Work" })}</div>
      {f("fullName", "Full name", { autoComplete: "name" })}{f("phone", "Phone", { autoComplete: "tel" })}
      <div className="sm:col-span-2">{f("line1", "Address", { autoComplete: "address-line1" })}</div>
      <div className="sm:col-span-2">{f("line2", "Apartment, suite, etc. (optional)", { autoComplete: "address-line2" })}</div>
      {f("city", "City", { autoComplete: "address-level2" })}{f("region", "State / region (optional)", { autoComplete: "address-level1" })}
      {f("postalCode", "Postal code (optional)", { autoComplete: "postal-code" })}{f("country", "Country", { autoComplete: "country-name" })}
    </div>
  );
}
