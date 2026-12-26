"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useTranslations } from "next-intl";

type Err = Error & { digest?: string; code?: string };
export default function Error({ error, reset }: { error: Err; reset: () => void }) {
  const t = useTranslations("pages");
  const common = useTranslations("common");
  useEffect(() => { console.error(error); }, [error]);
  const throttled = error.message.toLowerCase().includes("too many");
  return (
    <div className="container flex min-h-[50dvh] flex-col items-center justify-center gap-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">{throttled ? t("slowDown") : common("error")}</h1>
      <p className="max-w-md text-muted-foreground">{throttled ? t("rateLimitError") : t("pageError")}</p>
      <div className="flex gap-3"><Button onClick={reset}>{t("tryAgain")}</Button><Link href="/products" className={buttonVariants({ variant: "outline" })}>{t("backToProducts")}</Link></div>
      {error.digest && <p className="text-xs text-muted-foreground">{t("reference", { id: error.digest })}</p>}
    </div>
  );
}
