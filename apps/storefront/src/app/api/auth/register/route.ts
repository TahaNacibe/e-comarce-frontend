import { registerSchema, type AuthTokens, type User } from "@repo/shared";
import { forward, readJson, errorResponse, ok } from "@/lib/auth/bff";
import { setSessionCookies } from "@/lib/auth/cookies";

export async function POST(req: Request) {
  try {
    const body = await readJson(req, registerSchema);
    const { data } = await forward<{ user: User; tokens: AuthTokens }>("/auth/register", { method: "POST", body });
    await setSessionCookies(data.tokens);
    return ok({ user: data.user });
  } catch (e) { return errorResponse(e); }
}
