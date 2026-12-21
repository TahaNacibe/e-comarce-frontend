import type { Quote } from "@repo/shared";
import { cartValidateSchema } from "@repo/shared";
import { forward, readJson, errorResponse, ok } from "@/lib/auth/bff";

export async function POST(req: Request) {
  try {
    const body = await readJson(req, cartValidateSchema);
    const { data } = await forward<Quote>("/public/cart/validate", { method: "POST", body });
    return ok(data);
  } catch (e) { return errorResponse(e); }
}
