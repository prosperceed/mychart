import type { Drawing } from "@/features/chart/types/drawing";
import { blankDraft, toLocalInput, type TradeDraft } from "../hooks/use-trade-draft";

export const POSITION_TOOLS = new Set<Drawing["tool"]>(["long_position", "short_position"]);

interface PositionContext {
  accountId: string;
  symbol: string;
  pricePrecision: number;
  now: number;
}

export interface PositionPlan {
  side: TradeDraft["side"];
  entry: string;
  target: string;
  stop: string;
  openedAt: number;
  closesAt: number;
}

export function readPosition(drawing: Drawing, pricePrecision: number): PositionPlan | null {
  if (!POSITION_TOOLS.has(drawing.tool) || drawing.points.length < 3) return null;
  const [entry, target, stop] = drawing.points;
  const price = (value: number) => String(Number(value.toFixed(pricePrecision)));
  return {
    side: drawing.tool === "long_position" ? "long" : "short",
    entry: price(entry.price),
    target: price(target.price),
    stop: price(stop.price),
    openedAt: entry.time,
    closesAt: Math.max(target.time, stop.time),
  };
}

export function draftFromPosition(drawing: Drawing, context: PositionContext): TradeDraft | null {
  const plan = readPosition(drawing, context.pricePrecision);
  if (!plan) return null;
  const draft = blankDraft(context.accountId, context.symbol, plan.entry);
  const [entryFill] = draft.fills;
  return {
    ...draft,
    side: plan.side,
    drawingId: drawing.id,
    stopLoss: plan.stop,
    takeProfit: plan.target,
    plannedExitAt: Math.min(plan.closesAt, context.now),
    fills: [{ ...entryFill, action: plan.side === "long" ? "buy" : "sell", executedAt: toLocalInput(Math.min(plan.openedAt, context.now)) }],
  };
}
