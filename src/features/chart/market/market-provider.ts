import type { MarketDataProvider } from "../types/market";
import { requestCandles } from "./api-client";
import { gateCandleStream } from "./gate-stream";
import { GATE_INTERVALS, toGatePair } from "./gate-symbols";

const POLL_INTERVAL_MS = 30_000;

export function createMarketDataProvider(): MarketDataProvider {
  return {
    id: "mychart-composite",
    getCandles: requestCandles,
    subscribe(request, onCandle) {
      if (request.source === "gateio") {
        return gateCandleStream.subscribe(
          GATE_INTERVALS[request.timeframe],
          toGatePair(request.symbol),
          onCandle,
        );
      }

      let active = true;
      const poll = async () => {
        if (document.hidden) return;
        const candles = await requestCandles({ ...request, limit: 2 }).catch(() => []);
        if (active) candles.forEach(onCandle);
      };
      const timer = setInterval(poll, POLL_INTERVAL_MS);
      return () => {
        active = false;
        clearInterval(timer);
      };
    },
  };
}
