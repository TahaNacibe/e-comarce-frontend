import { NextResponse, type NextRequest } from "next/server";

/**
 * Cheap gate for protected areas. The refresh cookie is path-scoped to /api/auth, so a missing access cookie
 * may just mean "expired": bounce through the refresh route, which falls back to /login.
 */
export function middleware(req: NextRequest) {
  const name = process.env.SESSION_COOKIE_NAME ?? "sf_session";
  if (req.cookies.get(name)) return NextResponse.next();
  const next = req.nextUrl.pathname + req.nextUrl.search;
  return NextResponse.redirect(new URL(`/api/auth/refresh?next=${encodeURIComponent(next)}`, req.url));
}
export const config = { matcher: ["/account/:path*", "/checkout/:path*"] };
