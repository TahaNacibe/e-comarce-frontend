"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emailSchema } from "@repo/shared";

/** UI only in v1: there is no newsletter route in the API contract. */
export function NewsletterForm({ dark }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = emailSchema.safeParse(email);
    if (!r.success) { setError(r.error.issues[0]?.message); return; }
    setError(undefined); setEmail(""); toast.success("Thanks. You're on the list.");
  };
  return (
    <form onSubmit={submit} noValidate className="w-full max-w-md" aria-label="Newsletter">
      <div className="flex gap-2">
        <div className="flex-1">
          <label htmlFor="nl-email" className="sr-only">Email address</label>
          <Input id="nl-email" type="email" autoComplete="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(error)} className={dark ? "border-transparent bg-background text-foreground" : ""} />
        </div>
        <Button type="submit" variant={dark ? "secondary" : "default"}>Subscribe</Button>
      </div>
      {error && <p role="alert" className="mt-1.5 text-xs text-sale">{error}</p>}
    </form>
  );
}
