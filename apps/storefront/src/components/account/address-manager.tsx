"use client";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { addressSchema, type Address, type AddressInput } from "@repo/shared";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { AddressFields } from "@/components/checkout/address-fields";
import { deleteAddress, saveAddress, setDefaultAddress } from "@/app/account/actions";

function AddressSheet({ address, open, onClose }: { address: Address | null; open: boolean; onClose: () => void }) {
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<AddressInput>({ resolver: zodResolver(addressSchema), values: address ? { ...address } : { fullName: "", phone: "", line1: "", city: "", country: "", isDefault: false } });
  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) { onClose(); reset(); } }}>
      <SheetContent title={address ? "Edit address" : "New address"} description="Address form">
        <form noValidate className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit(async (v) => {
          const r = await saveAddress(address?.id ?? null, v);
          if (r.ok) { toast.success("Address saved"); onClose(); } else { toast.error(r.error); Object.entries(r.fieldErrors ?? {}).forEach(([k, m]) => setError(k as "line1", { message: m?.[0] })); }
        })}>
          <div className="flex-1 space-y-4 overflow-y-auto p-5"><AddressFields register={register} errors={errors} />
            <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" className="size-4 accent-[hsl(var(--primary))]" {...register("isDefault")} />Make this my default address</label></div>
          <div className="border-t p-4"><Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save address"}</Button></div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export function AddressManager({ addresses }: { addresses: Address[] }) {
  const [editing, setEditing] = useState<Address | null>(null); const [open, setOpen] = useState(false); const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, ok: string) => start(async () => { const r = await fn(); r.ok ? toast.success(ok) : toast.error(r.error ?? "Something went wrong"); });
  return (
    <div>
      <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-semibold">Addresses</h2><Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus />Add address</Button></div>
      {!addresses.length ? <div className="flex flex-col items-center gap-2 rounded-2xl bg-tile px-6 py-14 text-center"><MapPin className="size-6 text-muted-foreground" /><p className="font-medium">No saved addresses</p><p className="text-sm text-muted-foreground">Add one to check out faster.</p></div> : (
        <ul className="grid gap-4 md:grid-cols-2">{addresses.map((a) => (
          <li key={a.id} className="flex flex-col rounded-2xl bg-tile p-5 text-sm"><div className="mb-2 flex items-center gap-2"><p className="font-semibold">{a.label ?? a.fullName}</p>{a.isDefault && <Badge tone="dark">Default</Badge>}</div>
            <p className="text-muted-foreground">{a.fullName}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}{a.region ? `, ${a.region}` : ""} {a.postalCode}<br />{a.country} · {a.phone}</p>
            <div className="mt-4 flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => { setEditing(a); setOpen(true); }}><Pencil />Edit</Button>
              {!a.isDefault && <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => setDefaultAddress(a.id), "Default address updated")}>Make default</Button>}
              <Button size="sm" variant="ghost" disabled={pending} aria-label={`Delete address ${a.label ?? a.line1}`} onClick={() => { if (window.confirm("Delete this address?")) run(() => deleteAddress(a.id), "Address deleted"); }}><Trash2 />Delete</Button></div></li>))}</ul>)}
      <AddressSheet address={editing} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
