import type { Chart } from "klinecharts";
import type { AlertLine } from "../types/engine";
import type { EngineEvents } from "./engine-events";

const GROUP = "alerts";

export class AlertController {
  private color = "#e0a84f";
  private lines: AlertLine[] = [];

  constructor(
    private readonly chart: Chart,
    private readonly events: EngineEvents,
  ) {}

  setColor(color: string) {
    this.color = color;
    this.render();
  }

  set(lines: AlertLine[]) {
    this.lines = lines;
    this.render();
  }

  render() {
    this.chart.removeOverlay({ groupId: GROUP });
    const lastTime = this.chart.getDataList().at(-1)?.timestamp;
    if (lastTime === undefined) return;
    for (const line of this.lines) {
      this.chart.createOverlay({
        id: `alert_${line.id}`,
        name: "mcAlertLine",
        groupId: GROUP,
        zLevel: 10,
        extendData: { color: this.color, label: line.label },
        points: [{ timestamp: lastTime, value: line.price }],
        onPressedMoveEnd: ({ overlay }) => {
          const price = overlay.points[0]?.value;
          if (price !== undefined) this.events.emit("alertMove", { id: line.id, price });
        },
      });
    }
  }
}
