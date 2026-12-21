"use client";
import { create } from "zustand";
import { toast } from "sonner";

interface WishlistState {
  ids: Set<string>;
  hydrate: (ids: string[]) => void;
  has: (id: string) => boolean;
  toggle: (id: string, signedIn: boolean) => Promise<void>;
}

export const useWishlist = create<WishlistState>((set, get) => ({
  ids: new Set(),
  hydrate: (ids) => set({ ids: new Set(ids) }),
  has: (id) => get().ids.has(id),
  toggle: async (id, signedIn) => {
    if (!signedIn) {
      toast("Sign in to save items to your wishlist", { action: { label: "Sign in", onClick: () => { window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`; } } });
      return;
    }
    const had = get().ids.has(id);
    const next = new Set(get().ids);
    if (had) next.delete(id); else next.add(id);
    set({ ids: next }); // optimistic
    try {
      const res = await fetch(`/api/wishlist/${encodeURIComponent(id)}`, { method: had ? "DELETE" : "PUT" });
      if (!res.ok) throw new Error("failed");
    } catch {
      const rollback = new Set(get().ids);
      if (had) rollback.add(id); else rollback.delete(id);
      set({ ids: rollback });
      toast.error("Couldn't update your wishlist. Try again.");
    }
  },
}));
