import { promoValidateSchema } from "@repo/shared";
import { forward, readJson, errorResponse, ok } from "@/lib/auth/bff";

export async function POST(req: Request) {
  try {
    const body = await readJson(req, promoValidateSchema);
    const { data } = await forward<{ code: string; type: string; value: number; discount: number }>("/public/promo/validate", { method: "POST", body });
    return ok(data);
  } catch (e) { return errorResponse(e); }
}
