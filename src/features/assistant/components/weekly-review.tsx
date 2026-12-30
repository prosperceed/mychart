"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { buildWeeklyEvidence } from "../evidence/build";
import { useReport } from "../hooks/use-report";
import { FindingsList } from "./findings-list";
import { FailedState, ReportSummary, WritingState } from "./review-states";

interface WeeklyReviewProps {
  scope: { results: TradeResult[]; currency: string; timezone: string; now: number };
}

const pct = (value: number | null) => (value === null ? "–" : `${Math.round(value * 100)}%`);

export function WeeklyReview({ scope }: WeeklyReviewProps) {
  const evidence = useMemo(() => buildWeeklyEvidence(scope), [scope]);
  const report = useReport();
  const write = () => report.mutate(evidence);

  return (
    <div className="space-y-4">
      <section aria-label="Last 7 days" className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Closed", String(evidence.week.closedTrades)],
          ["Won", pct(evidence.week.winRate)],
          ["Result", `${evidence.week.netResult >= 0 ? "+" : ""}${evidence.week.netResult} ${evidence.currency}`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-surface-subtle px-2 py-2">
            <p className="text-[0.625rem] text-fg-subtle uppercase">{label}</p>
            <p className="font-mono text-[0.75rem] tabular-nums">{value}</p>
          </div>
        ))}
      </section>
      {report.isPending ? <WritingState label="Writing your weekly review" /> : null}
      {report.error ? <FailedState message={report.error.message} onRetry={write} /> : null}
      {report.data ? (
        <ReportSummary headline={report.data.report.headline} overview={report.data.report.overview} notes={report.data.report.dataNotes} saved={report.data.cached} />
      ) : null}
      {!report.data && !report.isPending ? (
        <Button size="sm" className="w-full" onClick={write}>
          Write my weekly review
        </Button>
      ) : null}
      <div className="space-y-2">
        <h3 className="text-[0.75rem] font-medium">Habits over the last {evidence.habitWindowDays} days</h3>
        <FindingsList findings={evidence.findings} report={report.data?.report} results={scope.results} />
      </div>
    </div>
  );
}
