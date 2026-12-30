import Decimal from "decimal.js";
import type { PositionOutcome, PositionPlan } from "@/features/chart/positions/position-outcome";
import { tradeSchema } from "../schemas/trade.schema";
import type { Trade } from "../types/trade";

function openQuantity(trade: Trade): Decimal {
  const opening = trade.side === "long" ? "buy" : "sell";
  return trade.fills.reduce(
    (total, fill) => (fill.action === opening ? total.plus(fill.quantity) : total.minus(fill.quantity)),
    new Decimal(0),
  );
}

export function planFor(trade: Trade, bucketMs: number): PositionPlan | null {
  if (!trade.drawingId || !trade.takeProfit || !trade.stopLoss || openQuantity(trade).lte(0)) return null;
  const first = [...trade.fills].sort((a, b) => a.executedAt - b.executedAt)[0];
  if (!first) return null;
  const entry = Number(first.price);
  const target = Number(trade.takeProfit);
  const stop = Number(trade.stopLoss);
  const ordered = trade.side === "long" ? stop < entry && entry < target : target < entry && entry < stop;
  if (!ordered) return null;
  return { side: trade.side, entry, target, stop, from: Math.floor(first.executedAt / bucketMs) * bucketMs };
}

export function closeAtOutcome(trade: Trade, outcome: PositionOutcome, now: number): Trade | null {
  if (outcome.state !== "target" && outcome.state !== "stop") return null;
  const price = outcome.state === "target" ? trade.takeProfit : trade.stopLoss;
  const latest = Math.max(...trade.fills.map((fill) => fill.executedAt));
  const candidate: Trade = {
    ...trade,
    updatedAt: now,
    fills: [
      ...trade.fills,
      {
        id: crypto.randomUUID(),
        action: trade.side === "long" ? "sell" : "buy",
        quantity: openQuantity(trade).toString(),
        price: price ?? "",
        fee: "0",
        feeCurrency: trade.currency,
        executedAt: Math.min(now, Math.max(outcome.time, latest)),
      },
    ],
  };
  const parsed = tradeSchema.safeParse(candidate);
  return parsed.success ? parsed.data : null;
}
