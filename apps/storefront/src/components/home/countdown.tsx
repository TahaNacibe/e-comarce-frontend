"use client";
import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown({ endsAt }: { endsAt: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const end = new Date(endsAt).getTime();
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, [endsAt]);
  if (left === null) return <div className="h-[72px]" aria-hidden />;
  if (left === 0) return <p className="text-sm font-medium">This offer has ended</p>;
  const s = Math.floor(left / 1000);
  const parts = [["Days", Math.floor(s / 86400)], ["Hours", Math.floor((s % 86400) / 3600)], ["Min", Math.floor((s % 3600) / 60)], ["Sec", s % 60]] as const;
  return (
    <div role="timer" aria-label="Time left" className="flex gap-2">
      {parts.map(([label, v]) => (
        <div key={label} className="grid w-16 place-items-center rounded-2xl bg-black/45 px-2 py-2.5 text-white backdrop-blur">
          <span className="text-2xl font-semibold tabular-nums leading-none">{pad(v)}</span><span className="mt-1 text-[11px] opacity-80">{label}</span>
        </div>
      ))}
    </div>
  );
}
