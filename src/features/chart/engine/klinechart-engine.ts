import { dispose, init, type Chart } from "klinecharts";
import { DEFAULT_APPEARANCE, type ChartAppearance } from "../types/appearance";
import type {
  AlertLine,
  ChartEngine,
  ChartEngineEvents,
  ChartType,
  Drawing,
  DrawingPoint,
  DrawingStyle,
  DrawingTool,
  EngineListener,
  EngineTheme,
  MagnetMode,
  PriceScaleMode,
  TradeMarkers,
} from "../types/engine";
import type { IndicatorInstance } from "../types/indicator";
import type { Instrument, MarketDataProvider, Timeframe } from "../types/market";
import { EngineEvents } from "./engine-events";
import { DataController } from "./klinechart-data";
import { DrawingController } from "./klinechart-drawings";
import { registerChartIndicators } from "./klinechart-indicators";
import { syncIndicators } from "./klinechart-indicator-sync";
import { registerChartOverlays } from "./klinechart-overlays";
import { AlertController } from "./klinechart-alerts";
import { applyAxisPosition, applyPriceScale } from "./klinechart-axes";
import { buildStyles } from "./klinechart-styles";
import { renderTradeMarkers } from "./klinechart-trades";
import { PALETTE } from "./klinechart-theme";


const SCROLL_MS = 300;

export class KLineChartEngine implements ChartEngine {
  private readonly chart: Chart;
  private readonly events = new EngineEvents();
  private readonly data: DataController;
  private readonly drawings: DrawingController;
  private readonly alerts: AlertController;
  private readonly observer: ResizeObserver;
  private readonly font: string;
  private theme: EngineTheme;
  private chartType: ChartType = "candle";
  private indicators: IndicatorInstance[] = [];
  private pricePrecision = 2;
  private appearance: ChartAppearance = DEFAULT_APPEARANCE;

  constructor(
    private readonly container: HTMLElement,
    theme: EngineTheme,
  ) {
    registerChartIndicators();
    registerChartOverlays();
    this.theme = theme;
    this.font = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains-mono").trim() || "monospace";
    const chart = init(container, {
      styles: this.styles(),
      layout: { pane: { height: 100, minHeight: 60 } },
    });
    if (!chart) throw new Error("The chart could not start in this browser.");
    this.chart = chart;
    this.data = new DataController(chart, this.events);
    this.drawings = new DrawingController(chart, this.events);
    this.alerts = new AlertController(chart, this.events);
    this.events.on("dataStatus", (status) => {
      if (status.state === "ready") this.alerts.render();
    });
    chart.subscribeAction("onVisibleRangeChange", this.onVisibleRange);
    this.observer = new ResizeObserver(() => chart.resize());
    this.observer.observe(container);
    container.addEventListener("dblclick", this.onDoubleClick);
  }

  load(instrument: Instrument, timeframe: Timeframe, provider: MarketDataProvider) {
    this.pricePrecision = instrument.pricePrecision;
    this.data.load(instrument, timeframe, provider);
    this.setIndicators(this.indicators);
  }

  private styles() {
    return buildStyles({ theme: this.theme, chartType: this.chartType, font: this.font, appearance: this.appearance });
  }

  setTheme(theme: EngineTheme) {
    this.theme = theme;
    this.chart.setStyles(this.styles());
  }

  setAppearance(appearance: ChartAppearance) {
    const moved = appearance.scales.position !== this.appearance.scales.position;
    this.appearance = appearance;
    this.chart.setStyles(this.styles());
    this.alerts.setColor(appearance.alerts.lineColor);
    if (moved) applyAxisPosition(this.chart, appearance.scales.position);
  }

  setAlerts(alerts: AlertLine[]) { this.alerts.set(alerts); }

  setTradeMarkers(markers: TradeMarkers) { renderTradeMarkers(this.chart, markers); }

  setChartType(type: ChartType) {
    this.chartType = type;
    this.chart.setStyles(this.styles());
    this.data.setChartType(type);
  }

  setIndicators(indicators: IndicatorInstance[]) {
    syncIndicators(this.chart, this.indicators, indicators, this.pricePrecision);
    this.indicators = indicators;
  }

  setPriceScale(mode: PriceScaleMode) { applyPriceScale(this.chart, mode); }

  setTimezone(timezone: string) { this.chart.setTimezone(timezone); }

  startDrawing(tool: DrawingTool, style: DrawingStyle) { this.drawings.start(tool, style); }

  cancelDrawing() { this.drawings.cancel(); }

  finishDrawing() { return this.drawings.finishPending(); }

  setMagnet(mode: MagnetMode) { this.drawings.setMagnet(mode); }

  getDrawings(): Drawing[] { return this.drawings.all(); }

  setDrawings(drawings: Drawing[]) { this.drawings.replace(drawings); }

  updateDrawing(id: string, style: DrawingStyle) { this.drawings.update(id, style); }

  moveDrawing(id: string, points: DrawingPoint[]) { this.drawings.movePoints(id, points); }

  straightenDrawing(id: string) { this.drawings.straighten(id); }

  nudgeDrawing(id: string, step: { bars: number; pixels: number }) { this.drawings.nudge(id, step); }

  async goToTime(time: number): Promise<"reached" | "earliest"> {
    const result = await this.data.loadUntil(time);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const earliest = this.data.earliestTime();
    this.chart.scrollToTimestamp(earliest !== null ? Math.max(time, earliest) : time, SCROLL_MS);
    return result;
  }

  scrollToLatest() { this.chart.scrollToRealTime(SCROLL_MS); }

  private atLatest = true;

  private readonly onVisibleRange = (range?: unknown) => {
    const realTo = (range as { realTo?: number } | undefined)?.realTo;
    if (realTo === undefined) return;
    const atLatest = realTo >= this.chart.getDataList().length;
    if (atLatest === this.atLatest) return;
    this.atLatest = atLatest;
    this.events.emit("viewAtLatest", atLatest);
  };

  removeDrawing(id: string) { this.drawings.remove(id); }

  setDrawingsVisible(visible: boolean) { this.drawings.setVisible(visible); }

  setDrawingsLocked(locked: boolean) { this.drawings.setLocked(locked); }

  zoom(direction: "in" | "out") { this.chart.zoomAtCoordinate(direction === "in" ? 1.25 : 0.8, undefined, 160); }

  resetView() {
    this.chart.setBarSpace(8);
    this.chart.scrollToRealTime(200);
  }

  screenshot(): string {
    const { canvas } = this.appearance;
    const background = canvas.background === "theme" ? PALETTE[this.theme].background : canvas.backgroundColor;
    return this.chart.getConvertPictureUrl(true, "png", background);
  }

  resize() { this.chart.resize(); }

  on<K extends keyof ChartEngineEvents>(event: K, listener: EngineListener<K>) { return this.events.on(event, listener); }

  private readonly onDoubleClick = () => requestAnimationFrame(() => this.drawings.finishPending());

  destroy() {
    this.container.removeEventListener("dblclick", this.onDoubleClick);
    this.observer.disconnect();
    this.data.destroy();
    this.events.clear();
    dispose(this.chart);
  }
}
