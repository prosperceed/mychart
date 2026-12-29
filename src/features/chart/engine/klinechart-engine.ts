import { dispose, init, type Chart } from "klinecharts";
import type {
  ChartEngine,
  ChartEngineEvents,
  ChartType,
  Drawing,
  DrawingStyle,
  DrawingTool,
  EngineListener,
  EngineTheme,
  MagnetMode,
  PriceScaleMode,
} from "../types/engine";
import type { IndicatorInstance } from "../types/indicator";
import type { Instrument, MarketDataProvider, Timeframe } from "../types/market";
import { EngineEvents } from "./engine-events";
import { DataController } from "./klinechart-data";
import { DrawingController } from "./klinechart-drawings";
import { registerChartIndicators } from "./klinechart-indicators";
import { syncIndicators } from "./klinechart-indicator-sync";
import { registerChartOverlays } from "./klinechart-overlays";
import { buildStyles } from "./klinechart-theme";

const CANDLE_PANE = "candle_pane";
const SCALE_AXES: Record<PriceScaleMode, string> = { normal: "normal", log: "logarithm", percent: "percentage" };
const BACKGROUNDS: Record<EngineTheme, string> = { dark: "#0b0e0c", light: "#ffffff" };

export class KLineChartEngine implements ChartEngine {
  private readonly chart: Chart;
  private readonly events = new EngineEvents();
  private readonly data: DataController;
  private readonly drawings: DrawingController;
  private readonly observer: ResizeObserver;
  private readonly font: string;
  private theme: EngineTheme;
  private chartType: ChartType = "candle";
  private indicators: IndicatorInstance[] = [];
  private pricePrecision = 2;

  constructor(container: HTMLElement, theme: EngineTheme) {
    registerChartIndicators();
    registerChartOverlays();
    this.theme = theme;
    this.font = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains-mono").trim() || "monospace";
    const chart = init(container, {
      styles: buildStyles(theme, this.chartType, this.font),
      layout: { pane: { height: 100, minHeight: 60 } },
    });
    if (!chart) throw new Error("The chart could not start in this browser.");
    this.chart = chart;
    this.data = new DataController(chart, this.events);
    this.drawings = new DrawingController(chart, this.events);
    this.observer = new ResizeObserver(() => chart.resize());
    this.observer.observe(container);
  }

  load(instrument: Instrument, timeframe: Timeframe, provider: MarketDataProvider) {
    this.pricePrecision = instrument.pricePrecision;
    this.data.load(instrument, timeframe, provider);
    this.setIndicators(this.indicators);
  }

  setTheme(theme: EngineTheme) {
    this.theme = theme;
    this.chart.setStyles(buildStyles(theme, this.chartType, this.font));
  }

  setChartType(type: ChartType) {
    this.chartType = type;
    this.chart.setStyles(buildStyles(this.theme, type, this.font));
    this.data.setChartType(type);
  }

  setIndicators(indicators: IndicatorInstance[]) {
    syncIndicators(this.chart, this.indicators, indicators, this.pricePrecision);
    this.indicators = indicators;
  }

  setPriceScale(mode: PriceScaleMode) {
    this.chart.overrideYAxis({ paneId: CANDLE_PANE, name: SCALE_AXES[mode] });
  }

  setTimezone(timezone: string) {
    this.chart.setTimezone(timezone);
  }

  startDrawing(tool: DrawingTool, style: DrawingStyle) {
    this.drawings.start(tool, style);
  }

  cancelDrawing() {
    this.drawings.cancel();
  }

  setMagnet(mode: MagnetMode) {
    this.drawings.setMagnet(mode);
  }

  getDrawings(): Drawing[] {
    return this.drawings.all();
  }

  setDrawings(drawings: Drawing[]) {
    this.drawings.replace(drawings);
  }

  updateDrawing(id: string, style: DrawingStyle) {
    this.drawings.update(id, style);
  }

  removeDrawing(id: string) {
    this.drawings.remove(id);
  }

  setDrawingsVisible(visible: boolean) {
    this.drawings.setVisible(visible);
  }

  setDrawingsLocked(locked: boolean) {
    this.drawings.setLocked(locked);
  }

  zoom(direction: "in" | "out") {
    this.chart.zoomAtCoordinate(direction === "in" ? 1.25 : 0.8, undefined, 160);
  }

  resetView() {
    this.chart.setBarSpace(8);
    this.chart.scrollToRealTime(200);
  }

  screenshot(): string {
    return this.chart.getConvertPictureUrl(true, "png", BACKGROUNDS[this.theme]);
  }

  resize() {
    this.chart.resize();
  }

  on<K extends keyof ChartEngineEvents>(event: K, listener: EngineListener<K>) {
    return this.events.on(event, listener);
  }

  destroy() {
    this.observer.disconnect();
    this.data.destroy();
    this.events.clear();
    dispose(this.chart);
  }
}
