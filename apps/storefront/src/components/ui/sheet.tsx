"use client";
import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

const sides = {
  right: "sheet-right inset-y-0 right-0 h-full w-full max-w-md border-l",
  left: "sheet-left inset-y-0 left-0 h-full w-full max-w-sm border-r",
  bottom: "sheet-bottom inset-x-0 bottom-0 max-h-[88dvh] rounded-t-3xl border-t",
} as const;

export function SheetContent({ side = "right", className, children, title, description, ...props }:
  React.ComponentPropsWithoutRef<typeof Dialog.Content> & { side?: keyof typeof sides; title: string; description?: string }) {
  const t = useTranslations("common");
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="sheet-overlay fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
      <Dialog.Content
        aria-describedby={description ? undefined : undefined}
        className={cn("fixed z-50 flex flex-col bg-background shadow-2xl", sides[side], className)}
        {...props}
      >
        <div className="flex items-center justify-between gap-4 border-b px-5 py-4">
          <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
          <Dialog.Close className="grid size-9 place-items-center rounded-full hover:bg-tile" aria-label={t("closeDialog")}><X className="size-4" /></Dialog.Close>
        </div>
        {description ? <Dialog.Description className="sr-only">{description}</Dialog.Description> : <Dialog.Description className="sr-only">{title}</Dialog.Description>}
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
