"use client";

import { useEffect, useMemo } from "react";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { buildTradeEvidence, buildWeeklyEvidence } from "../evidence/build";
import { runReview } from "../hooks/use-assistant-thread";
import type { Turn } from "../store/assistant-store";
import { AssistantAvatar } from "./assistant-avatar";
import { HabitsSummary } from "./habits-summary";
import { ReviewStats } from "./review-stats";
import { ThinkingIndicator } from "./thinking-indicator";

type ReviewTurn = Extract<Turn, { kind: "review" }>;
type Scope = { results: TradeResult[]; currency: string; timezone: string; now: number };

export function ReviewMessage({ turn, scope }: { turn: ReviewTurn; scope: Scope }) {
  const tradeId = turn.scope === "trade" ? turn.tradeId : null;
  const request = useMemo(() => (tradeId ? buildTradeEvidence(scope, tradeId) : buildWeeklyEvidence(scope)), [scope, tradeId]);
  const started = turn.result !== undefined;

  useEffect(() => {
    if (!started && request) void runReview(turn.id, request);
  }, [started, request, turn.id]);

  if (!request) return null;
  const result = turn.result;
  const report = result?.status === "done" ? result.report : undefined;
  const label = request.kind === "weekly" ? "Weekly review · last 7 days" : `Trade review · ${request.trade.symbol} ${request.trade.side}`;

  return (
    <article className="flex gap-2.5" aria-label={label}>
      <AssistantAvatar active={result?.status === "loading"} state="composing" />
      <div className="min-w-0 flex-1 space-y-3 pt-1">
        <p className="font-mono text-[0.625rem] tracking-[0.08em] text-fg-subtle uppercase">{label}</p>
        {result?.status === "loading" || !result ? <ThinkingIndicator label={request.kind === "weekly" ? "Writing your weekly review" : "Reviewing this trade"} state="composing" /> : null}
        {report ? (
          <div className="space-y-1.5">
            <h4 className="text-[0.875rem] leading-snug font-semibold text-fg">{report.headline}</h4>
            {report.overview ? <p className="text-[0.8125rem] leading-relaxed text-fg-muted">{report.overview}</p> : null}
          </div>
        ) : null}
        {result?.status === "error" ? (
          <p className="text-[0.75rem] leading-relaxed text-fg-muted">
            The written review isn&apos;t available right now ({result.message}). The measured habits below don&apos;t need it.{" "}
            <button type="button" onClick={() => void runReview(turn.id, request)} className="font-medium text-fg underline underline-offset-2">
              Try again
            </button>
          </p>
        ) : null}
        <ReviewStats request={request} />
        {request.findings.length ? <HabitsSummary findings={request.findings} report={report} results={scope.results} /> : null}
        {result?.status === "done" && result.cached ? <p className="text-[0.625rem] text-fg-subtle">Saved review. It is written again when your trades change.</p> : null}
      </div>
    </article>
  );
}
