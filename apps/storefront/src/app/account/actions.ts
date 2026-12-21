"use server";
import { revalidatePath } from "next/cache";
import { addressSchema, changePasswordSchema, profileSchema, type AddressInput, type Order } from "@repo/shared";
import { forward } from "@/lib/auth/bff";
import { ApiError, friendlyMessage } from "@/lib/api/errors";

export type ActionResult = { ok: true } | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };
const fail = (e: unknown): ActionResult => ({ ok: false, error: friendlyMessage(e), fieldErrors: e instanceof ApiError && e.code === "VALIDATION_ERROR" ? (e.details as { fieldErrors?: Record<string, string[]> } | undefined)?.fieldErrors : undefined });

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const p = profileSchema.safeParse(input); if (!p.success) return { ok: false, error: "Check the highlighted fields", fieldErrors: p.error.flatten().fieldErrors };
  try { await forward("/me", { method: "PATCH", body: p.data, auth: true }); revalidatePath("/account"); return { ok: true }; } catch (e) { return fail(e); }
}
export async function changePassword(input: unknown): Promise<ActionResult> {
  const p = changePasswordSchema.safeParse(input); if (!p.success) return { ok: false, error: "Check the highlighted fields", fieldErrors: p.error.flatten().fieldErrors };
  try { await forward("/me/password", { method: "PATCH", body: p.data, auth: true }); return { ok: true }; } catch (e) { return fail(e); }
}
export async function saveAddress(id: string | null, input: unknown): Promise<ActionResult> {
  const p = addressSchema.safeParse(input); if (!p.success) return { ok: false, error: "Check the highlighted fields", fieldErrors: p.error.flatten().fieldErrors };
  try {
    const body: AddressInput = p.data;
    await forward(id ? `/me/addresses/${encodeURIComponent(id)}` : "/me/addresses", { method: id ? "PUT" : "POST", body, auth: true });
    revalidatePath("/account/addresses"); return { ok: true };
  } catch (e) { return fail(e); }
}
export async function deleteAddress(id: string): Promise<ActionResult> {
  try { await forward(`/me/addresses/${encodeURIComponent(id)}`, { method: "DELETE", auth: true }); revalidatePath("/account/addresses"); return { ok: true }; } catch (e) { return fail(e); }
}
export async function setDefaultAddress(id: string): Promise<ActionResult> {
  try { await forward(`/me/addresses/${encodeURIComponent(id)}`, { method: "PUT", body: { isDefault: true }, auth: true }); revalidatePath("/account/addresses"); return { ok: true }; } catch (e) { return fail(e); }
}
export async function cancelOrder(id: string): Promise<ActionResult> {
  try { await forward<Order>(`/me/orders/${encodeURIComponent(id)}/cancel`, { method: "POST", auth: true }); revalidatePath("/account/orders"); revalidatePath(`/account/orders/${id}`); return { ok: true }; } catch (e) { return fail(e); }
}
export async function revokeSession(id: string): Promise<ActionResult> {
  try { await forward(`/auth/sessions/${encodeURIComponent(id)}`, { method: "DELETE", auth: true }); revalidatePath("/account/security"); return { ok: true }; } catch (e) { return fail(e); }
}
