import { registerFigure, utils, type Coordinate } from "klinecharts";
import { HIT_LINE, hitTolerance, nearPolyline } from "./hit-area";

interface GradientAttrs {
  coordinates: Coordinate[];
}

interface GradientStyles {
  from: string;
  to: string;
}

interface RotatedTextAttrs {
  x: number;
  y: number;
  text: string;
  angle: number;
  align: CanvasTextAlign;
  baseline: CanvasTextBaseline;
}

interface RotatedTextStyles {
  color: string;
  size: number;
  font: string;
}

let registered = false;

export function registerChartFigures() {
  if (registered) return;
  registered = true;

  registerFigure<{ coordinates: Coordinate[] }, Record<string, never>>({
    name: HIT_LINE,
    checkEventOn: (coordinate, { coordinates }) => nearPolyline(coordinate, coordinates, hitTolerance()),
    draw: () => undefined,
  });

  registerFigure<GradientAttrs, GradientStyles>({
    name: "mcGradientPolygon",
    checkEventOn: (coordinate, attrs) => utils.checkCoordinateOnPolygon(coordinate, attrs),
    draw: (ctx, { coordinates }, { from, to }) => {
      if (coordinates.length < 3) return;
      const ys = coordinates.map((point) => point.y);
      const gradient = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
      gradient.addColorStop(0, from);
      gradient.addColorStop(1, to);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(coordinates[0].x, coordinates[0].y);
      coordinates.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
      ctx.closePath();
      ctx.fill();
    },
  });

  registerFigure<RotatedTextAttrs, RotatedTextStyles>({
    name: "mcRotatedText",
    checkEventOn: () => false,
    draw: (ctx, { x, y, text, angle, align, baseline }, { color, size, font }) => {
      const upright = angle > Math.PI / 2 || angle < -Math.PI / 2 ? angle + Math.PI : angle;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(upright);
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.textBaseline = baseline;
      text.split("\n").forEach((line, index, lines) => {
        const lineOffset = (index - (baseline === "bottom" ? lines.length - 1 : 0)) * size * 1.25;
        ctx.fillText(line, 0, lineOffset);
      });
      ctx.restore();
    },
  });
}
