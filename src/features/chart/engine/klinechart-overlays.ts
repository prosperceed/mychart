import { registerOverlay } from "klinecharts";
import type { DrawingTool } from "../types/engine";
import { alertLineOverlay } from "./overlays/alert-overlay";
import { channelOverlay } from "./overlays/channel-overlay";
import { fibExtensionOverlay, fibRetracementOverlay } from "./overlays/fib-overlays";
import { registerChartFigures } from "./overlays/figures";
import {
  arcOverlay,
  curveOverlay,
  pathOverlay,
} from "./overlays/open-shape-overlays";
import {
  circleOverlay,
  ellipseOverlay,
  polylineOverlay,
  rotatedRectangleOverlay,
  triangleOverlay,
} from "./overlays/closed-shape-overlays";
import {
  arrowMarkDownOverlay,
  arrowMarkUpOverlay,
  highlighterOverlay,
} from "./overlays/marker-overlays";
import {
  horizontalLineOverlay,
  horizontalRayOverlay,
  lineOverlay,
  verticalLineOverlay,
} from "./overlays/line-overlays";
import { datePriceRangeOverlay, priceRangeOverlay } from "./overlays/measure-overlays";
import { longPositionOverlay, shortPositionOverlay } from "./overlays/position-overlays";
import { rectangleOverlay, textOverlay } from "./overlays/shape-overlays";
import { withHitArea } from "./overlays/hit-area";
import { tradeFillOverlay, tradeLinkOverlay } from "./overlays/trade-overlays";

export const OVERLAY_NAMES: Record<DrawingTool, string> = {
  trend_line: "mcLine",
  ray: "mcLine",
  extended_line: "mcLine",
  horizontal_line: "mcHorizontalLine",
  horizontal_ray: "mcHorizontalRay",
  vertical_line: "mcVerticalLine",
  arrow: "mcLine",
  parallel_channel: "mcChannel",
  rectangle: "mcRectangle",
  rotated_rectangle: "mcRotatedRectangle",
  circle: "mcCircle",
  ellipse: "mcEllipse",
  triangle: "mcTriangle",
  path: "mcPath",
  polyline: "mcPolyline",
  arc: "mcArc",
  curve: "mcCurve",
  brush: "brush",
  highlighter: "mcHighlighter",
  arrow_mark_up: "mcArrowMarkUp",
  arrow_mark_down: "mcArrowMarkDown",
  fib_retracement: "mcFibRetracement",
  fib_extension: "mcFibExtension",
  price_range: "mcPriceRange",
  date_price_range: "mcDatePriceRange",
  long_position: "mcLongPosition",
  short_position: "mcShortPosition",
  text: "mcText",
};

let registered = false;

export function registerChartOverlays() {
  if (registered) return;
  registered = true;
  registerChartFigures();
  [
    lineOverlay,
    horizontalLineOverlay,
    horizontalRayOverlay,
    verticalLineOverlay,
    channelOverlay,
    rectangleOverlay,
    rotatedRectangleOverlay,
    circleOverlay,
    ellipseOverlay,
    triangleOverlay,
    polylineOverlay,
    pathOverlay,
    curveOverlay,
    arcOverlay,
    highlighterOverlay,
    arrowMarkUpOverlay,
    arrowMarkDownOverlay,
    textOverlay,
    fibRetracementOverlay,
    fibExtensionOverlay,
    priceRangeOverlay,
    datePriceRangeOverlay,
    longPositionOverlay,
    shortPositionOverlay,
  ].forEach((template) => registerOverlay(withHitArea(template)));
  [alertLineOverlay, tradeFillOverlay, tradeLinkOverlay].forEach((template) => registerOverlay(template));
}
