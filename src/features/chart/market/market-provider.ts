import type { MarketDataProvider } from "../types/market";
import { requestCandles } from "./api-client";
import { gateCandleStream } from "./gate-stream";
import { toGatePair } from "./gate-symbols";
import { LiveResampler } from "./resample";
import { resolveTimeframe } from "./timeframes";

const POLL_INTERVAL_MS = 30_000;

export function createMarketDataProvider(): MarketDataProvider {
  return {
    id: "mychart-composite",
    getCandles: requestCandles,
    subscribe(request, onCandle, last) {
      if (request.source === "gateio") {
        const resolved = resolveTimeframe("gateio", request.timeframe);
        const resampler = resolved.mode ? new LiveResampler(resolved.mode, resolved.factor, last ?? null) : null;
        return gateCandleStream.subscribe(resolved.interval, toGatePair(request.symbol), (candle) =>
          onCandle(resampler ? resampler.push(candle) : candle),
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
