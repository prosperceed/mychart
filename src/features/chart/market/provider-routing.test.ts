import { describe, expect, it } from "vitest";
import { isInterchangeable, routeSource, toOandaInstrument } from "./provider-routing";

const on = { oanda: true };
const off = { oanda: false };

describe("provider routing", () => {
  it("only swaps currency pairs, metals and known aliases", () => {
    expect(isInterchangeable({ source: "twelvedata", symbol: "EUR/USD" })).toBe(true);
    expect(isInterchangeable({ source: "oanda", symbol: "XAU/USD" })).toBe(true);
    expect(isInterchangeable({ source: "twelvedata", symbol: "WTI/USD" })).toBe(true);
    expect(isInterchangeable({ source: "oanda", symbol: "BCO/USD" })).toBe(false);
    expect(isInterchangeable({ source: "oanda", symbol: "SPX500/USD" })).toBe(false);
    expect(isInterchangeable({ source: "twelvedata", symbol: "AAPL" })).toBe(false);
    expect(isInterchangeable({ source: "gateio", symbol: "BTC/USDT" })).toBe(false);
  });

  it("follows the trader's choice and falls back when OANDA is not set up", () => {
    expect(routeSource({ source: "twelvedata", symbol: "EUR/USD" }, "auto", on)).toBe("oanda");
    expect(routeSource({ source: "twelvedata", symbol: "EUR/USD" }, "auto", off)).toBe("twelvedata");
    expect(routeSource({ source: "oanda", symbol: "EUR/USD" }, "twelvedata", on)).toBe("twelvedata");
    expect(routeSource({ source: "twelvedata", symbol: "EUR/USD" }, "oanda", off)).toBe("twelvedata");
    expect(routeSource({ source: "oanda", symbol: "SPX500/USD" }, "twelvedata", on)).toBe("oanda");
    expect(routeSource({ source: "twelvedata", symbol: "QQQ" }, "oanda", on)).toBe("twelvedata");
  });

  it("maps app symbols to OANDA instrument names", () => {
    expect(toOandaInstrument("EUR/USD")).toBe("EUR_USD");
    expect(toOandaInstrument("WTI/USD")).toBe("WTICO_USD");
    expect(toOandaInstrument("SPX500/USD")).toBe("SPX500_USD");
  });
});
