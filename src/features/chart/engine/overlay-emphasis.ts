import type { Chart, Overlay, OverlayEventCallback } from "klinecharts";
import { readExtend } from "./overlays/style";

const HOVER_LABELLED = new Set(["mcLongPosition", "mcShortPosition"]);

type Flags = { hovered?: boolean; selected?: boolean };

export function emphasisHandlers(chart: Chart, onSelect: (id: string | null) => void) {
  const mark = (overlay: Overlay<unknown>, flags: Flags) => {
    if (!HOVER_LABELLED.has(overlay.name)) return;
    chart.overrideOverlay({ id: overlay.id, extendData: { ...readExtend(overlay), ...flags } });
  };
  const handler = (flags: Flags, select?: "self" | "none"): OverlayEventCallback<unknown> => ({ overlay }) => {
    mark(overlay, flags);
    if (select) onSelect(select === "self" ? overlay.id : null);
  };
  return {
    onSelected: handler({ selected: true }, "self"),
    onDeselected: handler({ selected: false, hovered: false }, "none"),
    onMouseEnter: handler({ hovered: true }),
    onMouseLeave: handler({ hovered: false }),
  };
}
