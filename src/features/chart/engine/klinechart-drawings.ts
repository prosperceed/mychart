import type { Chart, DeepPartial, Overlay, OverlayEvent, OverlayMode, OverlayStyle } from "klinecharts";
import type { Drawing, DrawingStyle, DrawingTool, MagnetMode } from "../types/engine";
import type { EngineEvents } from "./engine-events";
import { OVERLAY_NAMES, toolFromOverlay } from "./klinechart-overlays";
import { defaultPositionPoints } from "./overlays/position-overlays";

const GROUP = "drawings";
const MAGNET: Record<MagnetMode, OverlayMode> = {
  off: "normal",
  weak: "weak_magnet",
  strong: "strong_magnet",
};

function overlayStyles(style: DrawingStyle): DeepPartial<OverlayStyle> {
  return {
    line: {
      color: style.color,
      size: style.lineWidth,
      style: style.dashed ? "dashed" : "solid",
      dashedValue: [6, 4],
    },
  };
}

function readStyle(overlay: Overlay<unknown>): DrawingStyle {
  return overlay.extendData as DrawingStyle;
}

export class DrawingController {
  private mode: OverlayMode = "normal";
  private pendingId: string | null = null;
  private silent = false;
  private locked = false;

  constructor(
    private readonly chart: Chart,
    private readonly events: EngineEvents,
  ) {}

  start(tool: DrawingTool, style: DrawingStyle) {
    this.cancel();
    this.pendingId = this.create(tool, style, crypto.randomUUID(), [], false);
  }

  cancel() {
    const id = this.pendingId;
    this.pendingId = null;
    if (id) this.quietly(() => this.chart.removeOverlay({ id }));
  }

  setMagnet(mode: MagnetMode) {
    this.mode = MAGNET[mode];
    this.chart.overrideOverlay({ groupId: GROUP, mode: this.mode });
  }

  all(): Drawing[] {
    return this.chart
      .getOverlays({ groupId: GROUP })
      .filter((overlay) => overlay.id !== this.pendingId)
      .flatMap((overlay) => {
        const tool = toolFromOverlay(overlay.name);
        if (!tool) return [];
        return [
          {
            id: overlay.id,
            tool,
            style: readStyle(overlay),
            points: overlay.points.map((point) => ({ time: point.timestamp ?? 0, price: point.value ?? 0 })),
          },
        ];
      });
  }

  replace(drawings: Drawing[]) {
    this.cancel();
    this.quietly(() => {
      this.chart.removeOverlay({ groupId: GROUP });
      for (const drawing of drawings) {
        this.create(drawing.tool, drawing.style, drawing.id, drawing.points, this.locked);
      }
    });
  }

  update(id: string, style: DrawingStyle) {
    this.chart.overrideOverlay({ id, extendData: style, styles: overlayStyles(style) });
    this.changed();
  }

  remove(id: string) {
    this.chart.removeOverlay({ id });
  }

  setVisible(visible: boolean) {
    this.chart.overrideOverlay({ groupId: GROUP, visible });
  }

  setLocked(locked: boolean) {
    this.locked = locked;
    this.chart.overrideOverlay({ groupId: GROUP, lock: locked });
  }

  private create(
    tool: DrawingTool,
    style: DrawingStyle,
    id: string,
    points: Drawing["points"],
    lock: boolean,
  ): string {
    this.chart.createOverlay({
      id,
      name: OVERLAY_NAMES[tool],
      groupId: GROUP,
      lock,
      mode: this.mode,
      extendData: style,
      styles: overlayStyles(style),
      points: points.map((point) => ({ timestamp: point.time, value: point.price })),
      onDrawEnd: (event) => this.finish(event),
      onPressedMoveEnd: () => this.changed(),
      onRemoved: () => this.changed(),
      onSelected: ({ overlay }) => this.events.emit("drawingSelect", this.find(overlay.id)),
      onDeselected: () => this.events.emit("drawingSelect", null),
    });
    return id;
  }

  private finish({ overlay, chart }: OverlayEvent<unknown>) {
    this.pendingId = null;
    if (overlay.name === "mcLongPosition" || overlay.name === "mcShortPosition") {
      const points = defaultPositionPoints(chart, overlay);
      if (points) chart.overrideOverlay({ id: overlay.id, points });
    }
    const tool = toolFromOverlay(overlay.name);
    this.changed();
    if (tool) this.events.emit("drawingComplete", tool);
    this.events.emit("drawingSelect", this.find(overlay.id));
  }

  private find(id: string): Drawing | null {
    return this.all().find((drawing) => drawing.id === id) ?? null;
  }

  private quietly(run: () => void) {
    this.silent = true;
    try {
      run();
    } finally {
      this.silent = false;
    }
  }

  private changed() {
    if (!this.silent) this.events.emit("drawingsChange", this.all());
  }
}
