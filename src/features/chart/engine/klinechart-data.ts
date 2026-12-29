import type { Chart, DataLoader, KLineData, Period } from "klinecharts";
import { heikinAshi } from "../indicators/formulas";
import type { ChartType } from "../types/engine";
import type {
  Candle,
  Instrument,
  MarketDataProvider,
  Timeframe,
  Unsubscribe,
} from "../types/market";
import type { EngineEvents } from "./engine-events";

const PAGE_SIZE = 500;

const PERIODS: Record<Timeframe, Period> = {
  "1m": { type: "minute", span: 1 },
  "5m": { type: "minute", span: 5 },
  "15m": { type: "minute", span: 15 },
  "30m": { type: "minute", span: 30 },
  "1h": { type: "hour", span: 1 },
  "4h": { type: "hour", span: 4 },
  "1d": { type: "day", span: 1 },
  "1w": { type: "week", span: 1 },
  "1M": { type: "month", span: 1 },
};

const toKLine = (candle: Candle): KLineData => ({ ...candle, timestamp: candle.time });

interface Source {
  instrument: Instrument;
  timeframe: Timeframe;
  provider: MarketDataProvider;
}

export class DataController {
  private source: Source | null = null;
  private raw: Candle[] = [];
  private rawKey = "";
  private chartType: ChartType = "candle";
  private generation = 0;
  private unsubscribe: Unsubscribe | null = null;
  private inflight: { key: string; promise: Promise<Candle[]> } | null = null;

  constructor(
    private readonly chart: Chart,
    private readonly events: EngineEvents,
  ) {
    chart.setDataLoader(this.loader);
  }

  load(instrument: Instrument, timeframe: Timeframe, provider: MarketDataProvider) {
    this.source = { instrument, timeframe, provider };
    this.chart.setSymbol({ ticker: instrument.symbol, pricePrecision: instrument.pricePrecision, volumePrecision: 2 });
    this.chart.setPeriod(PERIODS[timeframe]);
  }

  setChartType(type: ChartType) {
    const reload = (type === "heikin_ashi") !== (this.chartType === "heikin_ashi");
    this.chartType = type;
    if (reload) this.chart.resetData();
  }

  private key(source: Source) {
    return `${source.instrument.source}:${source.instrument.symbol}:${source.timeframe}`;
  }

  private present(candles: Candle[]): KLineData[] {
    return (this.chartType === "heikin_ashi" ? heikinAshi(candles) : candles).map(toKLine);
  }

  private request(source: Source, endTime?: number) {
    return source.provider.getCandles({
      symbol: source.instrument.symbol,
      source: source.instrument.source,
      timeframe: source.timeframe,
      endTime,
      limit: PAGE_SIZE,
    });
  }

  private readonly loader: DataLoader = {
    getBars: async ({ type, callback }) => {
      const source = this.source;
      if (!source || type === "backward" || type === "update") {
        callback([], false);
        return;
      }
      const generation = ++this.generation;
      const key = this.key(source);
      try {
        if (type === "init") {
          if (key !== this.rawKey || this.raw.length === 0) {
            this.events.emit("dataStatus", { state: "loading" });
            if (this.inflight?.key !== key) {
              this.inflight = { key, promise: this.request(source) };
            }
            const candles = await this.inflight.promise;
            if (generation !== this.generation) return;
            this.inflight = null;
            this.raw = candles;
            this.rawKey = key;
          }
          if (generation !== this.generation) return;
          this.events.emit("dataStatus", { state: "ready" });
          this.emitLast();
          callback(this.present(this.raw), { forward: this.raw.length >= PAGE_SIZE * 0.9, backward: false });
          return;
        }
        const older = await this.request(source, this.raw[0]?.time);
        if (generation !== this.generation || key !== this.rawKey) return;
        const fresh = older.filter((candle) => candle.time < (this.raw[0]?.time ?? Infinity));
        this.raw = [...fresh, ...this.raw];
        callback(this.present(fresh), { forward: fresh.length > 0 });
      } catch (error) {
        if (generation !== this.generation) return;
        const message = error instanceof Error ? error.message : "Market data is unavailable.";
        if (type === "init") {
          this.inflight = null;
          this.raw = [];
          this.rawKey = "";
          this.events.emit("dataStatus", { state: "error", message });
        }
        callback([], false);
      }
    },
    subscribeBar: ({ callback }) => {
      const source = this.source;
      if (!source) return;
      this.unsubscribe?.();
      this.unsubscribe = source.provider.subscribe(
        { symbol: source.instrument.symbol, source: source.instrument.source, timeframe: source.timeframe },
        (candle) => {
          const last = this.raw.at(-1);
          if (!last || candle.time < last.time) return;
          if (candle.time === last.time) this.raw[this.raw.length - 1] = candle;
          else this.raw.push(candle);
          const presented = this.chartType === "heikin_ashi" ? this.present(this.raw).at(-1) : toKLine(candle);
          if (presented) callback(presented);
          this.emitLast();
        },
      );
    },
    unsubscribeBar: () => {
      this.unsubscribe?.();
      this.unsubscribe = null;
    },
  };

  private emitLast() {
    const last = this.raw.at(-1);
    this.events.emit("lastCandle", last ? { open: last.open, close: last.close, time: last.time } : null);
  }

  destroy() {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.generation += 1;
  }
}
