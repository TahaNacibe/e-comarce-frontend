"use client";
import { useEffect, useState } from "react";

/** True after the first client render. Use before reading persisted stores to avoid hydration mismatches. */
export function useHasHydrated(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(true), []);
  return ok;
}
