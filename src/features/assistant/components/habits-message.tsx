"use client";

import { useMemo } from "react";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { buildWeeklyEvidence } from "../evidence/build";
import { AssistantAvatar } from "./assistant-avatar";
import { HabitsSummary } from "./habits-summary";

type Scope = { results: TradeResult[]; currency: string; timezone: string; now: number };

export function HabitsMessage({ scope }: { scope: Scope }) {
  const evidence = useMemo(() => buildWeeklyEvidence(scope), [scope]);
  return (
    <article className="flex gap-2.5" aria-label="Your habits">
      <AssistantAvatar active={false} state="breathing" />
      <div className="min-w-0 flex-1 space-y-3 pt-1">
        <p className="font-mono text-[0.625rem] tracking-[0.08em] text-fg-subtle uppercase">Habits over the last {evidence.habitWindowDays} days</p>
        <p className="text-[0.8125rem] leading-relaxed text-fg-muted">Measured from your closed trades by Mychart&apos;s own code. Open a habit to see the trades behind it.</p>
        <HabitsSummary findings={evidence.findings} results={scope.results} />
      </div>
    </article>
  );
}
