"use client";
import { create } from "zustand";
import { toast } from "sonner";

interface WishlistState {
  ids: Set<string>;
  hydrate: (ids: string[]) => void;
  has: (id: string) => boolean;
  toggle: (id: string, signedIn: boolean, messages: { signIn: string; signInToSaveWishlist: string; wishlistUpdateError: string }) => Promise<void>;
}

export const useWishlist = create<WishlistState>((set, get) => ({
  ids: new Set(),
  hydrate: (ids) => set({ ids: new Set(ids) }),
  has: (id) => get().ids.has(id),
  toggle: async (id, signedIn, messages) => {
    if (!signedIn) {
      toast(messages.signInToSaveWishlist, { action: { label: messages.signIn, onClick: () => { window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`; } } });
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
      toast.error(messages.wishlistUpdateError);
    }
  },
}));
