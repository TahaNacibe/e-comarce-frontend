"use client";
import { ErrorState } from "@/components/common/state";
import { useTranslations } from "next-intl";

export default function ProductsError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("pages");
  return <div className="container py-16"><ErrorState title={t("productsError")} text={t("productsErrorHint")} onRetry={reset} /></div>;
}
