import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import type { StopChange, Trade } from "@/features/trades/types/trade";
import type { ClosedTrade } from "./types";

function widened(side: Trade["side"], change: StopChange): boolean {
  if (change.from === null) return false;
  if (change.to === null) return true;
  return side === "long" ? Number(change.to) < Number(change.from) : Number(change.to) > Number(change.from);
}

export function toClosedTrades(results: TradeResult[]): ClosedTrade[] {
  return results.flatMap((result): ClosedTrade[] => {
    if (result.status !== "closed" || result.closedAt === null || result.netPnlBase === null) return [];
    const { trade } = result;
    const firstFill = Math.min(...trade.fills.map((fill) => fill.executedAt));
    const changes = (trade.stopChanges ?? []).filter((change) => change.at >= firstFill);
    return [
      {
        id: trade.id,
        symbol: trade.symbol,
        side: trade.side,
        openedAt: result.openedAt,
        closedAt: result.closedAt,
        pnl: result.netPnlBase.toNumber(),
        r: result.rMultiple?.toNumber() ?? null,
        holdMs: result.holdMs ?? 0,
        notional: result.openedQuantity.times(result.averageEntry).toNumber(),
        setup: trade.setup,
        stopWidened: changes.some((change) => widened(trade.side, change)),
        hasStopHistory: changes.length > 0,
      },
    ];
  });
}
