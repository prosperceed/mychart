"use client";

import { cn } from "@/lib/utils";
import { useAssistantStore, type AssistantMode } from "../store/assistant-store";

const MODES: Array<{ value: AssistantMode; label: string }> = [
  { value: "trading", label: "My trading" },
  { value: "markets", label: "Markets" },
];

export function ModeSwitch({ disabled }: { disabled: boolean }) {
  const mode = useAssistantStore((state) => state.mode);
  const setMode = useAssistantStore((state) => state.setMode);
  return (
    <div role="radiogroup" aria-label="What to ask about" className="inline-flex h-7 shrink-0 rounded-lg border border-border bg-surface-subtle p-0.5">
      {MODES.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={mode === option.value}
          disabled={disabled}
          onClick={() => setMode(option.value)}
          className={cn(
            "rounded-md px-2.5 text-[0.6875rem] font-medium transition-colors disabled:opacity-50",
            mode === option.value ? "bg-surface text-fg shadow-[0_1px_2px_rgba(17,19,18,0.12)]" : "text-fg-muted hover:text-fg",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
