import type { Candle } from "../types/market";
import { ema, rma, rollingExtreme, rollingStdev, sma, type Series } from "./math";

type Bar = Pick<Candle, "open" | "high" | "low" | "close" | "volume" | "time">;

const closes = (bars: Bar[]): Series => bars.map((bar) => bar.close);

export function movingAverage(bars: Bar[], length: number): Series {
  return sma(closes(bars), length);
}

export function exponentialAverage(bars: Bar[], length: number): Series {
  return ema(closes(bars), length);
}

export function bollingerBands(bars: Bar[], length: number, mult: number) {
  const basis = sma(closes(bars), length);
  const deviation = rollingStdev(closes(bars), length);
  return {
    basis,
    upper: basis.map((mid, i) =>
      mid === null ? null : mid + mult * (deviation[i] ?? 0),
    ),
    lower: basis.map((mid, i) =>
      mid === null ? null : mid - mult * (deviation[i] ?? 0),
    ),
  };
}

export function relativeStrength(bars: Bar[], length: number): Series {
  const gains: Series = bars.map((bar, i) =>
    i === 0 ? null : Math.max(bar.close - bars[i - 1].close, 0),
  );
  const losses: Series = bars.map((bar, i) =>
    i === 0 ? null : Math.max(bars[i - 1].close - bar.close, 0),
  );
  const avgGain = rma(gains, length);
  const avgLoss = rma(losses, length);
  return avgGain.map((gain, i) => {
    const loss = avgLoss[i];
    if (gain === null || loss === null) {
      return null;
    }
    if (loss === 0) {
      return 100;
    }
    return gain === 0 ? 0 : 100 - 100 / (1 + gain / loss);
  });
}

export function macd(bars: Bar[], fast: number, slow: number, signal: number) {
  const fastLine = ema(closes(bars), fast);
  const slowLine = ema(closes(bars), slow);
  const line: Series = fastLine.map((f, i) => {
    const s = slowLine[i];
    return f === null || s === null ? null : f - s;
  });
  const signalLine = ema(line, signal);
  const histogram: Series = line.map((value, i) => {
    const sig = signalLine[i];
    return value === null || sig === null ? null : value - sig;
  });
  return { line, signal: signalLine, histogram };
}

export function stochastic(
  bars: Bar[],
  kLength: number,
  kSmoothing: number,
  dSmoothing: number,
) {
  const highest = rollingExtreme(bars.map((b) => b.high), kLength, Math.max);
  const lowest = rollingExtreme(bars.map((b) => b.low), kLength, Math.min);
  const raw: Series = bars.map((bar, i) => {
    const hi = highest[i];
    const lo = lowest[i];
    if (hi === null || lo === null) {
      return null;
    }
    return hi === lo ? 50 : (100 * (bar.close - lo)) / (hi - lo);
  });
  const k = sma(raw, kSmoothing);
  return { k, d: sma(k, dSmoothing) };
}

export function trueRange(bars: Bar[]): number[] {
  return bars.map((bar, i) => {
    if (i === 0) {
      return bar.high - bar.low;
    }
    const prevClose = bars[i - 1].close;
    return Math.max(
      bar.high - bar.low,
      Math.abs(bar.high - prevClose),
      Math.abs(bar.low - prevClose),
    );
  });
}

export function averageTrueRange(bars: Bar[], length: number): Series {
  return rma(trueRange(bars), length);
}

export function sessionVwap(bars: Bar[]): Series {
  let sessionKey = "";
  let priceVolume = 0;
  let volume = 0;
  return bars.map((bar) => {
    const key = new Date(bar.time).toISOString().slice(0, 10);
    if (key !== sessionKey) {
      sessionKey = key;
      priceVolume = 0;
      volume = 0;
    }
    const typical = (bar.high + bar.low + bar.close) / 3;
    priceVolume += typical * bar.volume;
    volume += bar.volume;
    return volume === 0 ? typical : priceVolume / volume;
  });
}

export function volumeAverage(bars: Bar[], length: number): Series {
  return sma(
    bars.map((bar) => bar.volume),
    length,
  );
}

export function heikinAshi<T extends Bar>(bars: T[]): T[] {
  const out: T[] = [];
  bars.forEach((bar, i) => {
    const close = (bar.open + bar.high + bar.low + bar.close) / 4;
    const prev = out[i - 1];
    const open = prev ? (prev.open + prev.close) / 2 : (bar.open + bar.close) / 2;
    out.push({
      ...bar,
      open,
      close,
      high: Math.max(bar.high, open, close),
      low: Math.min(bar.low, open, close),
    });
  });
  return out;
}
