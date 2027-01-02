"use client";

import { useState } from "react";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { PATTERN_LABELS } from "../patterns/thresholds";
import type { Finding } from "../patterns/types";
import type { StoredReport } from "../schemas/report.schema";
import { HabitRow } from "./habit-row";

interface HabitsSummaryProps {
  findings: Finding[];
  report?: StoredReport;
  results: TradeResult[];
}

export function HabitsSummary({ findings, report, results }: HabitsSummaryProps) {
  const [showThin, setShowThin] = useState(false);
  const explained = new Map(report?.findings.map((item) => [item.pattern, item]));
  const measured = findings.filter((finding) => finding.status !== "insufficient").sort((a, b) => (a.status === b.status ? 0 : a.status === "found" ? -1 : 1));
  const thin = findings.filter((finding) => finding.status === "insufficient");
  const seen = measured.filter((finding) => finding.status === "found").length;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface/60">
      <p className="border-b border-border px-3 py-2 text-[0.6875rem] text-fg-subtle">
        {seen} seen · {measured.length - seen} clear{thin.length ? ` · ${thin.length} need more trades` : ""}
      </p>
      <ul>
        {measured.map((finding) => (
          <HabitRow key={finding.pattern} finding={finding} explained={explained.get(finding.pattern)} results={results} />
        ))}
      </ul>
      {thin.length ? (
        <div className={measured.length ? "border-t border-border" : undefined}>
          <button type="button" aria-expanded={showThin} onClick={() => setShowThin(!showThin)} className="w-full px-3 py-2 text-left text-[0.6875rem] text-fg-muted transition-colors hover:text-fg">
            {showThin ? "Hide" : "Show"} {thin.length} habits that need more trades
          </button>
          {showThin ? (
            <ul className="space-y-1.5 px-3 pb-3">
              {thin.map((finding) => (
                <li key={finding.pattern} className="text-[0.6875rem] leading-relaxed text-fg-subtle">
                  <span className="font-medium text-fg-muted">{PATTERN_LABELS[finding.pattern]}.</span> {finding.summary}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
