import type { ProviderChoice } from "./market";

export interface CandlePartColors {
  visible: boolean;
  up: string;
  down: string;
}

export interface ChartAppearance {
  symbol: {
    body: CandlePartColors;
    border: CandlePartColors;
    wick: CandlePartColors;
    compareToPreviousClose: boolean;
    lineColor: string;
  };
  statusLine: {
    title: boolean;
    ohlc: boolean;
    change: boolean;
    volume: boolean;
    indicatorLegends: boolean;
    indicatorArguments: boolean;
  };
  scales: {
    lastPriceLine: boolean;
    lastPriceLabel: boolean;
    lastPriceColor: string | null;
    highLowMarks: boolean;
    position: "left" | "right";
  };
  canvas: {
    background: "theme" | "solid" | "gradient";
    backgroundColor: string;
    backgroundColor2: string;
    verticalGrid: boolean;
    horizontalGrid: boolean;
    gridColor: string | null;
    crosshairColor: string | null;
    crosshairDashed: boolean;
    textColor: string | null;
    watermark: boolean;
  };
  alerts: {
    lineColor: string;
    sound: boolean;
    browserNotification: boolean;
  };
  data: {
    provider: ProviderChoice;
  };
}

export const DEFAULT_APPEARANCE: ChartAppearance = {
  symbol: {
    body: { visible: true, up: "#26a69a", down: "#ef5350" },
    border: { visible: true, up: "#26a69a", down: "#ef5350" },
    wick: { visible: true, up: "#26a69a", down: "#ef5350" },
    compareToPreviousClose: false,
    lineColor: "#63b56c",
  },
  statusLine: {
    title: true,
    ohlc: true,
    change: true,
    volume: true,
    indicatorLegends: true,
    indicatorArguments: true,
  },
  scales: {
    lastPriceLine: true,
    lastPriceLabel: true,
    lastPriceColor: null,
    highLowMarks: true,
    position: "right",
  },
  canvas: {
    background: "theme",
    backgroundColor: "#0b0e0c",
    backgroundColor2: "#16211a",
    verticalGrid: true,
    horizontalGrid: true,
    gridColor: null,
    crosshairColor: null,
    crosshairDashed: true,
    textColor: null,
    watermark: false,
  },
  alerts: {
    lineColor: "#e0a84f",
    sound: true,
    browserNotification: false,
  },
  data: {
    provider: "auto",
  },
};
