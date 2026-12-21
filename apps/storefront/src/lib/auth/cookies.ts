import "server-only";
import { cookies } from "next/headers";
import type { AuthTokens } from "@repo/shared";

export const ACCESS_COOKIE = () => process.env.SESSION_COOKIE_NAME ?? "sf_session";
export const REFRESH_COOKIE = () => `${ACCESS_COOKIE()}_refresh`;
export const REFRESH_PATH = "/api/auth";

const secure = () => process.env.NODE_ENV === "production";

export async function getAccessToken(): Promise<string | undefined> {
  return (await cookies()).get(ACCESS_COOKIE())?.value;
}
export async function getRefreshToken(): Promise<string | undefined> {
  return (await cookies()).get(REFRESH_COOKIE())?.value;
}

/** Only callable from route handlers / server actions / middleware-adjacent code. */
export async function setSessionCookies(tokens: AuthTokens): Promise<void> {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE(), tokens.accessToken, {
    httpOnly: true, secure: secure(), sameSite: "lax", path: "/", expires: new Date(tokens.accessExpiresAt),
  });
  // The refresh cookie only travels to the auth BFF routes.
  jar.set(REFRESH_COOKIE(), tokens.refreshToken, {
    httpOnly: true, secure: secure(), sameSite: "lax", path: REFRESH_PATH, expires: new Date(tokens.refreshExpiresAt),
  });
}

export async function clearSessionCookies(): Promise<void> {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE(), "", { path: "/", maxAge: 0 });
  jar.set(REFRESH_COOKIE(), "", { path: REFRESH_PATH, maxAge: 0 });
}
