"use client";
import { createContext, useContext } from "react";
import type { SiteSettings } from "@repo/shared";

const DEFAULTS: SiteSettings["features"] = { reviewsEnabled: true, reviewsRequirePurchase: false, reviewsAutoApprove: false, wishlistEnabled: true, guestCheckout: false };
const Ctx = createContext<SiteSettings["features"]>(DEFAULTS);
export const FeaturesProvider = ({ features, children }: { features: SiteSettings["features"]; children: React.ReactNode }) => <Ctx.Provider value={features}>{children}</Ctx.Provider>;
export const useFeatures = () => useContext(Ctx);
