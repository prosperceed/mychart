import type { Chart } from "klinecharts";
import type { TradeMarkers } from "../types/engine";

const GROUP = "trade-markers";

export function renderTradeMarkers(chart: Chart, markers: TradeMarkers) {
  chart.removeOverlay({ groupId: GROUP });
  for (const link of markers.links) {
    chart.createOverlay({
      name: "mcTradeLink",
      groupId: GROUP,
      lock: true,
      zLevel: -1,
      extendData: { outcome: link.outcome },
      points: [
        { timestamp: link.from.time, value: link.from.price },
        { timestamp: link.to.time, value: link.to.price },
      ],
    });
  }
  for (const fill of markers.fills) {
    chart.createOverlay({
      name: "mcTradeFill",
      groupId: GROUP,
      lock: true,
      extendData: { action: fill.action, label: fill.label },
      points: [{ timestamp: fill.time, value: fill.price }],
    });
  }
}
