"use client";

import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import type { Finding } from "../patterns/types";
import type { StoredReport } from "../schemas/report.schema";
import { FindingCard } from "./finding-card";

const ORDER = { found: 0, not_found: 1, insufficient: 2 } as const;

export function FindingsList({ findings, report, results }: { findings: Finding[]; report?: StoredReport; results: TradeResult[] }) {
  const explained = new Map(report?.findings.map((item) => [item.pattern, item]));
  const sorted = [...findings].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  return (
    <div className="space-y-2">
      {sorted.map((finding) => (
        <FindingCard key={finding.pattern} finding={finding} explained={explained.get(finding.pattern)} results={results} />
      ))}
    </div>
  );
}
