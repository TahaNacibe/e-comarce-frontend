"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

export function WishlistLink() {
  const t = useTranslations("common");
  return <Link href="/account/wishlist" aria-label={t("wishlist")} className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "hidden sm:inline-flex")}><Heart /></Link>;
}
