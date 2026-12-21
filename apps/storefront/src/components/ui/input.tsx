import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, type = "text", ...props }, ref) => (
  <input ref={ref} type={type} className={cn("h-11 w-full rounded-xl border border-input bg-background px-4 text-sm placeholder:text-muted-foreground disabled:opacity-50 aria-[invalid=true]:border-sale", className)} {...props} />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn("min-h-24 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm placeholder:text-muted-foreground disabled:opacity-50 aria-[invalid=true]:border-sale", className)} {...props} />
));
Textarea.displayName = "Textarea";

export function Field({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p role="alert" className="text-xs text-sale">{error}</p>}
    </div>
  );
}
