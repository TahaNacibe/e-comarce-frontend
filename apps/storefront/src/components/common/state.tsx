import Link from "next/link";
import { AlertTriangle, PackageSearch } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function EmptyState({ title, text, action, icon }: { title: string; text?: string; action?: { label: string; href: string }; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-tile px-6 py-16 text-center">
      <div className="grid size-14 place-items-center rounded-full bg-background text-muted-foreground">{icon ?? <PackageSearch className="size-6" />}</div>
      <h2 className="text-lg font-semibold">{title}</h2>
      {text && <p className="max-w-sm text-sm text-muted-foreground">{text}</p>}
      {action && <Link href={action.href} className={buttonVariants({ className: "mt-2" })}>{action.label}</Link>}
    </div>
  );
}

export function ErrorState({ title, text, onRetry }: { title?: string; text?: string; onRetry?: () => void }) {
  const t = useTranslations("common");
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl bg-tile px-6 py-14 text-center">
      <div className="grid size-14 place-items-center rounded-full bg-background text-sale"><AlertTriangle className="size-6" /></div>
      <h2 className="text-lg font-semibold">{title ?? t("error")}</h2>
      {text && <p className="max-w-sm text-sm text-muted-foreground">{text}</p>}
      {onRetry && <Button variant="outline" onClick={onRetry}>{t("tryAgain")}</Button>}
    </div>
  );
}
