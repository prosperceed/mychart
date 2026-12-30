"use client";

import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { useEffect, useMemo, useRef } from "react";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { buildFactSheet } from "../evidence/build";
import { REMEMBERED_QUESTIONS, useAssistantChat } from "../hooks/use-assistant-chat";
import { ChatComposer } from "./chat-composer";
import { ChatEmpty } from "./chat-empty";
import { ChatMessage } from "./chat-message";

const STICK_PX = 80;

export function AskPanel({ scope }: { scope: { results: TradeResult[]; currency: string; timezone: string; now: number } }) {
  const facts = useMemo(() => buildFactSheet(scope), [scope]);
  const { turns, pending, error, ask, stop, reset } = useAssistantChat();
  const scroller = useRef<HTMLDivElement>(null);
  const send = (question: string) => void ask(question, facts);

  useEffect(() => {
    const element = scroller.current;
    if (element && element.scrollHeight - element.scrollTop - element.clientHeight < STICK_PX * 4) {
      element.scrollTo({ top: element.scrollHeight });
    }
  }, [turns]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {turns.length ? (
        <div className="flex h-9 shrink-0 items-center justify-between border-b border-border px-4">
          <span className="text-[0.6875rem] text-fg-subtle">Remembers your last {REMEMBERED_QUESTIONS} questions</span>
          <button type="button" onClick={reset} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[0.6875rem] text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg">
            <ArrowPathIcon className="h-3.5 w-3.5" aria-hidden="true" />
            New chat
          </button>
        </div>
      ) : null}
      <div ref={scroller} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4" aria-live="polite">
        {turns.length === 0 ? <ChatEmpty onPick={send} /> : null}
        {turns.map((turn, index) => (
          <ChatMessage key={index} turn={turn} live={pending && index === turns.length - 1} />
        ))}
        {error ? (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger-tint px-3 py-2 text-[0.75rem] leading-relaxed text-danger">
            {error}
          </p>
        ) : null}
      </div>
      <ChatComposer pending={pending} onSend={send} onStop={stop} />
    </div>
  );
}
