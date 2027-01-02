"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import { buildFactSheet } from "../evidence/build";
import { useAssistantScope } from "../hooks/use-assistant-scope";
import { useConversationSync } from "../hooks/use-conversation-sync";
import { useMarketRequest } from "../hooks/use-market-request";
import { askAssistant, continueAnswer, stopAssistant } from "../hooks/use-assistant-thread";
import { useAssistantStore } from "../store/assistant-store";
import { AssistantComposer } from "./assistant-composer";
import { AssistantGreeting } from "./assistant-greeting";
import { AssistantThread } from "./assistant-thread";

const STARTERS = ["Which symbols cost me the most?", "Do I trade differently after a loss?", "Which hours of the day work best for me?"];
const marketStarters = (symbol: string) => ["What is on the economic calendar this week?", `How has ${symbol} reacted to inflation surprises?`, "What do markets expect from the next central bank meeting?"];
const NOTES = { trading: "Educational feedback on your own trades, not financial advice.", markets: "Educational context, not financial advice." };

export function AssistantSurface({ roomy }: { roomy: boolean }) {
  const { scope, loading } = useAssistantScope();
  useConversationSync();
  const turns = useAssistantStore((state) => state.turns);
  const error = useAssistantStore((state) => state.error);
  const mode = useAssistantStore((state) => state.mode);
  const askMarket = useAssistantStore((state) => state.askMarket);
  const market = useMarketRequest();
  const facts = useMemo(() => (scope ? buildFactSheet(scope) : null), [scope]);
  const scroller = useRef<HTMLDivElement>(null);
  const ask = (question: string) => {
    if (mode === "markets") askMarket(market.build(question));
    else if (facts) void askAssistant(question, facts);
  };
  const resume = (answerId: string) => {
    if (facts) void continueAnswer(answerId, facts);
  };
  const starters = mode === "markets" ? marketStarters(market.symbol) : STARTERS;
  const note = NOTES[mode];

  useEffect(() => {
    const element = scroller.current;
    if (element) element.scrollTo({ top: element.scrollHeight });
  }, [turns]);

  if (loading || !scope) return <p className="px-4 py-6 text-[0.8125rem] text-fg-muted">Loading your trades…</p>;
  const composer = <AssistantComposer results={scope.results} roomy={roomy} onSend={ask} onStop={stopAssistant} />;
  const width = roomy ? "mx-auto w-full max-w-2xl" : "w-full";

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(60%_50%_at_50%_80%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent)]" />
      {turns.length === 0 ? (
        <div className={cn("relative flex flex-1 flex-col justify-center gap-6 overflow-y-auto py-6", roomy ? "px-8" : "px-4")}>
          <AssistantGreeting roomy={roomy} />
          <div className={width}>{composer}</div>
          <div className={cn("flex flex-wrap justify-center gap-1.5", width)}>
            {starters.map((starter) => (
              <button key={starter} type="button" onClick={() => ask(starter)} className="rounded-full border border-border bg-surface/70 px-3 py-1 text-[0.6875rem] text-fg-muted transition-colors hover:border-border-strong hover:text-fg">
                {starter}
              </button>
            ))}
          </div>
          <p className="text-center text-[0.625rem] text-fg-subtle">{note}</p>
        </div>
      ) : (
        <>
          <div ref={scroller} className={cn("relative min-h-0 flex-1 overflow-y-auto py-5", roomy ? "px-8" : "px-4")} aria-live="polite">
            <div className={cn("space-y-6", width)}>
              <AssistantThread turns={turns} scope={scope} onContinue={resume} />
              {error ? <p role="alert" className="rounded-xl border border-danger/30 bg-danger-tint px-3 py-2 text-[0.75rem] leading-relaxed text-danger">{error}</p> : null}
            </div>
          </div>
          <div className={cn("relative shrink-0 pt-2 pb-3", roomy ? "px-8" : "px-3")}>
            <div className={width}>{composer}</div>
            <p className="mt-2 text-center text-[0.625rem] text-fg-subtle">{note}</p>
          </div>
        </>
      )}
    </div>
  );
}
