import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-9 w-full rounded-lg border border-border-strong bg-surface-subtle px-2.5 text-[0.8125rem] outline-none transition-colors focus:border-accent aria-invalid:border-danger";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  children?: ReactNode;
}

export function Field({ label, error, hint, children, className, ...props }: FieldProps) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1", className)}>
      <span className="text-[0.75rem] text-fg-muted">{label}</span>
      {children ?? <input aria-invalid={Boolean(error)} className={inputClass} {...props} />}
      {error ? (
        <span className="text-[0.6875rem] text-danger">{error}</span>
      ) : hint ? (
        <span className="text-[0.6875rem] text-fg-subtle">{hint}</span>
      ) : null}
    </label>
  );
}
