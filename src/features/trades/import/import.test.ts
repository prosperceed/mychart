import { describe, expect, it } from "vitest";
import { fillsProblem } from "../schemas/trade.schema";
import type { Trade } from "../types/trade";
import { rowsToTrades } from "./build-trades";
import { splitDuplicates } from "./duplicates";
import { guessMapping, missingRequired } from "./mapping";
import { normaliseSymbol, parseAmount, parseSide, parseTime } from "./values";

const context = { accountId: "a", timezone: "utc" as const, defaultCurrency: null };

describe("value parsing", () => {
  it("reads amounts with separators and symbols", () => {
    expect(parseAmount("$1,234.50")).toBe("1234.5");
    expect(parseAmount("(12)")).toBe("12");
    expect(parseAmount("0")).toBeNull();
    expect(parseAmount("0", { allowZero: true })).toBe("0");
    expect(parseAmount("abc")).toBeNull();
  });

  it("reads sides and times in common formats", () => {
    expect(parseSide("Sell")).toBe("short");
    expect(parseTime("2026-03-01 10:00", "utc")).toBe(Date.parse("2026-03-01T10:00:00Z"));
    expect(parseTime("1772359200", "utc")).toBe(1772359200000);
    expect(parseTime("2026-03-01T10:00:00+01:00", "utc")).toBe(Date.parse("2026-03-01T09:00:00Z"));
    expect(parseTime("03/01/26", "utc")).toBeNull();
  });

  it("turns exchange tickers into pairs", () => {
    expect(normaliseSymbol("btcusdt")).toBe("BTC/USDT");
    expect(normaliseSymbol("ETH-USD")).toBe("ETH/USD");
    expect(normaliseSymbol("AAPL")).toBe("AAPL");
  });
});

describe("guessMapping", () => {
  it("matches common header names and reports missing required fields", () => {
    const mapping = guessMapping(["Ticker", "Direction", "Qty", "Open Price", "Open Time", "Commission"], "trades");
    expect(mapping).toMatchObject({ symbol: "Ticker", side: "Direction", quantity: "Qty", entryPrice: "Open Price", fee: "Commission" });
    expect(missingRequired(mapping, "trades")).toHaveLength(0);
    expect(missingRequired(guessMapping(["Ticker"], "trades"), "trades").map((item) => item.key)).toContain("side");
  });
});

describe("rowsToTrades", () => {
  it("builds closed trades from one row per trade and reports bad rows", () => {
    const rows = [
      { s: "BTCUSDT", d: "buy", q: "0.5", ep: "40000", et: "2026-03-01 10:00", xp: "42000", xt: "2026-03-02 10:00", f: "3" },
      { s: "EURUSD", d: "sideways", q: "1", ep: "1.1", et: "2026-03-01", xp: "", xt: "", f: "" },
    ];
    const mapping = { symbol: "s", side: "d", quantity: "q", entryPrice: "ep", entryTime: "et", exitPrice: "xp", exitTime: "xt", fee: "f" };
    const { trades, errors } = rowsToTrades("trades", rows, mapping, context);
    expect(trades).toHaveLength(1);
    expect(trades[0]).toMatchObject({ symbol: "BTC/USDT", currency: "USDT", side: "long", source: "csv" });
    expect(trades[0].fills.map((item) => item.action)).toEqual(["buy", "sell"]);
    expect(errors).toEqual([{ row: 3, message: 'Side "sideways" is not buy, sell, long or short' }]);
  });

  it("groups fills into positions and splits a fill that flips the position", () => {
    const rows = [
      { s: "ETHUSDT", a: "buy", q: "2", p: "100", t: "2026-03-01T00:00:00Z", f: "2" },
      { s: "ETHUSDT", a: "sell", q: "3", p: "110", t: "2026-03-01T01:00:00Z", f: "3" },
      { s: "ETHUSDT", a: "buy", q: "1", p: "105", t: "2026-03-01T02:00:00Z", f: "0" },
    ];
    const mapping = { symbol: "s", action: "a", quantity: "q", price: "p", time: "t", fee: "f" };
    const { trades, errors } = rowsToTrades("fills", rows, mapping, context);
    expect(errors).toEqual([]);
    expect(trades.map((trade) => trade.side)).toEqual(["long", "short"]);
    expect(trades[0].fills.map((item) => [item.action, item.quantity, item.fee])).toEqual([
      ["buy", "2", "2"],
      ["sell", "2", "2"],
    ]);
    expect(trades[1].fills.map((item) => [item.action, item.quantity, item.fee])).toEqual([
      ["sell", "1", "1"],
      ["buy", "1", "0"],
    ]);
  });
});

describe("splitDuplicates", () => {
  const trade = (id: string, at: number, externalId?: string) =>
    ({ id, symbol: "BTC/USDT", side: "long", externalId, fills: [{ executedAt: at, quantity: "1", price: "10" }] }) as Trade;

  it("skips trades already stored or repeated in the same file", () => {
    const { fresh, duplicates } = splitDuplicates([trade("1", 1), trade("2", 1), trade("3", 2, "X")], [trade("old", 9, "X")]);
    expect(fresh.map((item) => item.id)).toEqual(["1"]);
    expect(duplicates.map((item) => item.id)).toEqual(["2", "3"]);
  });
});

describe("fillsProblem", () => {
  const f = (action: "buy" | "sell", quantity: string, executedAt: number) =>
    ({ id: String(executedAt), action, quantity, price: "1", fee: "0", feeCurrency: "USD", executedAt });

  it("rejects closing more than is open and fills after the position is flat", () => {
    expect(fillsProblem("long", [f("buy", "1", 1), f("sell", "2", 2)])).toMatch(/larger than the open position/);
    expect(fillsProblem("long", [f("buy", "1", 1), f("sell", "1", 2), f("buy", "1", 3)])).toMatch(/new trade/);
    expect(fillsProblem("short", [f("buy", "1", 1)])).toMatch(/must start with a sell/);
    expect(fillsProblem("long", [f("buy", "1", 1), f("sell", "0.4", 2)])).toBeNull();
  });
});

describe("tradeSchema", () => {
  it("reports an empty quantity instead of throwing", async () => {
    const { tradeSchema } = await import("../schemas/trade.schema");
    const result = tradeSchema.safeParse({
      id: "t",
      accountId: "a",
      symbol: "BTC/USDT",
      side: "long",
      currency: "USDT",
      source: "manual",
      setup: "",
      tags: [],
      leverage: "1",
      note: "",
      createdAt: 0,
      updatedAt: 0,
      fills: [{ id: "f", action: "buy", quantity: "", price: "100", fee: "0", feeCurrency: "USDT", executedAt: 1 }],
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Quantity must be a number");
  });
});
