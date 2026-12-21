"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { friendlyMessage } from "@/lib/api/errors";

type Err = Error & { digest?: string; code?: string };
export default function Error({ error, reset }: { error: Err; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  const throttled = error.message.toLowerCase().includes("too many");
  return (
    <div className="container flex min-h-[50dvh] flex-col items-center justify-center gap-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">{throttled ? "Slow down for a moment" : "Something went wrong"}</h1>
      <p className="max-w-md text-muted-foreground">{throttled ? friendlyMessage(error) : "We couldn't load this page. Try again, or head back to the shop."}</p>
      <div className="flex gap-3"><Button onClick={reset}>Try again</Button><Link href="/products" className={buttonVariants({ variant: "outline" })}>Back to products</Link></div>
      {error.digest && <p className="text-xs text-muted-foreground">Reference: {error.digest}</p>}
    </div>
  );
}
