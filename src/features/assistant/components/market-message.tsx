"use client";

import { useEffect } from "react";
import { runMarket } from "../hooks/use-assistant-thread";
import type { Turn } from "../store/assistant-store";
import { AssistantAvatar } from "./assistant-avatar";
import { CopyButton } from "./copy-button";
import { MarketSources } from "./market-sources";
import { SafeMarkdown } from "./safe-markdown";
import { ThinkingIndicator } from "./thinking-indicator";

type MarketTurn = Extract<Turn, { kind: "market" }>;

const time = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function MarketMessage({ turn }: { turn: MarketTurn }) {
  const { request, result } = turn;
  const started = result !== undefined;
  const label = request.question ? `Market context · ${request.symbol}` : `Market briefing · ${request.symbol}`;

  useEffect(() => {
    if (!started) void runMarket(turn.id, request);
  }, [started, request, turn.id]);

  return (
    <article className="group flex gap-2.5" aria-label={label}>
      <AssistantAvatar active={result?.status === "loading"} state="searching" />
      <div className="min-w-0 flex-1 space-y-3 pt-1">
        <p className="font-mono text-[0.625rem] tracking-[0.08em] text-fg-subtle uppercase">{label}</p>
        {!result || result.status === "loading" ? <ThinkingIndicator label="Researching the latest news and data" /> : null}
        {result?.status === "error" ? (
          <p className="text-[0.75rem] leading-relaxed text-fg-muted">
            Market context isn&apos;t available right now ({result.message}).{" "}
            <button type="button" onClick={() => void runMarket(turn.id, request)} className="font-medium text-fg underline underline-offset-2">
              Try again
            </button>
          </p>
        ) : null}
        {result?.status === "done" ? (
          <>
            <SafeMarkdown content={result.briefing.content} />
            <MarketSources sources={result.briefing.sources} />
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.625rem] leading-relaxed text-fg-subtle">
                Educational context, not financial advice. Researched {time.format(result.briefing.generatedAt)}
                {result.cached ? ", shared from the last hour" : ""}.
              </p>
              <div className="opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                <CopyButton text={result.briefing.content} />
              </div>
            </div>
          </>
        ) : null}
      </div>
    </article>
  );
}
