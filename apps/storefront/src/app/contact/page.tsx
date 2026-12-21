import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSite } from "@/lib/api/endpoints";

export const metadata: Metadata = { title: "Contact" };
export const revalidate = 300;
export default async function Contact() {
  const { contact, map, storeName } = await getSite();
  const items = [contact.email && { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` }, contact.phone && { icon: Phone, label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` }, contact.address && { icon: MapPin, label: "Visit us", value: contact.address }].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];
  const osm = map ? `https://www.openstreetmap.org/?mlat=${map.lat}&mlon=${map.lng}#map=${map.zoom ?? 14}/${map.lat}/${map.lng}` : undefined;
  return (
    <div className="container py-12"><h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Contact {storeName}</h1><p className="mt-3 max-w-xl text-muted-foreground">Questions about an order or a product? We reply within one working day.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-[1fr_1.2fr]"><ul className="space-y-4">{items.map(({ icon: I, label, value, href }) => (<li key={label} className="flex items-center gap-4 rounded-2xl bg-tile p-5"><span className="grid size-11 place-items-center rounded-full bg-background"><I className="size-5" /></span><div><p className="text-sm text-muted-foreground">{label}</p>{href ? <a href={href} className="font-medium hover:underline">{value}</a> : <p className="font-medium">{value}</p>}</div></li>))}</ul>
        {map && <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-3xl bg-tile p-8 text-center"><MapPin className="size-8" /><p className="font-medium">{map.label ?? "Our location"}</p>{map.embedUrl ? <iframe title="Map" src={map.embedUrl} loading="lazy" className="h-72 w-full rounded-2xl border-0" /> : <a href={osm} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4">Open in OpenStreetMap</a>}</div>}</div></div>
  );
}
