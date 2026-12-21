import type { Quote } from "@repo/shared";
import { quoteSchema } from "@repo/shared";
import { forward, readJson, errorResponse, ok } from "@/lib/auth/bff";

export async function POST(req: Request) {
  try {
    const body = await readJson(req, quoteSchema);
    const { data } = await forward<Quote>("/public/checkout/quote", { method: "POST", body });
    return ok(data);
  } catch (e) { return errorResponse(e); }
}
