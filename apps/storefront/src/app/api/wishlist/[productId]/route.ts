import { forward, errorResponse, ok } from "@/lib/auth/bff";

type Ctx = { params: Promise<{ productId: string }> };
export async function PUT(_: Request, ctx: Ctx) {
  try { const { productId } = await ctx.params; await forward(`/me/wishlist/${encodeURIComponent(productId)}`, { method: "PUT", auth: true }); return ok({ saved: true }); }
  catch (e) { return errorResponse(e); }
}
export async function DELETE(_: Request, ctx: Ctx) {
  try { const { productId } = await ctx.params; await forward(`/me/wishlist/${encodeURIComponent(productId)}`, { method: "DELETE", auth: true }); return ok({ saved: false }); }
  catch (e) { return errorResponse(e); }
}
