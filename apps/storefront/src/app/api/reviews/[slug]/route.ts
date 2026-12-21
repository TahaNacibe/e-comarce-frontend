import { reviewSchema, type Review } from "@repo/shared";
import { forward, readJson, errorResponse, ok } from "@/lib/auth/bff";

export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params;
    const body = await readJson(req, reviewSchema);
    const { data } = await forward<Review>(`/public/products/${encodeURIComponent(slug)}/reviews`, { method: "POST", body, auth: true });
    return ok(data);
  } catch (e) { return errorResponse(e); }
}

export async function GET(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params;
    const sp = new URL(req.url).searchParams;
    const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
    const sort = sp.get("sort") ?? undefined;
    const { data, meta } = await forward<{ items: Review[] }>(`/public/products/${encodeURIComponent(slug)}/reviews`, { query: { page, limit: 5, sort } });
    return ok(data, meta);
  } catch (e) { return errorResponse(e); }
}
