import { cn, hashHue, initials } from "@/lib/utils";

/** Circle with the user's initials; background hue is deterministic from the name and works in both themes. */
export function InitialsAvatar({ name, size = 36, className }: { name: string; size?: number; className?: string }) {
  const hue = hashHue(name);
  return (
    <span aria-hidden className={cn("inline-grid shrink-0 select-none place-items-center rounded-full font-semibold", className)}
      style={{ width: size, height: size, fontSize: size * 0.38, backgroundColor: `hsl(${hue} 45% 38%)`, color: "hsl(0 0% 98%)" }}>
      {initials(name)}
    </span>
  );
}
