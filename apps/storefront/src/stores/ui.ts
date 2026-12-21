"use client";
import { create } from "zustand";

interface UIState {
  cartOpen: boolean; mobileMenuOpen: boolean; activeMegaMenu: string | null; filtersSheetOpen: boolean;
  setCartOpen: (v: boolean) => void; setMobileMenuOpen: (v: boolean) => void;
  setActiveMegaMenu: (v: string | null) => void; setFiltersSheetOpen: (v: boolean) => void;
}
export const useUI = create<UIState>((set) => ({
  cartOpen: false, mobileMenuOpen: false, activeMegaMenu: null, filtersSheetOpen: false,
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),
  setActiveMegaMenu: (activeMegaMenu) => set({ activeMegaMenu }),
  setFiltersSheetOpen: (filtersSheetOpen) => set({ filtersSheetOpen }),
}));
