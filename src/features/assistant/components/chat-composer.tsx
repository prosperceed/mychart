"use client";

import { StopIcon } from "@heroicons/react/24/solid";
import { BorderBeam } from "border-beam";
import { useState } from "react";
import { useTheme } from "@/lib/theme-provider";
import { cn } from "@/lib/utils";

interface ChatComposerProps {
  pending: boolean;
  onSend: (question: string) => void;
  onStop: () => void;
}

const MAX_LENGTH = 2000;

export function ChatComposer({ pending, onSend, onStop }: ChatComposerProps) {
  const [draft, setDraft] = useState("");
  const { theme } = useTheme();
  const send = () => {
    if (!draft.trim() || pending) return;
    onSend(draft);
    setDraft("");
  };

  return (
    <form
      className="px-3 pt-2 pb-3"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <BorderBeam size="md" colorVariant="mono" staticColors theme={theme} active={pending} strength={0.7} borderRadius={14}>
        <div className="rounded-[14px] border border-border-strong bg-surface shadow-[0_10px_30px_-18px_rgba(0,0,0,0.45)] transition-colors focus-within:border-fg-subtle">
          <textarea
            aria-label="Your question"
            value={draft}
            maxLength={MAX_LENGTH}
            rows={2}
            placeholder="Ask about your trading history"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                send();
              }
            }}
            className="block max-h-40 min-h-[3.25rem] w-full resize-none bg-transparent px-3.5 pt-3 text-[0.8125rem] leading-relaxed outline-none placeholder:text-fg-subtle"
          />
          <div className="flex items-center justify-between gap-2 px-2 pb-2">
            <span className="pl-1.5 font-mono text-[0.625rem] text-fg-subtle">{draft.length > MAX_LENGTH * 0.8 ? `${draft.length}/${MAX_LENGTH}` : "Enter to send · Shift+Enter for a new line"}</span>
            {pending ? (
              <button type="button" onClick={onStop} aria-label="Stop the answer" className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-fg text-bg transition-opacity hover:opacity-85">
                <StopIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!draft.trim()}
                className={cn("h-7 rounded-lg px-3 text-[0.75rem] font-medium transition-colors", draft.trim() ? "bg-accent text-accent-fg hover:bg-accent/90" : "bg-surface-subtle text-fg-subtle")}
              >
                Ask
              </button>
            )}
          </div>
        </div>
      </BorderBeam>
    </form>
  );
}
