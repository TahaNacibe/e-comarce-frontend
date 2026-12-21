import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { User } from "@repo/shared";
import { getAccessToken } from "./cookies";
import { getMe } from "../api/endpoints";
import { ApiError } from "../api/errors";

/** Current user or null. Never throws for "not signed in". Cached per request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (!(await getAccessToken())) return null;
  try { return await getMe(); }
  catch (e) {
    if (e instanceof ApiError && e.isAuth) return null;
    throw e;
  }
});

/**
 * Protected pages. Cookies can't be written during RSC rendering, so an expired access token
 * is renewed by a redirect through the auth BFF, which owns the refresh cookie (path /api/auth).
 */
export async function requireUser(next: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/api/auth/refresh?next=${encodeURIComponent(next)}`);
  return user;
}

/** Only allow same-site relative redirects. */
export function safeNext(next: string | null | undefined, fallback = "/account"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}
