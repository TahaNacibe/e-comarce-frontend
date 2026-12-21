import { forward, ok } from "@/lib/auth/bff";
import { clearSessionCookies, getRefreshToken } from "@/lib/auth/cookies";

export async function POST() {
  const refreshToken = await getRefreshToken();
  try { if (refreshToken) await forward("/auth/logout", { method: "POST", body: { refreshToken }, auth: true }); } catch { /* always clear locally */ }
  await clearSessionCookies();
  return ok({ loggedOut: true });
}
