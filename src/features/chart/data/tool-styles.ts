import type { DrawingStyle, DrawingTool } from "../types/engine";

export interface ToolCapabilities {
  line: boolean;
  extend: boolean;
  ends: boolean;
  fill: boolean;
  gradient: boolean;
  text: boolean;
  position: boolean;
}

const caps = (partial: Partial<ToolCapabilities>): ToolCapabilities => ({
  line: true,
  extend: false,
  ends: false,
  fill: false,
  gradient: false,
  text: false,
  position: false,
  ...partial,
});

export const TOOL_CAPABILITIES: Record<DrawingTool, ToolCapabilities> = {
  trend_line: caps({ extend: true, ends: true, text: true }),
  ray: caps({ extend: true, ends: true, text: true }),
  extended_line: caps({ extend: true, ends: true, text: true }),
  horizontal_line: caps({ text: true }),
  horizontal_ray: caps({ text: true }),
  vertical_line: caps({ text: true }),
  arrow: caps({ ends: true, text: true }),
  parallel_channel: caps({ extend: true, fill: true, text: true }),
  rectangle: caps({ extend: true, fill: true, gradient: true, text: true }),
  rotated_rectangle: caps({ fill: true, gradient: true, text: true }),
  circle: caps({ fill: true, gradient: true, text: true }),
  ellipse: caps({ fill: true, gradient: true, text: true }),
  triangle: caps({ fill: true, gradient: true, text: true }),
  path: caps({ ends: true, text: true }),
  polyline: caps({ fill: true, gradient: true, text: true }),
  arc: caps({ fill: true }),
  curve: caps({ ends: true, text: true }),
  brush: caps({}),
  highlighter: caps({}),
  arrow_mark_up: caps({ text: true }),
  arrow_mark_down: caps({ text: true }),
  fib_retracement: caps({ extend: true, fill: true }),
  fib_extension: caps({ extend: true, fill: true }),
  price_range: caps({ line: false, fill: true }),
  date_price_range: caps({ line: false, fill: true }),
  long_position: caps({ line: false, position: true }),
  short_position: caps({ line: false, position: true }),
  text: caps({ line: false, fill: true, text: true }),
};

const TOOL_STYLE_PRESETS: Partial<Record<DrawingTool, Partial<DrawingStyle>>> = {
  ray: { extendRight: true },
  extended_line: { extendLeft: true, extendRight: true },
  arrow: { arrowEnd: true },
  path: { arrowEnd: true },
  highlighter: { color: "#ffeb3b", lineWidth: 4 },
  arrow_mark_up: { color: "#26a69a", textVerticalAlign: "bottom" },
  arrow_mark_down: { color: "#ef5350", textVerticalAlign: "top" },
  arc: { fillOpacity: 0.12 },
  text: { text: "Text", textAlign: "left", textVerticalAlign: "middle", fillOpacity: 0.1 },
  fib_retracement: { fillOpacity: 0.08 },
  fib_extension: { fillOpacity: 0.08 },
  long_position: { fillOpacity: 0.18 },
  short_position: { fillOpacity: 0.18 },
};

export function styleForTool(tool: DrawingTool, base: DrawingStyle): DrawingStyle {
  return { ...base, text: "", ...TOOL_STYLE_PRESETS[tool] };
}

export const MULTI_POINT_MIN: Partial<Record<DrawingTool, number>> = { path: 2, polyline: 3 };
