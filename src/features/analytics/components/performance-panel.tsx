"use client";

import { Cog6ToothIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";
import { PanelHeader } from "@/features/chart/components/side-panel/panel-header";
import { ToolbarButton } from "@/features/chart/components/toolbar-button";
import { useChartStore } from "@/features/chart/store/chart-store";
import { useWorkspaceStore } from "@/features/chart/store/workspace-store";
import { useTradesUiStore } from "@/features/trades/store/trades-ui-store";
import { formatMoney, formatPercent, formatRatio, toneOf } from "../format";
import { usePerformanceData } from "../hooks/use-performance-data";
import { dailyResults } from "../metrics/daily";
import { buildEquity } from "../metrics/equity";
import { filterResults } from "../metrics/filters";
import { summarise } from "../metrics/summary";
import { EquityCurve } from "./equity-curve";
import { MetricCard } from "./metric-card";
import { PerformanceFilters } from "./performance-filters";
import { PnlCalendar } from "./pnl-calendar";

export function PerformancePanel() {
  const { account, trades, results, fx, loading } = usePerformanceData();
  const filters = useTradesUiStore((state) => state.filters);
  const timezone = useChartStore((state) => state.timezone);
  const openDialog = useWorkspaceStore((state) => state.openDialog);

  const report = useMemo(() => {
    if (!account || !fx.table) return null;
    const filtered = filterResults(results, filters);
    const days = dailyResults(filtered, timezone);
    return { summary: summarise(filtered), equity: buildEquity(account, filtered, fx.table), days, lastDay: [...days.keys()].sort().at(-1) };
  }, [account, fx.table, results, filters, timezone]);

  if (loading || !account) return <PanelHeader title="Performance" />;
  const base = account.baseCurrency;
  const s = report?.summary;
  const eq = report?.equity;

  return (
    <>
      <PanelHeader title="Performance">
        <ToolbarButton label="Account settings" onClick={() => openDialog("account")}>
          <Cog6ToothIcon className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>
      </PanelHeader>
      <PerformanceFilters trades={trades} />
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {fx.unsupported.length > 0 || (s && s.unconverted > 0) ? (
          <p role="status" className="rounded-xl bg-surface-subtle px-3 py-2 text-[0.75rem] leading-relaxed text-fg-muted">
            {s?.unconverted ? `${s.unconverted} closed trades are left out because they could not be converted to ${base}. ` : ""}
            {fx.unsupported.length ? `No exchange rate for ${fx.unsupported.join(", ")}. ` : ""}
            Use a matching account currency{fx.unsupported.some((code) => code.startsWith("USD")) ? ", or count stablecoins as dollars in account settings" : ""}.
          </p>
        ) : null}
        {fx.error ? <p className="text-[0.75rem] text-danger">{fx.error.message}</p> : null}
        {!s || s.closedTrades === 0 ? (
          <p className="py-6 text-center text-[0.8125rem] text-fg-muted">
            No closed trades in this view yet. {s?.openTrades ? `${s.openTrades} still open.` : ""}
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <MetricCard metric="netPnl" value={formatMoney(s.netPnl, base, { signed: true })} tone={toneOf(s.netPnl)} detail={`${s.closedTrades} closed · fees ${formatMoney(s.fees, base)}`} />
              <MetricCard metric="roi" value={formatPercent(eq?.roi ?? null, { signed: true })} tone={toneOf(eq?.roi ?? null)} />
              <MetricCard metric="winRate" value={formatPercent(s.winRate)} detail={`${s.wins} won · ${s.losses} lost · ${s.breakeven} even`} />
              <MetricCard metric="profitFactor" value={formatRatio(s.profitFactor)} />
              <MetricCard metric="averageWin" value={formatMoney(s.averageWin, base)} tone="up" />
              <MetricCard metric="averageLoss" value={formatMoney(s.averageLoss, base)} tone="down" />
              <MetricCard metric="expectancy" value={formatMoney(s.expectancy, base, { signed: true })} tone={toneOf(s.expectancy)} />
              <MetricCard metric="averageR" value={formatRatio(s.averageR, "R")} detail={s.rSample ? `${s.rSample} trades with a stop or risk` : "Add a stop or risk to trades"} />
              <MetricCard
                metric="maxDrawdown"
                value={formatMoney(eq?.maxDrawdown ?? null, base)}
                tone={eq?.maxDrawdown.gt(0) ? "down" : "flat"}
                detail={eq?.maxDrawdownPercent ? `${formatPercent(eq.maxDrawdownPercent)} from peak` : undefined}
              />
              <MetricCard
                metric="streaks"
                value={`${s.longestWinStreak}W · ${s.longestLossStreak}L`}
                detail={s.currentStreak.kind === "none" ? "No current streak" : `Current: ${s.currentStreak.length} ${s.currentStreak.kind === "win" ? "win" : "loss"}${s.currentStreak.length === 1 ? "" : s.currentStreak.kind === "win" ? "s" : "es"} in a row`}
              />
            </div>
            <section aria-label="Equity curve">
              <h3 className="mb-1 text-[0.75rem] font-medium">Equity</h3>
              <EquityCurve points={eq?.points ?? []} currency={base} />
            </section>
            {report?.lastDay ? <PnlCalendar key={report.lastDay.slice(0, 7)} days={report.days} currency={base} initialMonth={report.lastDay.slice(0, 7)} /> : null}
          </>
        )}
        <p className="text-[0.6875rem] leading-relaxed text-fg-subtle">
          Numbers are worked out from your own logged trades in tested code. They describe the past and are not advice.
        </p>
      </div>
    </>
  );
}
