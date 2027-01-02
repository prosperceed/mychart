import { utils, type Coordinate, type DeepPartial, type Overlay, type OverlayFigure, type OverlayStyle } from "klinecharts";
import { isTouchScreen } from "./hit-area";
import { DEFAULT_DRAWING_STYLE, type DrawingStyle, type DrawingTool } from "../../types/engine";
import { alpha } from "../klinechart-theme";
import { boxTextAnchor, lineTextAnchor, splitAroundText, type Pt } from "./geometry";

let cachedFont: string | null = null;

export function fontFamily(): string {
  cachedFont ??= getComputedStyle(document.documentElement).getPropertyValue("--font-plus-jakarta-sans").trim() || "sans-serif";
  return cachedFont;
}

export interface DrawingExtend {
  tool: DrawingTool;
  style: DrawingStyle;
  hovered?: boolean;
  selected?: boolean;
}

export function isEmphasised(overlay: Overlay<unknown>): boolean {
  const { hovered, selected } = readExtend(overlay);
  return hovered === true || selected === true;
}

export function readExtend(overlay: Overlay<unknown>): Partial<DrawingExtend> {
  const data = overlay.extendData;
  return typeof data === "object" && data !== null ? (data as Partial<DrawingExtend>) : {};
}

export function readStyle(overlay: Overlay<unknown>): DrawingStyle {
  return { ...DEFAULT_DRAWING_STYLE, ...readExtend(overlay).style };
}

export function cssFont(style: DrawingStyle): string {
  return `${style.italic ? "italic " : ""}${style.bold ? 700 : 500} ${style.fontSize}px ${fontFamily()}`;
}

export function lineDash(style: DrawingStyle): { style: "solid" | "dashed"; dashedValue: number[] } {
  if (style.lineStyle === "dotted") return { style: "dashed", dashedValue: [1.5, 3] };
  return { style: style.lineStyle, dashedValue: [6, 4] };
}

export function overlayStyles(style: DrawingStyle): DeepPartial<OverlayStyle> {
  const touch = isTouchScreen();
  return {
    line: { color: style.color, size: style.lineWidth, ...lineDash(style) },
    point: {
      color: "#ffffff",
      borderColor: style.color,
      borderSize: 2,
      activeColor: "#ffffff",
      activeBorderColor: style.color,
      activeBorderSize: 2,
      radius: touch ? 7 : 4,
      activeRadius: touch ? 9 : 6,
    },
  };
}

export function fillFigure(coordinates: Coordinate[], style: DrawingStyle): OverlayFigure | null {
  if (!style.fill || style.fillOpacity === 0) return null;
  if (style.gradient) {
    return {
      type: "mcGradientPolygon",
      attrs: { coordinates },
      styles: { from: alpha(style.fillColor, style.fillOpacity), to: alpha(style.gradientColor, style.fillOpacity) },
    };
  }
  return {
    type: "polygon",
    attrs: { coordinates },
    styles: { style: "fill", color: alpha(style.fillColor, style.fillOpacity) },
  };
}

function textFigure(anchor: ReturnType<typeof lineTextAnchor>, style: DrawingStyle): OverlayFigure {
  return {
    type: "mcRotatedText",
    ignoreEvent: true,
    attrs: { ...anchor, text: style.text },
    styles: { color: style.textColor, size: style.fontSize, font: cssFont(style) },
  };
}

export function lineText(a: Pt, b: Pt, style: DrawingStyle): OverlayFigure[] {
  if (!style.text) return [];
  return [textFigure(lineTextAnchor(a, b, style.textAlign, style.textVerticalAlign), style)];
}

export function lineWithText(lineStart: Pt, lineEnd: Pt, a: Pt, b: Pt, style: DrawingStyle): OverlayFigure[] {
  if (!style.text) return [{ type: "line", attrs: { coordinates: [lineStart, lineEnd] } }];
  const anchor = lineTextAnchor(a, b, style.textAlign, style.textVerticalAlign);
  const segments =
    style.textVerticalAlign === "middle"
      ? splitAroundText(lineStart, lineEnd, anchor, textWidth(style))
      : [[lineStart, lineEnd]];
  return [
    ...segments.map((coordinates): OverlayFigure => ({ type: "line", attrs: { coordinates } })),
    textFigure(anchor, style),
  ];
}

function textWidth(style: DrawingStyle): number {
  const weight = `${style.italic ? "italic " : ""}${style.bold ? 700 : 500}`;
  return Math.max(
    ...style.text.split("\n").map((line) => utils.calcTextWidth(line, style.fontSize, weight, fontFamily())),
  );
}

export function boxText(a: Pt, b: Pt, style: DrawingStyle): OverlayFigure[] {
  if (!style.text) return [];
  return [textFigure(boxTextAnchor(a, b, style.textAlign, style.textVerticalAlign), style)];
}

export function arrowHead(from: Pt, tip: Pt, style: DrawingStyle): OverlayFigure {
  const size = 9 + style.lineWidth * 2;
  const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
  const wing = (offset: number) => ({
    x: tip.x - size * Math.cos(angle + offset),
    y: tip.y - size * Math.sin(angle + offset),
  });
  return {
    type: "polygon",
    ignoreEvent: true,
    attrs: { coordinates: [tip, wing(-Math.PI / 7), wing(Math.PI / 7)] },
    styles: { style: "fill", color: style.color },
  };
}

export function lineEnds(points: Pt[], style: DrawingStyle): OverlayFigure[] {
  if (points.length < 2) return [];
  const figures: OverlayFigure[] = [];
  if (style.arrowStart) figures.push(arrowHead(points[1], points[0], style));
  if (style.arrowEnd) figures.push(arrowHead(points[points.length - 2], points[points.length - 1], style));
  return figures;
}

export function closedShape(corners: Coordinate[], style: DrawingStyle): OverlayFigure[] {
  return compact([
    fillFigure(corners, style),
    { type: "line", attrs: { coordinates: [...corners, corners[0]] } },
  ]);
}

export function compact(figures: Array<OverlayFigure | null>): OverlayFigure[] {
  return figures.filter((figure): figure is OverlayFigure => figure !== null);
}
