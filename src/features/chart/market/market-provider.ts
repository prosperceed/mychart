import type { Candle, Instrument, MarketDataProvider, ProviderAvailability, ProviderChoice, Timeframe } from "../types/market";
import { requestCandles } from "./api-client";
import { gateCandleStream } from "./gate-stream";
import { toGatePair } from "./gate-symbols";
import { isMarketOpen } from "./market-hours";
import { subscribePrices } from "./price-stream";
import { preferredSource, routeItem } from "./provider-routing";
import { LiveResampler } from "./resample";
import { TickCandles } from "./tick-candles";
import { resolveTimeframe } from "./timeframes";

export interface ProviderRouting {
  choice: ProviderChoice;
  available: ProviderAvailability;
}

const MINUTE = 60_000;

const FAST_POLL_SOURCES = new Set<Instrument["source"]>(["forexcom"]);
const FAST_POLL_MS = 10_000;

export function pollIntervalMs(timeframe: Timeframe, source?: Instrument["source"]): number {
  if (source && FAST_POLL_SOURCES.has(source)) return FAST_POLL_MS;
  if (timeframe.endsWith("m") && !timeframe.endsWith("M")) return MINUTE;
  if (timeframe.endsWith("h")) return 2 * MINUTE;
  return 5 * MINUTE;
}

type OnCandle = (candle: Candle) => void;

function poll(instrument: Instrument, timeframe: Timeframe, onCandle: OnCandle) {
  let active = true;
  const tick = async () => {
    if (document.hidden || !isMarketOpen(instrument)) return;
    const candles = await requestCandles({ ...instrument, timeframe, limit: 2 }).catch(() => []);
    if (active) candles.forEach(onCandle);
  };
  const timer = setInterval(tick, pollIntervalMs(timeframe, instrument.source));
  return () => {
    active = false;
    clearInterval(timer);
  };
}

function stream(instrument: Instrument, timeframe: Timeframe, onCandle: OnCandle, last: Candle | null) {
  const builder = new TickCandles(timeframe, last);
  let fallback: (() => void) | null = null;
  const close = subscribePrices(
    instrument.symbol,
    (tick) => onCandle(builder.push(tick)),
    () => {
      fallback = poll(instrument, timeframe, onCandle);
    },
  );
  return () => {
    close();
    fallback?.();
  };
}

export function createMarketDataProvider({ choice, available }: ProviderRouting): MarketDataProvider {
  const route = <T extends Pick<Instrument, "source" | "symbol">>(item: T) => routeItem(item, choice, available);
  return {
    id: `mychart:${preferredSource(choice, available)}`,
    getCandles: (request) => requestCandles(route(request)),
    subscribe(instrument, timeframe, onCandle, last) {
      const routed = route(instrument);
      if (routed.source === "oanda") return stream(routed, timeframe, onCandle, last ?? null);
      if (routed.source !== "gateio") return poll(routed, timeframe, onCandle);
      const resolved = resolveTimeframe("gateio", timeframe);
      const resampler = resolved.mode ? new LiveResampler(resolved.mode, resolved.factor, last ?? null) : null;
      return gateCandleStream.subscribe(resolved.interval, toGatePair(routed.symbol), (candle) =>
        onCandle(resampler ? resampler.push(candle) : candle),
      );
    },
  };
}
