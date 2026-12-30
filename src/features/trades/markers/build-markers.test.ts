import { describe, expect, it } from "vitest";
import { createFxTable } from "@/features/analytics/fx/fx-table";
import { tradeResult } from "@/features/analytics/metrics/trade-result";
import type { Trade } from "../types/trade";
import { buildTradeMarkers } from "./build-markers";

const trade = (id: string, symbol: string, exit: string | null): Trade => ({
  id,
  accountId: "a",
  symbol,
  side: "long",
  currency: "USDT",
  source: "manual",
  setup: "",
  tags: [],
  leverage: "1",
  note: "",
  createdAt: 0,
  updatedAt: 0,
  fills: [
    { id: `${id}-1`, action: "buy", quantity: "0.5", price: "100", fee: "0", feeCurrency: "USDT", executedAt: 1000 },
    ...(exit ? [{ id: `${id}-2`, action: "sell" as const, quantity: "0.5", price: exit, fee: "0", feeCurrency: "USDT", executedAt: 2000 }] : []),
  ],
});

describe("buildTradeMarkers", () => {
  const fx = createFxTable({}, false);
  const results = [trade("win", "BTC/USDT", "120"), trade("open", "BTC/USDT", null), trade("other", "ETH/USDT", "90")].map((item) =>
    tradeResult(item, fx, "USDT"),
  );

  it("marks every fill on the chosen symbol only", () => {
    const markers = buildTradeMarkers(results, "BTC/USDT");
    expect(markers.fills.map((fill) => [fill.action, fill.label])).toEqual([
      ["buy", "B 0.5"],
      ["sell", "S 0.5"],
      ["buy", "B 0.5"],
    ]);
  });

  it("joins average entry to average exit and colours it by result", () => {
    const markers = buildTradeMarkers(results, "BTC/USDT");
    expect(markers.links).toEqual([{ from: { time: 1000, price: 100 }, to: { time: 2000, price: 120 }, outcome: "win" }]);
    expect(buildTradeMarkers(results, "ETH/USDT").links[0].outcome).toBe("loss");
  });
});
