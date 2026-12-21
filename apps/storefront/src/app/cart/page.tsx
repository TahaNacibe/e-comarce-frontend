import type { Metadata } from "next";
import { CartPage } from "@/components/checkout/cart-page";
import { Breadcrumbs } from "@/components/common/breadcrumbs";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };
export default function Cart() {
  return <div className="container py-8"><Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} /><h1 className="mb-8 mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Your cart</h1><CartPage /></div>;
}
