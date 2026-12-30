import {
  ArrowDownCircleIcon,
  ArrowLongRightIcon,
  ArrowRightIcon,
  ArrowsPointingOutIcon,
  ArrowsRightLeftIcon,
  ArrowsUpDownIcon,
  ArrowTrendingUpIcon,
  ArrowTurnRightUpIcon,
  ArrowUpCircleIcon,
  ArrowUpRightIcon,
  ArrowUturnRightIcon,
  ArrowUturnUpIcon,
  Bars2Icon,
  Bars3BottomLeftIcon,
  Bars3BottomRightIcon,
  ChatBubbleBottomCenterTextIcon,
  ChevronDoubleDownIcon,
  ChevronDoubleUpIcon,
  MinusIcon,
  PaintBrushIcon,
  PencilIcon,
  PlayIcon,
  ShareIcon,
  StopCircleIcon,
  StopIcon,
} from "@heroicons/react/24/outline";
import type { ComponentType, SVGProps } from "react";
import type { DrawingTool } from "../types/engine";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export interface ToolMeta {
  label: string;
  icon: Icon;
  iconClass?: string;
  hint: string;
}

const MULTI = "Click points, then Enter or double-click";

export const TOOL_META: Record<DrawingTool, ToolMeta> = {
  trend_line: { label: "Trend line", icon: ArrowTrendingUpIcon, hint: "2 clicks" },
  ray: { label: "Ray", icon: ArrowUpRightIcon, hint: "2 clicks" },
  extended_line: { label: "Extended line", icon: ArrowsRightLeftIcon, iconClass: "-rotate-[30deg]", hint: "2 clicks" },
  horizontal_line: { label: "Horizontal line", icon: MinusIcon, hint: "1 click" },
  horizontal_ray: { label: "Horizontal ray", icon: ArrowLongRightIcon, hint: "1 click" },
  vertical_line: { label: "Vertical line", icon: MinusIcon, iconClass: "rotate-90", hint: "1 click" },
  arrow: { label: "Arrow", icon: ArrowRightIcon, iconClass: "-rotate-[30deg]", hint: "2 clicks" },
  parallel_channel: { label: "Parallel channel", icon: Bars2Icon, iconClass: "-rotate-[20deg]", hint: "3 clicks" },
  rectangle: { label: "Rectangle", icon: StopIcon, hint: "2 clicks" },
  rotated_rectangle: { label: "Rotated rectangle", icon: StopIcon, iconClass: "rotate-[20deg]", hint: "3 clicks" },
  circle: { label: "Circle", icon: StopCircleIcon, hint: "Centre, then edge" },
  ellipse: { label: "Ellipse", icon: StopCircleIcon, iconClass: "scale-x-[1.25] scale-y-[0.85]", hint: "2 corners" },
  triangle: { label: "Triangle", icon: PlayIcon, iconClass: "-rotate-90", hint: "3 clicks" },
  path: { label: "Path", icon: ArrowTurnRightUpIcon, hint: MULTI },
  polyline: { label: "Polyline", icon: ShareIcon, hint: MULTI },
  arc: { label: "Arc", icon: ArrowUturnUpIcon, hint: "Start, end, then bend" },
  curve: { label: "Curve", icon: ArrowUturnRightIcon, iconClass: "-rotate-90", hint: "Start, end, then bend" },
  brush: { label: "Brush", icon: PaintBrushIcon, hint: "Press and drag" },
  highlighter: { label: "Highlighter", icon: PencilIcon, hint: "Press and drag" },
  arrow_mark_up: { label: "Arrow mark up", icon: ArrowUpCircleIcon, hint: "1 click" },
  arrow_mark_down: { label: "Arrow mark down", icon: ArrowDownCircleIcon, hint: "1 click" },
  fib_retracement: { label: "Fib retracement", icon: Bars3BottomLeftIcon, hint: "2 clicks" },
  fib_extension: { label: "Trend-based fib extension", icon: Bars3BottomRightIcon, hint: "3 clicks" },
  price_range: { label: "Price range", icon: ArrowsUpDownIcon, hint: "2 clicks" },
  date_price_range: { label: "Date and price range", icon: ArrowsPointingOutIcon, hint: "2 clicks" },
  long_position: { label: "Long position", icon: ChevronDoubleUpIcon, hint: "1 click, then drag" },
  short_position: { label: "Short position", icon: ChevronDoubleDownIcon, hint: "1 click, then drag" },
  text: { label: "Text", icon: ChatBubbleBottomCenterTextIcon, hint: "1 click" },
};

export interface ToolGroupDefinition {
  id: string;
  label: string;
  sections: Array<{ label?: string; tools: DrawingTool[] }>;
}

export const TOOL_GROUPS: ToolGroupDefinition[] = [
  {
    id: "lines",
    label: "Lines",
    sections: [
      { tools: ["trend_line", "ray", "extended_line", "horizontal_line", "horizontal_ray", "vertical_line", "parallel_channel"] },
    ],
  },
  { id: "fib", label: "Fibonacci", sections: [{ tools: ["fib_retracement", "fib_extension"] }] },
  {
    id: "shapes",
    label: "Brushes and shapes",
    sections: [
      { label: "Brushes", tools: ["brush", "highlighter"] },
      { label: "Arrows", tools: ["arrow", "arrow_mark_up", "arrow_mark_down"] },
      {
        label: "Shapes",
        tools: ["rectangle", "rotated_rectangle", "path", "circle", "ellipse", "polyline", "triangle", "arc", "curve"],
      },
    ],
  },
  { id: "text", label: "Annotation", sections: [{ tools: ["text"] }] },
  {
    id: "measure",
    label: "Positions and measuring",
    sections: [{ tools: ["long_position", "short_position", "price_range", "date_price_range"] }],
  },
];
