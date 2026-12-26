"use client";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { QuoteLine } from "@repo/shared";
import { Img } from "@/components/common/image";
import { Money } from "@/components/common/currency";
import { Badge } from "@/components/ui/badge";
import { useCart, type CartLine } from "@/stores/cart";
import { useTranslations } from "next-intl";

const ISSUE: Record<NonNullable<QuoteLine["issue"]>, "danger" | "warning"> = {
  OUT_OF_STOCK: "danger",
  LOW_STOCK: "warning",
  INACTIVE: "danger",
  PRICE_CHANGED: "warning",
};

export function CartLineRow({ line, quoteLine, compact }: { line: CartLine; quoteLine?: QuoteLine; compact?: boolean }) {
  const t = useTranslations("cart");
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const { snapshot: s } = line;
  const options = Object.entries(s.options).map(([k, v]) => `${k}: ${v}`).join(" · ");
  const issue = quoteLine?.issue;
  const label = `${s.title}${options ? `, ${options}` : ""}`;
  const size = compact ? "size-20" : "size-24 sm:size-28";

  return (
    <li className="flex gap-4 py-4">
      <Link href={`/products/${s.slug}`} className={`relative ${size} shrink-0 overflow-hidden rounded-xl`}><Img image={s.image} fill sizes="112px" alt="" /></Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/products/${s.slug}`} className="line-clamp-2 text-sm font-medium hover:underline">{s.title}</Link>
            {options && <p className="mt-0.5 text-xs text-muted-foreground">{options}</p>}
          </div>
          <Money amount={s.unitPrice * line.quantity} className="text-sm font-semibold" />
        </div>
        {issue && quoteLine && <Badge tone={ISSUE[issue]} className="mt-1.5 w-fit">
          {issue === "OUT_OF_STOCK" ? (quoteLine.available > 0 ? t("onlyAvailable", { count: quoteLine.available }) : t("outOfStock"))
            : issue === "LOW_STOCK" ? t("onlyLeft", { count: quoteLine.available })
              : issue === "INACTIVE" ? t("noLongerAvailable") : t("priceChanged")}
        </Badge>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="inline-flex items-center rounded-full border" role="group" aria-label={t("quantityFor", { product: label })}>
            <button type="button" className="grid size-8 place-items-center rounded-full hover:bg-tile disabled:opacity-40" aria-label={t("decreaseQuantity")} disabled={line.quantity <= 1} onClick={() => setQty(line.variantId, line.quantity - 1)}><Minus className="size-3.5" /></button>
            <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">{line.quantity}</span>
            <button type="button" className="grid size-8 place-items-center rounded-full hover:bg-tile disabled:opacity-40" aria-label={t("increaseQuantity")} disabled={line.quantity >= s.maxQty} onClick={() => setQty(line.variantId, line.quantity + 1)}><Plus className="size-3.5" /></button>
          </div>
          <button type="button" onClick={() => remove(line.variantId)} aria-label={`${t("removeItem")} ${label}`} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-sale"><Trash2 className="size-3.5" />{t("removeItem")}</button>
        </div>
      </div>
    </li>
  );
}
