"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu } from "lucide-react";
import type { Category } from "@repo/shared";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";
import { useTranslations } from "next-intl";

export function MobileMenu({ categories, storeName, locale }: { categories: Category[]; storeName: string; locale: "en" | "ar" | "fr" }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label={t("openMenu")}><Menu /></Button></SheetTrigger>
      <SheetContent side="left" title={storeName} description={t("siteNavigation")}>
        <nav className="flex-1 overflow-y-auto p-3" aria-label={t("mobile")}>
          <div className="mb-3"><LanguageSwitcher locale={locale} /></div>
          <ul className="space-y-1">
            <li><SheetClose asChild><Link href="/products" className="block rounded-xl px-3 py-3 text-sm font-medium hover:bg-tile">{t("allProducts")}</Link></SheetClose></li>
            {categories.map((c) => (
              <li key={c.id}>
                <button type="button" aria-expanded={expanded === c.id} onClick={() => setExpanded(expanded === c.id ? null : c.id)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-medium hover:bg-tile">
                  {c.name}<ChevronDown className={cn("size-4 transition-transform", expanded === c.id && "rotate-180")} aria-hidden />
                </button>
                {expanded === c.id && (
                  <ul className="ms-3 space-y-0.5 border-s ps-3">
                    <li><SheetClose asChild><Link href={`/products?category=${c.slug}`} className="block rounded-lg px-3 py-2 text-sm font-medium">{t("allCategory", { category: c.name })}</Link></SheetClose></li>
                    {(c.children ?? []).map((ch) => (
                      <li key={ch.id}><SheetClose asChild><Link href={`/products?category=${ch.slug}`} className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground">{ch.name}</Link></SheetClose></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            <li><SheetClose asChild><Link href="/products?onSale=true" className="block rounded-xl px-3 py-3 text-sm font-medium text-sale hover:bg-tile">{t("sale")}</Link></SheetClose></li>
            <li><SheetClose asChild><Link href="/about" className="block rounded-xl px-3 py-3 text-sm font-medium hover:bg-tile">{t("about")}</Link></SheetClose></li>
            <li><SheetClose asChild><Link href="/contact" className="block rounded-xl px-3 py-3 text-sm font-medium hover:bg-tile">{t("contact")}</Link></SheetClose></li>
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
