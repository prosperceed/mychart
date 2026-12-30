"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { cn } from "@/lib/utils";
import { buildFactSheet } from "../evidence/build";
import { useAssistantChat } from "../hooks/use-assistant-chat";

const STARTERS = ["Which symbols cost me the most?", "Do I trade differently after a loss?", "Which hours of the day work best for me?", "How did my last ten trades go?"];

export function AskPanel({ scope }: { scope: { results: TradeResult[]; currency: string; timezone: string; now: number } }) {
  const facts = useMemo(() => buildFactSheet(scope), [scope]);
  const { turns, pending, error, ask, stop, reset } = useAssistantChat();
  const [draft, setDraft] = useState("");
  const send = (question: string) => {
    if (!question.trim() || pending) return;
    setDraft("");
    void ask(question, facts);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {turns.length === 0 ? (
          <div className="space-y-2">
            <p className="text-[0.75rem] leading-relaxed text-fg-muted">Ask about your own trades. Answers use only the numbers Mychart has measured.</p>
            {STARTERS.map((starter) => (
              <button key={starter} type="button" onClick={() => send(starter)} className="block w-full rounded-lg border border-border px-3 py-2 text-left text-[0.75rem] transition-colors hover:bg-surface-subtle">
                {starter}
              </button>
            ))}
          </div>
        ) : null}
        {turns.map((turn, index) => (
          <p
            key={index}
            className={cn(
              "rounded-xl px-3 py-2 text-[0.8125rem] leading-relaxed whitespace-pre-wrap",
              turn.role === "user" ? "ml-6 bg-accent-tint" : "mr-2 bg-surface-subtle text-fg",
            )}
          >
            {turn.content || (pending && index === turns.length - 1 ? "Looking at your trades…" : "")}
          </p>
        ))}
        {error ? <p role="alert" className="text-[0.75rem] text-danger">{error}</p> : null}
      </div>
      <form
        className="space-y-2 border-t border-border px-4 py-3"
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
      >
        <textarea
          aria-label="Your question"
          value={draft}
          maxLength={2000}
          rows={2}
          placeholder="Ask about your trading history"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              send(draft);
            }
          }}
          className="w-full resize-none rounded-lg border border-border-strong bg-surface-subtle px-2.5 py-2 text-[0.8125rem] outline-none focus:border-accent"
        />
        <div className="flex justify-between gap-2">
          <Button type="button" size="sm" variant="ghost" onClick={reset} disabled={turns.length === 0}>
            Clear
          </Button>
          {pending ? (
            <Button type="button" size="sm" variant="outline" onClick={stop}>
              Stop
            </Button>
          ) : (
            <Button type="submit" size="sm" disabled={!draft.trim()}>
              Ask
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
