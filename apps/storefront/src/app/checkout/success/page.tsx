import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getMyOrder } from "@/lib/api/endpoints";
import { requireUser } from "@/lib/auth/session";
import { ApiError } from "@/lib/api/errors";
import { buttonVariants } from "@/components/ui/button";
import { Money } from "@/components/common/currency";
import { Img } from "@/components/common/image";
import { first, type SearchParamsInput } from "@/lib/utils";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("checkout");
  return { title: t("orderPlacedTitle"), robots: { index: false } };
}

export default async function Success({ searchParams }: { searchParams: Promise<SearchParamsInput> }) {
  const t = await getTranslations("checkout");
  const id = first((await searchParams).id); if (!id) notFound();
  await requireUser(`/checkout/success?id=${encodeURIComponent(id)}`);
  const order = await getMyOrder(id).catch((e) => { if (e instanceof ApiError && e.code === "NOT_FOUND") notFound(); throw e; });
  return (
    <div className="container py-14">
      <div className="text-center"><CheckCircle2 className="mx-auto size-14 text-success" aria-hidden /><h1 className="mt-4 text-3xl font-semibold tracking-tight">{t("orderPlacedTitle")}</h1>
        <p className="mt-2 text-muted-foreground">{t("orderConfirmationLead", { number: order.number })} <Money amount={order.total} className="font-semibold text-foreground" /> {t("orderConfirmationTail")}</p></div>
      <ul className="mt-8 divide-y rounded-3xl bg-tile px-6">
        {order.items.map((i) => (<li key={i.variantId} className="flex items-center gap-4 py-4"><span className="relative size-16 shrink-0 overflow-hidden rounded-xl"><Img image={i.image} fill sizes="64px" alt="" /></span>
          <span className="min-w-0 flex-1 text-sm"><span className="block font-medium">{i.title}</span><span className="text-muted-foreground">{Object.values(i.options).join(" / ")} · {t("quantityShort", { count: i.quantity })}</span></span><Money amount={i.lineTotal} className="text-sm font-medium" /></li>))}
      </ul>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href={`/account/orders/${order.id}`} className={buttonVariants()}>{t("viewOrder")}</Link><Link href="/products" className={buttonVariants({ variant: "outline" })}>{t("keepShopping")}</Link></div>
    </div>
  );
}
