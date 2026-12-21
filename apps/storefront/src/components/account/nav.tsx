"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, MapPin, Package, ShieldCheck, User } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [{ href: "/account", label: "Profile", icon: User }, { href: "/account/orders", label: "Orders", icon: Package }, { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart }, { href: "/account/security", label: "Security", icon: ShieldCheck }];

export function AccountNav() {
  const path = usePathname();
  return (
    <nav aria-label="Account" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
      {ITEMS.map(({ href, label, icon: I }) => {
        const on = href === "/account" ? path === href : path.startsWith(href);
        return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn("flex h-11 shrink-0 items-center gap-3 rounded-full px-4 text-sm font-medium", on ? "bg-primary text-primary-foreground" : "bg-tile hover:bg-muted lg:bg-transparent lg:hover:bg-tile")}><I className="size-4" />{label}</Link>;
      })}
    </nav>
  );
}
