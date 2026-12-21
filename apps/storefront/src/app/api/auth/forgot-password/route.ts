import { forgotPasswordSchema } from "@repo/shared";
import { forward, readJson, errorResponse, ok } from "@/lib/auth/bff";

/** Always reports success so the form can't be used to discover which emails have accounts. */
export async function POST(req: Request) {
  try {
    const body = await readJson(req, forgotPasswordSchema);
    await forward("/auth/forgot-password", { method: "POST", body }).catch(() => null);
    return ok({ sent: true });
  } catch (e) { return errorResponse(e); }
}
