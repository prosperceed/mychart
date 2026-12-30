import { describe, expect, it } from "vitest";
import type { Fill, Trade } from "../../trades/types/trade";
import { createFxTable } from "../fx/fx-table";
import { tradeResult } from "./trade-result";

const fx = createFxTable({ EUR: [["2026-01-01", 0.5]] }, false);
let fillId = 0;
const fill = (action: Fill["action"], quantity: string, price: string, at: number, fee = "0", feeCurrency = "USD"): Fill => ({
  id: String(++fillId),
  action,
  quantity,
  price,
  fee,
  feeCurrency,
  executedAt: Date.parse("2026-06-01T00:00:00Z") + at * 60_000,
});

function trade(partial: Partial<Trade>): Trade {
  return {
    id: "t",
    accountId: "a",
    symbol: "EUR/USD",
    side: "long",
    currency: "USD",
    source: "manual",
    setup: "",
    tags: [],
    leverage: "1",
    note: "",
    fills: [],
    createdAt: 0,
    updatedAt: 0,
    ...partial,
  };
}

describe("tradeResult", () => {
  it("nets a simple long trade after fees", () => {
    const result = tradeResult(trade({ fills: [fill("buy", "2", "100", 0, "1"), fill("sell", "2", "110", 5, "1")] }), fx, "USD");
    expect(result.status).toBe("closed");
    expect(result.realizedPnl.toString()).toBe("20");
    expect(result.netPnl?.toString()).toBe("18");
    expect(result.holdMs).toBe(5 * 60_000);
  });

  it("makes money on a short when price falls", () => {
    const result = tradeResult(trade({ side: "short", fills: [fill("sell", "1", "50", 0), fill("buy", "1", "40", 1)] }), fx, "USD");
    expect(result.netPnl?.toString()).toBe("10");
  });

  it("uses the average cost across partial fills", () => {
    const result = tradeResult(
      trade({ fills: [fill("buy", "1", "100", 0), fill("buy", "1", "120", 1), fill("sell", "1", "130", 2), fill("sell", "1", "100", 3)] }),
      fx,
      "USD",
    );
    expect(result.averageEntry.toString()).toBe("110");
    expect(result.averageExit?.toString()).toBe("115");
    expect(result.netPnl?.toString()).toBe("10");
  });

  it("keeps a partly closed trade open and does not convert it to the base currency yet", () => {
    const result = tradeResult(trade({ fills: [fill("buy", "2", "100", 0), fill("sell", "1", "110", 1)] }), fx, "USD");
    expect(result.status).toBe("open");
    expect(result.openQuantity.toString()).toBe("1");
    expect(result.realizedPnl.toString()).toBe("10");
    expect(result.netPnlBase).toBeNull();
  });

  it("converts fees paid in the traded asset at the fill price", () => {
    const result = tradeResult(
      trade({ symbol: "BTC/USDT", currency: "USDT", fills: [fill("buy", "1", "100", 0, "0.01", "BTC"), fill("sell", "1", "100", 1)] }),
      fx,
      "USDT",
    );
    expect(result.fees?.toString()).toBe("1");
  });

  it("refuses to add a fee it cannot convert", () => {
    const result = tradeResult(trade({ fills: [fill("buy", "1", "100", 0, "1", "GBP"), fill("sell", "1", "101", 1)] }), fx, "USD");
    expect(result.netPnl).toBeNull();
  });

  it("measures R from the stop and ROI from the margin used", () => {
    const result = tradeResult(
      trade({ leverage: "10", stopLoss: "95", fills: [fill("buy", "2", "100", 0), fill("sell", "2", "110", 1)] }),
      fx,
      "USD",
    );
    expect(result.risk?.toString()).toBe("10");
    expect(result.rMultiple?.toString()).toBe("2");
    expect(result.roi?.toString()).toBe("1");
  });

  it("converts closed P&L into the account currency on the close date", () => {
    const result = tradeResult(trade({ fills: [fill("buy", "1", "100", 0), fill("sell", "1", "110", 1)] }), fx, "EUR");
    expect(result.netPnlBase?.toString()).toBe("5");
  });
});
