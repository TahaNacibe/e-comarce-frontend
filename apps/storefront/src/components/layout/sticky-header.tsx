"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Sticky header with blur; hides on scroll down, shows on scroll up. */
export function StickyHeader({ children }: { children: React.ReactNode }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 8);
        if (Math.abs(y - last.current) > 8) { setHidden(y > last.current && y > 120); last.current = y; }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);
  return (
    <header className={cn("sticky top-0 z-40 bg-background/80 backdrop-blur-xl transition-transform duration-300", scrolled && "border-b", hidden && "-translate-y-full")}
      onFocusCapture={() => setHidden(false)}>
      {children}
    </header>
  );
}
