"use client";
import { useSession, type SessionUser } from "@/stores/session";
import { useWishlist } from "@/stores/wishlist";

/** Re-reads the session from the BFF and syncs the stores. Call after login/logout/refresh. */
export async function refreshSession(): Promise<SessionUser> {
  try {
    const res = await fetch("/api/auth/session", { cache: "no-store" });
    const json = (await res.json()) as { user: SessionUser; wishlist: string[] };
    useSession.getState().set(json.user);
    useWishlist.getState().hydrate(json.wishlist ?? []);
    return json.user;
  } catch {
    useSession.getState().set(null);
    return null;
  }
}
