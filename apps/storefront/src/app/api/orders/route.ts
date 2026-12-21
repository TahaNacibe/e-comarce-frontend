import { createOrderSchema, type Order } from "@repo/shared";
import { forward, readJson, errorResponse, ok } from "@/lib/auth/bff";
import { hasSession } from "@/lib/auth/bff";

export async function POST(req: Request) {
  try {
    const body = await readJson(req, createOrderSchema);
    const auth = await hasSession();
    const { data } = await forward<Order>("/public/orders", { method: "POST", body, auth });
    return ok({ id: data.id, number: data.number });
  } catch (e) { return errorResponse(e); }
}
