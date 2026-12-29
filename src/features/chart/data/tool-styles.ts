import type { DrawingStyle, DrawingTool } from "../types/engine";

export interface ToolCapabilities {
  line: boolean;
  extend: boolean;
  fill: boolean;
  gradient: boolean;
  text: boolean;
}

const caps = (partial: Partial<ToolCapabilities>): ToolCapabilities => ({
  line: true,
  extend: false,
  fill: false,
  gradient: false,
  text: false,
  ...partial,
});

export const TOOL_CAPABILITIES: Record<DrawingTool, ToolCapabilities> = {
  trend_line: caps({ extend: true, text: true }),
  ray: caps({ extend: true, text: true }),
  extended_line: caps({ extend: true, text: true }),
  horizontal_line: caps({ text: true }),
  horizontal_ray: caps({ text: true }),
  vertical_line: caps({ text: true }),
  arrow: caps({ text: true }),
  parallel_channel: caps({ extend: true, fill: true, text: true }),
  rectangle: caps({ extend: true, fill: true, gradient: true, text: true }),
  brush: caps({}),
  fib_retracement: caps({ extend: true, fill: true }),
  fib_extension: caps({ extend: true, fill: true }),
  price_range: caps({ line: false, fill: true }),
  date_price_range: caps({ line: false, fill: true }),
  long_position: caps({ line: false, fill: true }),
  short_position: caps({ line: false, fill: true }),
  text: caps({ line: false, fill: true, text: true }),
};

const TOOL_STYLE_PRESETS: Partial<Record<DrawingTool, Partial<DrawingStyle>>> = {
  ray: { extendRight: true },
  extended_line: { extendLeft: true, extendRight: true },
  text: { text: "Text", textAlign: "left", textVerticalAlign: "middle", fillOpacity: 0.1 },
  fib_retracement: { fillOpacity: 0.08 },
  fib_extension: { fillOpacity: 0.08 },
  long_position: { fillOpacity: 0.18 },
  short_position: { fillOpacity: 0.18 },
};

export function styleForTool(tool: DrawingTool, base: DrawingStyle): DrawingStyle {
  return { ...base, text: "", ...TOOL_STYLE_PRESETS[tool] };
}
