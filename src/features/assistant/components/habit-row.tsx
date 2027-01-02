"use client";

import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { cn } from "@/lib/utils";
import { PATTERN_LABELS, PATTERN_RULES } from "../patterns/thresholds";
import type { Finding } from "../patterns/types";
import type { StoredReport } from "../schemas/report.schema";
import { TradeChips } from "./trade-chips";

const STATUS = {
  found: { label: "Seen", dot: "bg-danger" },
  not_found: { label: "Clear", dot: "bg-accent" },
  insufficient: { label: "Needs data", dot: "bg-fg-subtle/50" },
} as const;

interface HabitRowProps {
  finding: Finding;
  explained?: StoredReport["findings"][number];
  results: TradeResult[];
}

export function HabitRow({ finding, explained, results }: HabitRowProps) {
  const [open, setOpen] = useState(false);
  const status = STATUS[finding.status];
  return (
    <li className="border-b border-border last:border-b-0">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-surface-subtle/60">
        <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", status.dot)} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-[0.75rem] font-medium text-fg">{explained?.title ?? PATTERN_LABELS[finding.pattern]}</span>
        <span className="shrink-0 font-mono text-[0.625rem] text-fg-subtle">
          {status.label} · {finding.sampleSize}
        </span>
        <ChevronDownIcon className={cn("h-3.5 w-3.5 shrink-0 text-fg-subtle transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open ? (
        <div className="space-y-2 px-3 pb-3 pl-7">
          <p className="text-[0.75rem] leading-relaxed text-fg-muted">{explained?.explanation ?? finding.summary}</p>
          {explained?.reflection ? <p className="border-l-2 border-accent/40 pl-2.5 text-[0.75rem] leading-relaxed text-fg">{explained.reflection}</p> : null}
          {finding.status === "found" ? <TradeChips ids={explained?.evidenceTradeIds ?? finding.evidence} results={results} limit={6} /> : null}
          <p className="text-[0.625rem] leading-relaxed text-fg-subtle">
            Sample of {finding.sampleSize}. {PATTERN_RULES[finding.pattern]}
          </p>
        </div>
      ) : null}
    </li>
  );
}
