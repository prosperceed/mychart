import { create } from "zustand";
import { DEFAULT_INSTRUMENT } from "../data/instruments";
import { defaultParams } from "../indicators/catalog";
import type { ChartType, PriceScaleMode } from "../types/engine";
import type { IndicatorInstance, IndicatorType } from "../types/indicator";
import type { Instrument, Timeframe } from "../types/market";

export interface ChartSettings {
  instrument: Instrument;
  timeframe: Timeframe;
  chartType: ChartType;
  priceScale: PriceScaleMode;
  timezone: string;
  indicators: IndicatorInstance[];
}

interface ChartState extends ChartSettings {
  setInstrument: (instrument: Instrument) => void;
  setTimeframe: (timeframe: Timeframe) => void;
  setChartType: (chartType: ChartType) => void;
  setPriceScale: (priceScale: PriceScaleMode) => void;
  setTimezone: (timezone: string) => void;
  setIndicators: (indicators: IndicatorInstance[]) => void;
  addIndicator: (type: IndicatorType) => void;
  updateIndicator: (id: string, patch: Partial<Omit<IndicatorInstance, "id" | "type">>) => void;
  removeIndicator: (id: string) => void;
  applySettings: (settings: Partial<ChartSettings>) => void;
}

export const DEFAULT_SETTINGS: ChartSettings = {
  instrument: DEFAULT_INSTRUMENT,
  timeframe: "4h",
  chartType: "candle",
  priceScale: "normal",
  timezone: "Etc/UTC",
  indicators: [
    { id: "default-ema", type: "EMA", params: defaultParams("EMA"), visible: true },
    { id: "default-vol", type: "VOL", params: defaultParams("VOL"), visible: true },
  ],
};

export const useChartStore = create<ChartState>((set) => ({
  ...DEFAULT_SETTINGS,
  setInstrument: (instrument) => set({ instrument }),
  setTimeframe: (timeframe) => set({ timeframe }),
  setChartType: (chartType) => set({ chartType }),
  setPriceScale: (priceScale) => set({ priceScale }),
  setTimezone: (timezone) => set({ timezone }),
  setIndicators: (indicators) => set({ indicators }),
  addIndicator: (type) =>
    set((state) => ({
      indicators: [
        ...state.indicators,
        { id: crypto.randomUUID(), type, params: defaultParams(type), visible: true },
      ],
    })),
  updateIndicator: (id, patch) =>
    set((state) => ({
      indicators: state.indicators.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    })),
  removeIndicator: (id) =>
    set((state) => ({ indicators: state.indicators.filter((item) => item.id !== id) })),
  applySettings: (settings) => set(settings),
}));

export function selectSettings(state: ChartState): ChartSettings {
  return {
    instrument: state.instrument,
    timeframe: state.timeframe,
    chartType: state.chartType,
    priceScale: state.priceScale,
    timezone: state.timezone,
    indicators: state.indicators,
  };
}
