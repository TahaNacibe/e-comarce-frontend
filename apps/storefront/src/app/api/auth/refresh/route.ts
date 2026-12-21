import { NextResponse, type NextRequest } from "next/server";
import { refreshTokens, ok, errorResponse } from "@/lib/auth/bff";
import { safeNext } from "@/lib/auth/session";

/** GET: used by protected pages. Refreshes, then bounces back (or to /login). POST: used by client code. */
export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const tokens = await refreshTokens();
  const url = tokens ? next : `/login?next=${encodeURIComponent(next)}`;
  return NextResponse.redirect(new URL(url, req.nextUrl.origin));
}

export async function POST() {
  try {
    const tokens = await refreshTokens();
    if (!tokens) return NextResponse.json({ success: false, error: { code: "UNAUTHENTICATED", message: "Session expired" } }, { status: 401 });
    return ok({ refreshed: true });
  } catch (e) { return errorResponse(e); }
}
