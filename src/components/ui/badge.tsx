import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[0.65rem] font-medium tracking-[0.04em] uppercase",
  {
    variants: {
      variant: {
        neutral: "border border-border bg-surface/70 text-fg-muted",
        accent: "bg-accent-tint text-accent",
        subtle: "bg-surface-subtle text-fg-subtle",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
