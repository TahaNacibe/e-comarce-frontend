import { NextResponse } from "next/server";
import { getDeliveryCities } from "@/lib/delivery-catalog";

export async function GET(request: Request) {
  const countryCode = new URL(request.url).searchParams.get("countryCode") ?? "";
  try {
    return NextResponse.json({ cities: await getDeliveryCities(countryCode) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load the city catalog.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
