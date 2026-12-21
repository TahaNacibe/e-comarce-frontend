"use client";
import { ErrorState } from "@/components/common/state";
import { friendlyMessage } from "@/lib/api/errors";

export default function ProductsError({ error, reset }: { error: Error; reset: () => void }) {
  return <div className="container py-16"><ErrorState title="We couldn't load the products" text={friendlyMessage(error)} onRetry={reset} /></div>;
}
