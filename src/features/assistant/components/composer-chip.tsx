"use client";

import { forwardRef, type ButtonHTMLAttributes, type ComponentType, type SVGProps } from "react";
import { cn } from "@/lib/utils";

interface ComposerChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
}

export const ComposerChip = forwardRef<HTMLButtonElement, ComposerChipProps>(function ComposerChip({ icon: Icon, label, className, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-[0.6875rem] font-medium text-fg-muted transition-colors hover:border-border-strong hover:text-fg disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </button>
  );
});
