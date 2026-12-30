import { describe, expect, it } from "vitest";
import { oandaCandlesSchema, oandaInstrumentsSchema, oandaStreamLineSchema } from "./oanda.schema";

describe("OANDA response schemas", () => {
  it("reads mid candles with UNIX times", () => {
    const parsed = oandaCandlesSchema.parse({
      instrument: "EUR_USD",
      granularity: "H1",
      candles: [{ complete: true, volume: 812, time: "1772359200.000000000", mid: { o: "1.08210", h: "1.08340", l: "1.08150", c: "1.08300" } }],
    });
    expect(parsed.candles[0]).toEqual({ complete: true, volume: 812, time: 1772359200000, mid: { o: 1.0821, h: 1.0834, l: 1.0815, c: 1.083 } });
  });

  it("tells price lines from heartbeats", () => {
    const price = oandaStreamLineSchema.parse({
      instrument: "EUR_USD",
      time: "1772359200.250000000",
      status: "tradeable",
      bids: [{ price: "1.11690", liquidity: 10000000 }],
      asks: [{ price: "1.11704", liquidity: 10000000 }],
    });
    expect("instrument" in price && price.time).toBe(1772359200250);
    expect(oandaStreamLineSchema.parse({ type: "HEARTBEAT", time: "1772359205.000000000" })).not.toHaveProperty("instrument");
  });

  it("keeps instruments of any type", () => {
    const parsed = oandaInstrumentsSchema.parse({
      instruments: [{ name: "SPX500_USD", type: "CFD", displayName: "US SPX 500", displayPrecision: 1, pipLocation: 0 }],
    });
    expect(parsed.instruments[0].name).toBe("SPX500_USD");
  });
});
