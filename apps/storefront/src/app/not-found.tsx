import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("pages");
  return (
    <div className="container flex min-h-[60dvh] flex-col items-center justify-center gap-4 py-20 text-center">
      <p className="text-6xl font-bold tracking-tight">404</p>
      <h1 className="text-2xl font-semibold">{t("notFound")}</h1>
      <p className="max-w-md text-muted-foreground">{t("notFoundHint")}</p>
      <div className="mt-2 flex gap-3"><Link href="/products" className={buttonVariants()}>{t("browseProducts")}</Link><Link href="/" className={buttonVariants({ variant: "outline" })}>{t("goHome")}</Link></div>
    </div>
  );
}
