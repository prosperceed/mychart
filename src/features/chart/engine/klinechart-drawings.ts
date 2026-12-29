import type { Chart, Overlay, OverlayEvent, OverlayMode } from "klinecharts";
import type { Drawing, DrawingPoint, DrawingStyle, DrawingTool, MagnetMode } from "../types/engine";
import type { EngineEvents } from "./engine-events";
import { OVERLAY_NAMES } from "./klinechart-overlays";
import { defaultPositionPoints } from "./overlays/position-overlays";
import { overlayStyles, readExtend, readStyle } from "./overlays/style";

const GROUP = "drawings";
const MAGNET: Record<MagnetMode, OverlayMode> = {
  off: "normal",
  weak: "weak_magnet",
  strong: "strong_magnet",
};

const toPoints = (points: DrawingPoint[]) =>
  points.map((point) => ({ timestamp: point.time, value: point.price }));

function toDrawing(overlay: Overlay<unknown>): Drawing | null {
  const { tool } = readExtend(overlay);
  if (!tool) return null;
  return {
    id: overlay.id,
    tool,
    style: readStyle(overlay),
    points: overlay.points.map((point) => ({ time: point.timestamp ?? 0, price: point.value ?? 0 })),
  };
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
      .flatMap((overlay) => toDrawing(overlay) ?? []);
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
    const tool = this.find(id)?.tool;
    if (!tool) return;
    this.chart.overrideOverlay({ id, extendData: { tool, style }, styles: overlayStyles(style) });
    this.changed();
  }

  movePoints(id: string, points: DrawingPoint[]) {
    this.chart.overrideOverlay({ id, points: toPoints(points) });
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
      extendData: { tool, style },
      styles: overlayStyles(style),
      points: toPoints(points),
      onDrawEnd: (event) => this.finish(event),
      onPressedMoveEnd: () => this.changed(),
      onRemoved: () => this.changed(),
      onSelected: ({ overlay }) => this.events.emit("drawingSelect", this.find(overlay.id)),
      onDeselected: () => this.events.emit("drawingSelect", null),
      onDoubleClick: ({ overlay }) => {
        const drawing = this.find(overlay.id);
        if (drawing) this.events.emit("drawingSettings", drawing);
      },
    });
    return id;
  }

  private finish({ overlay, chart }: OverlayEvent<unknown>) {
    this.pendingId = null;
    if (overlay.name === "mcLongPosition" || overlay.name === "mcShortPosition") {
      const points = defaultPositionPoints(chart, overlay);
      if (points) chart.overrideOverlay({ id: overlay.id, points });
    }
    const { tool } = readExtend(overlay);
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
