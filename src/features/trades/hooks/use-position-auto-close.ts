"use client";

import { useEffect } from "react";
import { useChartServices } from "@/features/chart/components/providers/chart-services";
import { INSTRUMENTS } from "@/features/chart/data/instruments";
import { isMarketOpen } from "@/features/chart/market/market-hours";
import { positionOutcome } from "@/features/chart/positions/position-outcome";
import { useAlertStore } from "@/features/chart/store/alert-store";
import { useChartStore } from "@/features/chart/store/chart-store";
import { useWorkspaceStore } from "@/features/chart/store/workspace-store";
import type { Instrument, Timeframe } from "@/features/chart/types/market";
import { closeAtOutcome, planFor } from "../position/auto-close";
import type { Trade } from "../types/trade";
import { useTradeMutations, useTrades } from "./use-trades";

const CHECK_MS = 60_000;
const SLOW_CHECK_MS = 5 * 60_000;
const CANDLE_LIMIT = 1000;
const TIMEFRAMES: Array<[Timeframe, number]> = [
  ["1m", 60_000],
  ["5m", 300_000],
  ["15m", 900_000],
  ["1h", 3_600_000],
  ["4h", 14_400_000],
  ["1d", 86_400_000],
];

function timeframeFor(span: number): [Timeframe, number] {
  return TIMEFRAMES.find(([, ms]) => span / ms < CANDLE_LIMIT - 10) ?? TIMEFRAMES[TIMEFRAMES.length - 1];
}

function instrumentFor(symbol: string): Instrument | undefined {
  const current = useChartStore.getState().instrument;
  return [current, ...useWorkspaceStore.getState().watchlist, ...INSTRUMENTS].find((item) => item.symbol === symbol);
}

export function usePositionAutoClose() {
  const { provider } = useChartServices();
  const trades = useTrades().data;
  const save = useTradeMutations().saveTrades.mutate;

  useEffect(() => {
    const watched = (trades ?? []).filter((trade) => planFor(trade, 1) !== null);
    if (watched.length === 0) return;
    let cancelled = false;
    let running = false;
    const lastCheck = new Map<string, number>();

    const check = async () => {
      if (running || document.hidden) return;
      running = true;
      const closed: Trade[] = [];
      for (const trade of watched) {
        const instrument = instrumentFor(trade.symbol);
        const checkedAt = lastCheck.get(trade.id);
        const interval = instrument?.source === "twelvedata" ? SLOW_CHECK_MS : CHECK_MS;
        if (!instrument || (checkedAt !== undefined && (Date.now() - checkedAt < interval - 1_000 || !isMarketOpen(instrument)))) continue;
        lastCheck.set(trade.id, Date.now());
        const [timeframe, bucketMs] = timeframeFor(Date.now() - Math.min(...trade.fills.map((fill) => fill.executedAt)));
        const plan = planFor(trade, bucketMs);
        const candles = plan ? await provider.getCandles({ ...instrument, timeframe, limit: CANDLE_LIMIT }).catch(() => null) : null;
        if (cancelled) return;
        const result = plan && candles ? closeAtOutcome(trade, positionOutcome(plan, candles), Date.now()) : null;
        if (result) closed.push(result);
      }
      running = false;
      if (closed.length === 0) return;
      save(closed);
      for (const trade of closed) {
        const exit = trade.fills[trade.fills.length - 1];
        const hit = exit.price === trade.takeProfit ? "target" : "stop";
        useAlertStore.getState().pushNotice({
          alertId: trade.id,
          title: `${trade.symbol} ${trade.side} hit its ${hit}`,
          body: `Closed at ${exit.price} and saved to your trades.`,
        });
      }
    };

    void check();
    const timer = setInterval(() => void check(), CHECK_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [trades, provider, save]);
}
