import { registerOverlay } from "klinecharts";
import type { DrawingTool } from "../types/engine";
import { fibExtensionOverlay, fibRetracementOverlay } from "./overlays/fib-overlays";
import { datePriceRangeOverlay, priceRangeOverlay } from "./overlays/measure-overlays";
import { longPositionOverlay, shortPositionOverlay } from "./overlays/position-overlays";
import { arrowOverlay, rectangleOverlay, textOverlay } from "./overlays/shape-overlays";

export const OVERLAY_NAMES: Record<DrawingTool, string> = {
  trend_line: "segment",
  ray: "rayLine",
  extended_line: "straightLine",
  horizontal_line: "horizontalStraightLine",
  horizontal_ray: "horizontalRayLine",
  vertical_line: "verticalStraightLine",
  arrow: "mcArrow",
  parallel_channel: "parallelStraightLine",
  rectangle: "mcRectangle",
  brush: "brush",
  fib_retracement: "mcFibRetracement",
  fib_extension: "mcFibExtension",
  price_range: "mcPriceRange",
  date_price_range: "mcDatePriceRange",
  long_position: "mcLongPosition",
  short_position: "mcShortPosition",
  text: "mcText",
};

const TOOLS_BY_OVERLAY = new Map(
  Object.entries(OVERLAY_NAMES).map(([tool, name]) => [name, tool as DrawingTool]),
);

export const toolFromOverlay = (name: string) => TOOLS_BY_OVERLAY.get(name) ?? null;

let registered = false;

export function registerChartOverlays() {
  if (registered) return;
  registered = true;
  [
    arrowOverlay,
    rectangleOverlay,
    textOverlay,
    fibRetracementOverlay,
    fibExtensionOverlay,
    priceRangeOverlay,
    datePriceRangeOverlay,
    longPositionOverlay,
    shortPositionOverlay,
  ].forEach((template) => registerOverlay(template));
}
