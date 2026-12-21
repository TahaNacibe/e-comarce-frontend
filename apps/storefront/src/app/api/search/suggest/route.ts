import type { NextRequest } from "next/server";
import { forward, errorResponse, ok } from "@/lib/auth/bff";
import type { Suggestion } from "@/types/api";

export async function GET(req: NextRequest) {
  try {
    const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
    if (q.length < 2) return ok<Suggestion[]>([]);
    const { data } = await forward<Suggestion[]>("/public/products/suggest", { query: { q, limit: 6 } });
    return ok(data);
  } catch (e) { return errorResponse(e); }
}
