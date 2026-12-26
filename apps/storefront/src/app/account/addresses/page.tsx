import type { Metadata } from "next";
import { AddressManager } from "@/components/account/address-manager";
import { getAddresses } from "@/lib/api/endpoints";
import { requireUser } from "@/lib/auth/session";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("account");
  return { title: t("addresses") };
}
export default async function AddressesPage() { await requireUser("/account/addresses"); return <AddressManager addresses={await getAddresses()} />; }
