import type { Chart, OverlayEvent, OverlayMode } from "klinecharts";
import { MULTI_POINT_MIN } from "../data/tool-styles";
import type { Drawing, DrawingPoint, DrawingStyle, DrawingTool, MagnetMode } from "../types/engine";
import type { EngineEvents } from "./engine-events";
import { OVERLAY_NAMES } from "./klinechart-overlays";
import { defaultPositionPoints } from "./overlays/position-overlays";
import { nudgePoints, type NudgeStep } from "./overlays/nudge";
import { straighten } from "./overlays/straighten";
import { fixedPoints, toDrawing, toPoints } from "./drawing-records";
import { emphasisHandlers } from "./overlay-emphasis";
import { overlayStyles, readExtend } from "./overlays/style";

const GROUP = "drawings";
const MAGNET: Record<MagnetMode, OverlayMode> = {
  off: "normal",
  weak: "weak_magnet",
  strong: "strong_magnet",
};

export class DrawingController {
  private mode: OverlayMode = "normal";
  private pendingId: string | null = null;
  private pending: { tool: DrawingTool; style: DrawingStyle } | null = null;
  private silent = false;
  private locked = false;

  constructor(
    private readonly chart: Chart,
    private readonly events: EngineEvents,
  ) {}

  start(tool: DrawingTool, style: DrawingStyle) {
    this.cancel();
    this.pendingId = this.create(tool, style, crypto.randomUUID(), [], false);
    this.pending = { tool, style };
  }

  finishPending(): boolean {
    const overlay = this.pendingId ? this.chart.getOverlays({ id: this.pendingId })[0] : undefined;
    const pending = this.pending;
    const min = pending ? MULTI_POINT_MIN[pending.tool] : undefined;
    if (!overlay || !pending || min === undefined) return false;
    const points = fixedPoints(overlay);
    this.cancel();
    if (points.length < min) return true;
    const id = this.create(pending.tool, pending.style, crypto.randomUUID(), points, this.locked);
    this.chart.resize();
    this.changed();
    this.events.emit("drawingComplete", pending.tool);
    this.events.emit("drawingSelect", this.find(id));
    return true;
  }

  cancel() {
    const id = this.pendingId;
    this.pendingId = null;
    this.pending = null;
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
    const current = this.chart.getOverlays({ id })[0];
    const extend = current ? readExtend(current) : {};
    this.chart.overrideOverlay({ id, extendData: { ...extend, tool, style }, styles: overlayStyles(style) });
    this.changed();
  }

  nudge(id: string, step: NudgeStep) {
    const drawing = this.find(id);
    const overlay = this.chart.getOverlays({ id })[0];
    if (!drawing || !overlay || overlay.lock) return;
    const filter = { paneId: overlay.paneId };
    const bar = this.chart.getBarSpace().bar;
    const pixels = this.chart.convertToPixel(toPoints(drawing.points), filter) as Array<{ x: number; y: number }>;
    const moved = this.chart.convertFromPixel(pixels.map(({ x, y }) => ({ x: x + step.bars * bar, y: y + step.pixels })), filter) as Array<{ timestamp?: number; value?: number }>;
    this.movePoints(id, nudgePoints(drawing.points, moved, step));
    this.events.emit("drawingSelect", this.find(id));
  }

  straighten(id: string) {
    const drawing = this.find(id);
    const overlay = this.chart.getOverlays({ id })[0];
    if (!drawing || !overlay) return;
    const pixels = this.chart.convertToPixel(toPoints(drawing.points), { paneId: overlay.paneId }) as Array<{ x: number; y: number }>;
    this.movePoints(id, straighten(drawing.points, pixels));
    this.events.emit("drawingSelect", this.find(id));
  }

  movePoints(id: string, points: DrawingPoint[]) {
    this.chart.overrideOverlay({ id, points: toPoints(points) });
    this.changed();
  }

  remove(id: string) { this.chart.removeOverlay({ id }); }

  setVisible(visible: boolean) { this.chart.overrideOverlay({ groupId: GROUP, visible }); }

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
      ...emphasisHandlers(this.chart, (id) => this.events.emit("drawingSelect", id ? this.find(id) : null)),
      onDoubleClick: ({ overlay }) => {
        const drawing = this.find(overlay.id);
        if (drawing) this.events.emit("drawingSettings", drawing);
      },
    });
    return id;
  }

  private finish({ overlay, chart }: OverlayEvent<unknown>) {
    this.pendingId = null;
    this.pending = null;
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
