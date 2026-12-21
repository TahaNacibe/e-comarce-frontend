import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60dvh] flex-col items-center justify-center gap-4 py-20 text-center">
      <p className="text-6xl font-bold tracking-tight">404</p>
      <h1 className="text-2xl font-semibold">We can't find that page</h1>
      <p className="max-w-md text-muted-foreground">The link may be broken or the page may have been removed.</p>
      <div className="mt-2 flex gap-3"><Link href="/products" className={buttonVariants()}>Browse products</Link><Link href="/" className={buttonVariants({ variant: "outline" })}>Go home</Link></div>
    </div>
  );
}
