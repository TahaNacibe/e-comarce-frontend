import { BadgeCheck, Clock, CreditCard, Gift, Headphones, Heart, Package, RotateCcw, ShieldCheck, Star, Truck, type LucideIcon } from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  truck: Truck, "credit-card": CreditCard, headphones: Headphones, "rotate-ccw": RotateCcw, "shield-check": ShieldCheck,
  gift: Gift, clock: Clock, star: Star, package: Package, heart: Heart,
};
export const BadgeIcon = ({ name, className }: { name: string; className?: string }) => {
  const I = MAP[name] ?? BadgeCheck; return <I className={className} aria-hidden />;
};
