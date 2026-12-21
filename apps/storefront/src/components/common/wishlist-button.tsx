"use client";
import { Heart } from "lucide-react";
import { useWishlist } from "@/stores/wishlist";
import { useSession } from "@/stores/session";
import { useFeatures } from "./features";
import { cn } from "@/lib/utils";

export function WishlistButton({ productId, title, className }: { productId: string; title: string; className?: string }) {
  const { wishlistEnabled } = useFeatures();
  const saved = useWishlist((s) => s.ids.has(productId));
  const toggle = useWishlist((s) => s.toggle);
  const signedIn = useSession((s) => Boolean(s.user));
  if (!wishlistEnabled) return null;
  return (
    <button type="button" aria-pressed={saved} aria-label={saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
      onClick={() => void toggle(productId, signedIn)}
      className={cn("grid size-9 place-items-center rounded-full bg-background/90 shadow-sm backdrop-blur transition hover:scale-105", className)}>
      <Heart className={cn("size-[18px]", saved && "fill-sale text-sale")} />
    </button>
  );
}
