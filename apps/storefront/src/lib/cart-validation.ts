import type { QuoteLine } from "@repo/shared";

export function parseCartValidationLines(value: unknown): QuoteLine[] {
  if (!Array.isArray(value)) throw new Error("The cart validation response was invalid.");
  return value as QuoteLine[];
}
