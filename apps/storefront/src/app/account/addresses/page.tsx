import type { Metadata } from "next";
import { AddressManager } from "@/components/account/address-manager";
import { getAddresses } from "@/lib/api/endpoints";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Addresses" };
export default async function AddressesPage() { await requireUser("/account/addresses"); return <AddressManager addresses={await getAddresses()} />; }
