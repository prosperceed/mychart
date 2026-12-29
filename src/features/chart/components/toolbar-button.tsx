"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ToolbarButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  hint?: string;
  active?: boolean;
  side?: "top" | "bottom" | "left" | "right";
  children: ReactNode;
}

export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  function ToolbarButton({ label, hint, active, side = "bottom", className, children, ...props }, ref) {
    return (
      <Tooltip
        side={side}
        content={
          <span className="flex items-center gap-2">
            {label}
            {hint ? <span className="font-mono opacity-60">{hint}</span> : null}
          </span>
        }
      >
        <button
          ref={ref}
          type="button"
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-lg px-1.5 text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-35",
            active && "bg-accent-tint text-accent hover:bg-accent-tint hover:text-accent",
            className,
          )}
          {...props}
        >
          {children}
        </button>
      </Tooltip>
    );
  },
);
