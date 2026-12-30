import { describe, expect, it } from "vitest";
import { DEFAULT_DRAWING_STYLE, type Drawing } from "@/features/chart/types/drawing";
import { exitFill, remainingQuantity, toLocalInput } from "../hooks/use-trade-draft";
import { draftFromPosition, readPosition } from "./draft-from-position";

const OPENED = Date.parse("2026-03-01T10:00:00Z");
const CLOSES = Date.parse("2026-03-01T14:00:00Z");
const ID = "6f1c3c1e-8d7a-4b9e-9a51-0d2f3b8c7a11";

const position = (tool: Drawing["tool"], entry: number, target: number, stop: number): Drawing => ({
  id: ID,
  tool,
  style: DEFAULT_DRAWING_STYLE,
  points: [
    { time: OPENED, price: entry },
    { time: CLOSES, price: target },
    { time: CLOSES, price: stop },
  ],
});

const context = { accountId: "a", symbol: "BTC/USDT", pricePrecision: 2, now: Date.parse("2026-03-02T00:00:00Z") };

describe("draftFromPosition", () => {
  it("fills a long trade from the entry, target and stop on the chart", () => {
    const draft = draftFromPosition(position("long_position", 42000.123456, 43500.987, 41250.004), context);
    expect(draft).toMatchObject({ side: "long", symbol: "BTC/USDT", currency: "USDT", drawingId: ID, takeProfit: "43500.99", stopLoss: "41250" });
    expect(draft?.fills).toHaveLength(1);
    expect(draft?.fills[0]).toMatchObject({ action: "buy", price: "42000.12", quantity: "", executedAt: toLocalInput(OPENED) });
    expect(draft?.plannedExitAt).toBe(CLOSES);
  });

  it("opens a short with a sell and never dates fills in the future", () => {
    const draft = draftFromPosition(position("short_position", 1.1, 1.05, 1.12), { ...context, now: OPENED - 1 });
    expect(draft?.side).toBe("short");
    expect(draft?.fills[0].action).toBe("sell");
    expect(draft?.fills[0].executedAt).toBe(toLocalInput(OPENED - 1));
    expect(draft?.plannedExitAt).toBe(OPENED - 1);
  });

  it("ignores drawings that are not positions or are unfinished", () => {
    expect(readPosition({ ...position("long_position", 1, 2, 0.5), tool: "rectangle" }, 2)).toBeNull();
    expect(readPosition({ ...position("long_position", 1, 2, 0.5), points: [{ time: OPENED, price: 1 }] }, 2)).toBeNull();
  });
});

describe("exitFill", () => {
  it("closes whatever is still open at the planned exit time", () => {
    const draft = draftFromPosition(position("long_position", 100, 110, 95), context);
    if (!draft) throw new Error("expected a draft");
    const sized = { ...draft, fills: [{ ...draft.fills[0], quantity: "2.5" }] };
    expect(remainingQuantity(sized)).toBe("2.5");
    expect(exitFill(sized, "110")).toMatchObject({ action: "sell", quantity: "2.5", price: "110", executedAt: toLocalInput(CLOSES) });
    expect(remainingQuantity({ ...sized, fills: [...sized.fills, exitFill(sized, "110")] })).toBe("");
  });
});
