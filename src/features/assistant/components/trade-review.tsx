"use client";

import { XMarkIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { buildTradeEvidence } from "../evidence/build";
import { useReport } from "../hooks/use-report";
import { useAssistantUiStore } from "../store/assistant-ui-store";
import { FindingsList } from "./findings-list";
import { FailedState, ReportSummary, WritingState } from "./review-states";

interface TradeReviewProps {
  tradeId: string;
  scope: { results: TradeResult[]; currency: string; timezone: string; now: number };
}

const LABELS: Record<string, string> = {
  holdVsMedianHold: "Hold time vs your median",
  openedAfterLoss: "Opened after a loss",
  minutesSincePreviousClose: "Minutes since your previous trade closed",
  plannedRewardToRisk: "Planned reward to risk",
  exitedAtTarget: "Closed at the target",
  exitedAtStop: "Closed at the stop",
  stopChanges: "Stop changes recorded",
  stopWidened: "Stop widened after entry",
  sameSymbolTrades: "Other trades on this symbol",
  sameSymbolWinRate: "Win rate on this symbol",
  sameSymbolAverageResult: "Average result on this symbol",
};

const show = (value: number | string | boolean) => (typeof value === "boolean" ? (value ? "Yes" : "No") : String(value));

export function TradeReview({ tradeId, scope }: TradeReviewProps) {
  const evidence = useMemo(() => buildTradeEvidence(scope, tradeId), [scope, tradeId]);
  const close = useAssistantUiStore((state) => state.reviewTrade);
  const report = useReport();
  if (!evidence) return null;
  const write = () => report.mutate(evidence);
  const { trade } = evidence;

  return (
    <section aria-label="Trade review" className="space-y-3 rounded-xl border border-border p-3">
      <header className="flex items-center justify-between">
        <h3 className="font-mono text-[0.8125rem] font-medium">
          {trade.symbol} · {trade.side}
          {trade.result !== null ? ` · ${trade.result >= 0 ? "+" : ""}${trade.result} ${evidence.currency}` : ""}
        </h3>
        <button type="button" aria-label="Close trade review" onClick={() => close(null)} className="h-6 w-6 text-fg-subtle hover:text-fg">
          <XMarkIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-[0.6875rem]">
        {Object.entries(evidence.context).map(([key, value]) => (
          <div key={key} className="contents">
            <dt className="text-fg-subtle">{LABELS[key] ?? key}</dt>
            <dd className="text-right font-mono tabular-nums">{show(value)}</dd>
          </div>
        ))}
      </dl>
      {report.isPending ? <WritingState label="Reviewing this trade" /> : null}
      {report.error ? <FailedState message={report.error.message} onRetry={write} /> : null}
      {report.data ? <ReportSummary headline={report.data.report.headline} overview={report.data.report.overview} notes={report.data.report.dataNotes} saved={report.data.cached} /> : null}
      {!report.data && !report.isPending ? (
        <Button size="sm" variant="outline" className="w-full" onClick={write}>
          Review this trade
        </Button>
      ) : null}
      {evidence.findings.length ? <FindingsList findings={evidence.findings} report={report.data?.report} results={scope.results} /> : null}
    </section>
  );
}
