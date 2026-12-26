import { Award, BadgeCheck, BadgePercent, Clock, CreditCard, Gift, Globe, Headphones, Heart, LifeBuoy, Lock, MapPin, Package, Phone, RotateCcw, ShieldCheck, Sparkles, Star, Store, Tag, Truck, Wallet, type LucideIcon } from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  truck: Truck, "credit-card": CreditCard, headphones: Headphones, "rotate-ccw": RotateCcw, "shield-check": ShieldCheck,
  gift: Gift, clock: Clock, star: Star, package: Package, heart: Heart, "badge-check": BadgeCheck,
  "badge-percent": BadgePercent, "map-pin": MapPin, wallet: Wallet, globe: Globe, lock: Lock,
  sparkles: Sparkles, phone: Phone, award: Award, store: Store, tag: Tag, "life-buoy": LifeBuoy,
};
export const BadgeIcon = ({ name, className }: { name: string; className?: string }) => {
  const I = MAP[name] ?? BadgeCheck; return <I className={className} aria-hidden />;
};
