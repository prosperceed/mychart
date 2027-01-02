"use client";

import { CalendarDaysIcon, PaperAirplaneIcon, PresentationChartBarIcon } from "@heroicons/react/24/outline";
import { StopIcon } from "@heroicons/react/24/solid";
import { BorderBeam } from "border-beam";
import { useState } from "react";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { useTheme } from "@/lib/theme-provider";
import { cn } from "@/lib/utils";
import { useAssistantStore } from "../store/assistant-store";
import { ComposerChip } from "./composer-chip";
import { TradePicker } from "./trade-picker";

interface AssistantComposerProps {
  results: TradeResult[];
  roomy: boolean;
  onSend: (question: string) => void;
  onStop: () => void;
}

const MAX_LENGTH = 2000;

export function AssistantComposer({ results, roomy, onSend, onStop }: AssistantComposerProps) {
  const [draft, setDraft] = useState("");
  const pending = useAssistantStore((state) => state.pending);
  const reviewWeek = useAssistantStore((state) => state.reviewWeek);
  const showHabits = useAssistantStore((state) => state.showHabits);
  const { theme } = useTheme();
  const send = () => {
    if (!draft.trim() || pending) return;
    onSend(draft);
    setDraft("");
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <BorderBeam size="md" colorVariant="mono" staticColors theme={theme} active={pending} strength={0.7} borderRadius={18}>
        <div className="rounded-[18px] border border-border bg-surface shadow-[0_24px_60px_-32px_rgba(17,19,18,0.35)] transition-colors focus-within:border-border-strong">
          <textarea
            aria-label="Ask about your trading history"
            value={draft}
            maxLength={MAX_LENGTH}
            rows={roomy ? 3 : 2}
            placeholder="Ask about your trades, or start a review below"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                send();
              }
            }}
            className={cn("block w-full resize-none bg-transparent px-4 pt-3.5 leading-relaxed outline-none placeholder:text-fg-subtle", roomy ? "min-h-[5.5rem] text-[0.9375rem]" : "min-h-[3.75rem] text-[0.8125rem]")}
          />
          <div className="flex items-end justify-between gap-2 px-2.5 pb-2.5">
            <div className="flex flex-wrap gap-1.5">
              <ComposerChip icon={CalendarDaysIcon} label="Weekly review" onClick={reviewWeek} disabled={pending} />
              <TradePicker results={results} disabled={pending} />
              <ComposerChip icon={PresentationChartBarIcon} label="My habits" onClick={showHabits} disabled={pending} />
            </div>
            {pending ? (
              <button type="button" onClick={onStop} aria-label="Stop the answer" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-fg text-bg transition-opacity hover:opacity-85">
                <StopIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Ask"
                disabled={!draft.trim()}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg shadow-[0_6px_16px_-8px_var(--accent)] transition-opacity hover:opacity-90 disabled:bg-surface-subtle disabled:text-fg-subtle disabled:shadow-none"
              >
                <PaperAirplaneIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </BorderBeam>
    </form>
  );
}
