"use client";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useUI } from "@/stores/ui";

export function FiltersSheet({ children, activeCount }: { children: React.ReactNode; activeCount: number }) {
  const open = useUI((s) => s.filtersSheetOpen); const setOpen = useUI((s) => s.setFiltersSheetOpen);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="lg:hidden"><SlidersHorizontal />Filters{activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground">{activeCount}</span>}</Button>
      </SheetTrigger>
      <SheetContent side="bottom" title="Filters" description="Filter the product list">
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        <div className="border-t p-4"><SheetClose asChild><Button size="lg" className="w-full">Show results</Button></SheetClose></div>
      </SheetContent>
    </Sheet>
  );
}
