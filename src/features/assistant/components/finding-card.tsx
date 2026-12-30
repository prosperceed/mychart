"use client";

import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { cn } from "@/lib/utils";
import { PATTERN_LABELS, PATTERN_RULES } from "../patterns/thresholds";
import type { Finding } from "../patterns/types";
import type { StoredReport } from "../schemas/report.schema";
import { TradeChips } from "./trade-chips";

const STATUS = {
  found: { label: "Seen", className: "bg-danger-tint text-danger" },
  not_found: { label: "Not seen", className: "bg-accent-tint text-accent" },
  insufficient: { label: "Not enough data", className: "bg-surface-subtle text-fg-subtle" },
} as const;

interface FindingCardProps {
  finding: Finding;
  explained?: StoredReport["findings"][number];
  results: TradeResult[];
}

export function FindingCard({ finding, explained, results }: FindingCardProps) {
  const status = STATUS[finding.status];
  return (
    <article className="space-y-2 rounded-xl border border-border px-3.5 py-3">
      <header className="flex items-start justify-between gap-2">
        <h4 className="text-[0.8125rem] font-medium">{explained?.title ?? PATTERN_LABELS[finding.pattern]}</h4>
        <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-[0.625rem] font-semibold", status.className)}>{status.label}</span>
      </header>
      <p className="text-[0.75rem] leading-relaxed text-fg-muted">{explained?.explanation ?? finding.summary}</p>
      {explained?.reflection ? <p className="text-[0.75rem] leading-relaxed text-fg italic">{explained.reflection}</p> : null}
      {finding.status === "found" ? <TradeChips ids={explained?.evidenceTradeIds ?? finding.evidence} results={results} /> : null}
      <p className="text-[0.625rem] text-fg-subtle" title={PATTERN_RULES[finding.pattern]}>
        Sample: {finding.sampleSize} · {PATTERN_RULES[finding.pattern]}
      </p>
    </article>
  );
}
