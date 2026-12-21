import "server-only";
import { NextResponse } from "next/server";
import type { ZodSchema } from "zod";
import { ApiError } from "../api/errors";
import { getAccessToken, getRefreshToken, setSessionCookies, clearSessionCookies } from "./cookies";
import { apiRequest, type ApiOptions } from "../api/server";
import type { AuthTokens } from "@repo/shared";

export function errorResponse(e: unknown) {
  if (e instanceof ApiError) {
    return NextResponse.json(
      { success: false, error: { code: e.code, message: e.message, details: e.details, requestId: e.requestId, retryAfterSeconds: e.retryAfterSeconds } },
      { status: e.status || 500, headers: e.retryAfterSeconds ? { "retry-after": String(e.retryAfterSeconds) } : undefined },
    );
  }
  return NextResponse.json({ success: false, error: { code: "INTERNAL_ERROR", message: "Something went wrong. Try again." } }, { status: 500 });
}

export async function readJson<T>(req: Request, schema: ZodSchema<T>): Promise<T> {
  let raw: unknown;
  try { raw = await req.json(); } catch { throw new ApiError("BAD_REQUEST", "Invalid request body", 400); }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new ApiError("VALIDATION_ERROR", "Check the highlighted fields", 422, parsed.error.flatten());
  return parsed.data;
}

/**
 * Forward to the API. If the access token expired, refresh once (route handlers CAN write cookies) and retry.
 */
export async function forward<T>(path: string, opts: ApiOptions = {}) {
  try {
    return await apiRequest<T>(path, { ...opts, forwardIp: true });
  } catch (e) {
    if (e instanceof ApiError && (e.code === "TOKEN_EXPIRED" || e.code === "UNAUTHENTICATED") && opts.auth) {
      const tokens = await refreshTokens();
      if (tokens) return apiRequest<T>(path, { ...opts, forwardIp: true, token: tokens.accessToken });
    }
    throw e;
  }
}

export async function refreshTokens(): Promise<AuthTokens | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;
  try {
    const { data } = await apiRequest<{ tokens: AuthTokens }>("/auth/refresh", { method: "POST", body: { refreshToken }, forwardIp: true });
    await setSessionCookies(data.tokens);
    return data.tokens;
  } catch {
    await clearSessionCookies();
    return null;
  }
}

export const hasSession = async () => Boolean(await getAccessToken());

export const ok = <T,>(data: T, meta?: unknown) => NextResponse.json({ success: true, data, meta });
