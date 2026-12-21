import type { ProductCard, User } from "@repo/shared";
import { NextResponse } from "next/server";
import { forward } from "@/lib/auth/bff";
import { getAccessToken, getRefreshToken } from "@/lib/auth/cookies";
import { ApiError } from "@/lib/api/errors";

/** Lets cached/static pages learn who the visitor is after hydration without reading cookies during render. */
export async function GET() {
  const empty = NextResponse.json({ user: null, wishlist: [] }, { headers: { "cache-control": "no-store" } });
  if (!(await getAccessToken()) && !(await getRefreshToken())) return empty;
  try {
    const me = await forward<User>("/me", { auth: true });
    const wl = await forward<ProductCard[]>("/me/wishlist", { auth: true }).catch(() => ({ data: [] as ProductCard[] }));
    const { id, name, email, role } = me.data;
    return NextResponse.json({ user: { id, name, email, role }, wishlist: wl.data.map((p) => p.id) }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    if (e instanceof ApiError && e.isAuth) return empty;
    return empty;
  }
}
