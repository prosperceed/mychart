"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";
import { useState } from "react";
import { alpha, CHART_COLORS } from "@/features/chart/engine/klinechart-theme";
import { formatMoney } from "../format";
import type { DayResult } from "../metrics/daily";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

function compact(value: number): string {
  const abs = Math.abs(value);
  const text = abs >= 1000 ? `${(abs / 1000).toFixed(abs >= 10_000 ? 0 : 1)}k` : abs.toFixed(abs >= 100 ? 0 : 1);
  return `${value < 0 ? "−" : value > 0 ? "+" : ""}${text}`;
}

export function PnlCalendar({ days, currency, initialMonth }: { days: Map<string, DayResult>; currency: string; initialMonth: string }) {
  const [month, setMonth] = useState(initialMonth);
  const [year, monthIndex] = month.split("-").map(Number);
  const first = Date.UTC(year, monthIndex - 1, 1);
  const daysInMonth = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();
  const lead = (new Date(first).getUTCDay() + 6) % 7;
  const keys = Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
  const maxAbs = Math.max(1e-9, ...keys.map((key) => Math.abs(days.get(key)?.pnl.toNumber() ?? 0)));
  const monthTotal = keys.reduce((total, key) => total + (days.get(key)?.pnl.toNumber() ?? 0), 0);
  const shift = (delta: number) => {
    const date = new Date(Date.UTC(year, monthIndex - 1 + delta, 1));
    setMonth(date.toISOString().slice(0, 7));
  };

  return (
    <section aria-label="Daily results">
      <div className="mb-2 flex items-center gap-1">
        <button type="button" aria-label="Previous month" onClick={() => shift(-1)} className="rounded-md p-1 text-fg-muted hover:bg-surface-subtle hover:text-fg">
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
        </button>
        <h3 className="flex-1 text-center text-[0.75rem] font-medium">{monthFormat.format(first)}</h3>
        <button type="button" aria-label="Next month" onClick={() => shift(1)} className="rounded-md p-1 text-fg-muted hover:bg-surface-subtle hover:text-fg">
          <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {WEEKDAYS.map((day, index) => (
          <span key={`${day}-${index}`} className="pb-1 text-[0.625rem] text-fg-subtle">
            {day}
          </span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`lead-${i}`} />
        ))}
        {keys.map((key, index) => {
          const result = days.get(key);
          const value = result?.pnl.toNumber() ?? 0;
          const strength = result ? 0.18 + 0.62 * (Math.abs(value) / maxAbs) : 0;
          const background = !result || value === 0 ? undefined : alpha(value > 0 ? CHART_COLORS.up : CHART_COLORS.down, strength);
          const label = result ? `${key}: ${formatMoney(result.pnl, currency, { signed: true })}, ${result.trades} trades` : `${key}: no closed trades`;
          return (
            <span
              key={key}
              tabIndex={result ? 0 : -1}
              title={label}
              aria-label={label}
              className="flex aspect-square flex-col items-center justify-center rounded-md bg-surface-subtle/60 outline-none hover:ring-1 hover:ring-border-strong focus-visible:ring-2 focus-visible:ring-accent"
              style={background ? { backgroundColor: background } : undefined}
            >
              <span className="text-[0.5625rem] leading-none text-fg-subtle">{index + 1}</span>
              {result ? <span className="mt-0.5 font-mono text-[0.5625rem] leading-none text-fg">{compact(value)}</span> : null}
            </span>
          );
        })}
      </div>
      <p className="mt-2 text-right font-mono text-[0.6875rem] text-fg-muted">
        Month total {compact(monthTotal)} {currency}
      </p>
    </section>
  );
}
