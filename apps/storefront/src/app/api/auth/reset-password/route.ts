import { resetPasswordSchema } from "@repo/shared";
import { forward, readJson, errorResponse, ok } from "@/lib/auth/bff";

export async function POST(req: Request) {
  try {
    const body = await readJson(req, resetPasswordSchema);
    await forward("/auth/reset-password", { method: "POST", body });
    return ok({ reset: true });
  } catch (e) { return errorResponse(e); }
}
