"use client";
import { useEffect } from "react";
import { refreshSession } from "@/lib/session-client";

/** Learns who is signed in after hydration so pages can stay statically cached. */
export function SessionBootstrap() {
  useEffect(() => { void refreshSession(); }, []);
  return null;
}
