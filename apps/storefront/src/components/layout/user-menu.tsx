"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Heart, LogOut, Moon, Package, Sun, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { InitialsAvatar } from "@/components/common/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/stores/session";
import { useWishlist } from "@/stores/wishlist";
import { refreshSession } from "@/lib/session-client";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

export function UserMenu() {
  const t = useTranslations("account");
  const { user, ready } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey); document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [open]);

  if (!ready) return <Skeleton className="size-9 rounded-full" />;
  if (!user) return <Link href="/login" className={cn(buttonVariants({ size: "sm" }), "ml-1")}>{t("signIn")}</Link>;

  const logout = async () => {
    setOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    useWishlist.getState().hydrate([]);
    await refreshSession();
    toast.success(t("signedOut"));
    router.push("/"); router.refresh();
  };
  const item = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-tile";

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={t("accountMenu")} onClick={() => setOpen((v) => !v)} className="rounded-full">
        <InitialsAvatar name={user.name} size={36} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border bg-background p-2 shadow-2xl">
          <div className="px-3 py-2.5"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div>
          <div className="my-1 h-px bg-border" />
          <Link role="menuitem" href="/account" onClick={() => setOpen(false)} className={item}><UserIcon className="size-4" />{t("profile")}</Link>
          <Link role="menuitem" href="/account/orders" onClick={() => setOpen(false)} className={item}><Package className="size-4" />{t("myOrders")}</Link>
          <Link role="menuitem" href="/account/wishlist" onClick={() => setOpen(false)} className={item}><Heart className="size-4" />{t("wishlist")}</Link>
          <button role="menuitem" type="button" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} className={item}>
            {resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}            {resolvedTheme === "dark" ? t("lightTheme") : t("darkTheme")}
          </button>
          <div className="my-1 h-px bg-border" />
          <button role="menuitem" type="button" onClick={logout} className={item}><LogOut className="size-4" />{t("signOut")}</button>
        </div>
      )}
    </div>
  );
}
