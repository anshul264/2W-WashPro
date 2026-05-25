"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const spinnerVariants = cva("animate-spin rounded-full border-b-2", {
  variants: {
    color: {
      default: "border-primary",
      destructive: "border-destructive",
      accent: "border-accent",
      muted: "border-muted-foreground",
      white: "border-white",
    },
    size: {
      small: "h-6 w-6 border-2",
      medium: "h-8 w-8 border-[3px]",
      large: "h-12 w-12 border-4",
    },
  },
  defaultVariants: {
    color: "default",
    size: "medium",
  },
});

export interface SpinnerProps extends VariantProps<typeof spinnerVariants> {
  className?: string;
}

export function Spinner({ color, size, className }: SpinnerProps) {
  return <div className={cn(spinnerVariants({ color, size, className }))} />;
}
