import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/85",
        secondary: "bg-tile text-foreground hover:bg-muted",
        outline: "border border-input bg-background hover:bg-tile",
        ghost: "hover:bg-tile",
        destructive: "bg-sale text-white hover:bg-sale/90",
        link: "rounded-none text-foreground underline-offset-4 hover:underline",
      },
      size: { default: "h-11 px-6", sm: "h-9 px-4 text-[13px]", lg: "h-12 px-8 text-base", icon: "size-10 p-0", "icon-sm": "size-8 p-0" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, type = "button", ...props }, ref) => (
  <button ref={ref} type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
));
Button.displayName = "Button";
