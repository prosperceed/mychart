import type { DrawingTool } from "../types/engine";

export interface ShortcutGroup {
  title: string;
  items: Array<{ keys: string[]; label: string }>;
}

export const TOOL_SHORTCUTS: Partial<Record<DrawingTool, { code: string; shift?: boolean; label: string }>> = {
  trend_line: { code: "KeyT", label: "Alt T" },
  horizontal_line: { code: "KeyH", label: "Alt H" },
  horizontal_ray: { code: "KeyJ", label: "Alt J" },
  vertical_line: { code: "KeyV", label: "Alt V" },
  fib_retracement: { code: "KeyF", label: "Alt F" },
  rectangle: { code: "KeyR", shift: true, label: "Alt Shift R" },
  long_position: { code: "KeyL", label: "Alt L" },
  short_position: { code: "KeyS", shift: true, label: "Alt Shift S" },
};

export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: "Chart",
    items: [
      { keys: ["Type any letter"], label: "Search symbols" },
      { keys: ["Ctrl", "K"], label: "Search symbols" },
      { keys: ["/"], label: "Indicators" },
      { keys: ["Alt", "R"], label: "Reset chart view" },
      { keys: ["Alt", "G"], label: "Go to a date" },
      { keys: ["Shift", "+ / −"], label: "Zoom in / out" },
      { keys: ["Shift", "← / →"], label: "Scroll left / right" },
      { keys: ["Alt", "S"], label: "Download a snapshot" },
      { keys: ["Alt", "W"], label: "Add symbol to watchlist" },
      { keys: ["Alt", "A"], label: "Create an alert" },
      { keys: ["Shift", "F"], label: "Full screen" },
      { keys: ["Ctrl", "S"], label: "Save layout" },
    ],
  },
  {
    title: "Drawing",
    items: [
      { keys: ["Alt", "T"], label: "Trend line" },
      { keys: ["Alt", "H"], label: "Horizontal line" },
      { keys: ["Alt", "J"], label: "Horizontal ray" },
      { keys: ["Alt", "V"], label: "Vertical line" },
      { keys: ["Alt", "F"], label: "Fib retracement" },
      { keys: ["Alt", "Shift", "R"], label: "Rectangle" },
      { keys: ["Alt", "L"], label: "Long position" },
      { keys: ["Alt", "Shift", "S"], label: "Short position" },
      { keys: ["Enter"], label: "Finish a path or polyline" },
      { keys: ["Esc"], label: "Cancel drawing" },
      { keys: ["Delete"], label: "Remove selected drawing" },
      { keys: ["← → ↑ ↓"], label: "Move selected drawing by a candle or a pixel" },
      { keys: ["Shift", "← → ↑ ↓"], label: "Move selected drawing in bigger steps" },
      { keys: ["Shift"], label: "Hold while drawing a line to keep it level" },
      { keys: ["Double-click"], label: "Drawing settings" },
      { keys: ["Ctrl", "Z"], label: "Undo" },
      { keys: ["Ctrl", "Y"], label: "Redo" },
    ],
  },
  {
    title: "Help",
    items: [{ keys: ["?"], label: "Show keyboard shortcuts" }],
  },
];
