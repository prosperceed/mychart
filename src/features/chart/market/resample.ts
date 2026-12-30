import type { Candle } from "../types/market";
import type { ResampleMode } from "./timeframes";

export function bucketOf(time: number, mode: ResampleMode, factor: number): number {
  if (mode.kind === "month") {
    const date = new Date(time);
    const index = date.getUTCFullYear() * 12 + date.getUTCMonth();
    const bucket = Math.floor(index / factor) * factor;
    return Date.UTC(Math.floor(bucket / 12), bucket % 12, 1);
  }
  const phase = ((time % mode.baseMs) + mode.baseMs) % mode.baseMs;
  return phase + Math.floor((time - phase) / mode.bucketMs) * mode.bucketMs;
}

function merge(into: Candle, next: Candle): Candle {
  return {
    time: into.time,
    open: into.open,
    high: Math.max(into.high, next.high),
    low: Math.min(into.low, next.low),
    close: next.close,
    volume: into.volume + next.volume,
  };
}

export function aggregateCandles(candles: Candle[], mode: ResampleMode, factor: number): Candle[] {
  const buckets: Array<{ candle: Candle; count: number }> = [];
  for (const candle of [...candles].sort((a, b) => a.time - b.time)) {
    const time = bucketOf(candle.time, mode, factor);
    const last = buckets.at(-1);
    if (last && last.candle.time === time) {
      last.candle = merge(last.candle, candle);
      last.count += 1;
    } else {
      buckets.push({ candle: { ...candle, time }, count: 1 });
    }
  }
  const startsPartway = buckets.length > 1 && buckets[0].count < factor;
  return (startsPartway ? buckets.slice(1) : buckets).map((bucket) => bucket.candle);
}

export class LiveResampler {
  private bucket: Candle | null;
  private baseTime: number | null = null;
  private earlierVolume = 0;

  constructor(
    private readonly mode: ResampleMode,
    private readonly factor: number,
    seed: Candle | null,
  ) {
    this.bucket = seed;
  }

  push(base: Candle): Candle {
    const time = bucketOf(base.time, this.mode, this.factor);
    if (!this.bucket || this.bucket.time !== time) {
      this.bucket = { ...base, time };
      this.baseTime = base.time;
      this.earlierVolume = 0;
      return this.bucket;
    }
    if (this.baseTime === null) {
      this.earlierVolume = Math.max(0, this.bucket.volume - base.volume);
    } else if (base.time !== this.baseTime) {
      this.earlierVolume = this.bucket.volume;
    }
    this.baseTime = base.time;
    this.bucket = {
      time,
      open: this.bucket.open,
      high: Math.max(this.bucket.high, base.high),
      low: Math.min(this.bucket.low, base.low),
      close: base.close,
      volume: this.earlierVolume + base.volume,
    };
    return this.bucket;
  }
}
