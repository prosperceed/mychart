import { describe, expect, it } from "vitest";
import { isInterchangeable, routeSource, toOandaInstrument } from "./provider-routing";

const on = { oanda: true, forexcom: false };
const off = { oanda: false, forexcom: false };
const both = { oanda: true, forexcom: true };
const forexOnly = { oanda: false, forexcom: true };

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

  it("lets the trader pick FOREX.com and falls back when it is not set up", () => {
    expect(routeSource({ source: "twelvedata", symbol: "EUR/USD" }, "forexcom", both)).toBe("forexcom");
    expect(routeSource({ source: "oanda", symbol: "GBP/JPY" }, "forexcom", forexOnly)).toBe("forexcom");
    expect(routeSource({ source: "twelvedata", symbol: "EUR/USD" }, "forexcom", on)).toBe("twelvedata");
    expect(routeSource({ source: "twelvedata", symbol: "EUR/USD" }, "auto", both)).toBe("oanda");
    expect(routeSource({ source: "twelvedata", symbol: "EUR/USD" }, "auto", forexOnly)).toBe("forexcom");
    expect(routeSource({ source: "forexcom", symbol: "UK-100" }, "oanda", both)).toBe("forexcom");
  });

  it("maps app symbols to OANDA instrument names", () => {
    expect(toOandaInstrument("EUR/USD")).toBe("EUR_USD");
    expect(toOandaInstrument("WTI/USD")).toBe("WTICO_USD");
    expect(toOandaInstrument("SPX500/USD")).toBe("SPX500_USD");
  });
});
