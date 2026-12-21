import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { timingSafeEqual } from "node:crypto";

const body = z.object({ tags: z.array(z.string().max(100)).min(1).max(20) });

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a); const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/** Cache webhook: the API calls this so content edits show up immediately. */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = req.headers.get("x-revalidate-secret") ?? "";
  if (!secret || !safeEqual(secret, given)) return NextResponse.json({ success: false }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false }, { status: 422 });
  for (const tag of parsed.data.tags) revalidateTag(tag);
  return NextResponse.json({ success: true, revalidated: parsed.data.tags });
}
