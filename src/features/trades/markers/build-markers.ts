import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import type { TradeMarkers } from "@/features/chart/types/engine";

const short = (value: string) => {
  const number = Number(value);
  return number >= 1000 ? `${(number / 1000).toFixed(1)}k` : String(Number(number.toPrecision(4)));
};

export function buildTradeMarkers(results: TradeResult[], symbol: string): TradeMarkers {
  const markers: TradeMarkers = { fills: [], links: [] };
  for (const result of results) {
    if (result.trade.symbol !== symbol) continue;
    const fills = [...result.trade.fills].sort((a, b) => a.executedAt - b.executedAt);
    for (const fill of fills) {
      markers.fills.push({
        time: fill.executedAt,
        price: Number(fill.price),
        action: fill.action,
        label: `${fill.action === "buy" ? "B" : "S"} ${short(fill.quantity)}`,
      });
    }
    const opening = result.trade.side === "long" ? "buy" : "sell";
    const lastExit = fills.filter((fill) => fill.action !== opening).at(-1);
    if (!lastExit || !result.averageExit || !fills[0]) continue;
    const pnl = result.netPnl ?? result.realizedPnl;
    markers.links.push({
      from: { time: fills[0].executedAt, price: result.averageEntry.toNumber() },
      to: { time: lastExit.executedAt, price: result.averageExit.toNumber() },
      outcome: result.status === "open" ? "open" : pnl.gt(0) ? "win" : "loss",
    });
  }
  return markers;
}
