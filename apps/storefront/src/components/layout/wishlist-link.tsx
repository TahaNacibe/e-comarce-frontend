"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function WishlistLink() {
  return <Link href="/account/wishlist" aria-label="Wishlist" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "hidden sm:inline-flex")}><Heart /></Link>;
}
