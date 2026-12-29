import {
  ArrowLongRightIcon,
  ArrowRightIcon,
  ArrowsPointingOutIcon,
  ArrowsRightLeftIcon,
  ArrowsUpDownIcon,
  ArrowTrendingUpIcon,
  ArrowUpRightIcon,
  Bars2Icon,
  Bars3BottomLeftIcon,
  Bars3BottomRightIcon,
  ChatBubbleBottomCenterTextIcon,
  ChevronDoubleDownIcon,
  ChevronDoubleUpIcon,
  MinusIcon,
  PaintBrushIcon,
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
  brush: { label: "Brush", icon: PaintBrushIcon, hint: "Press and drag" },
  fib_retracement: { label: "Fib retracement", icon: Bars3BottomLeftIcon, hint: "2 clicks" },
  fib_extension: { label: "Trend-based fib extension", icon: Bars3BottomRightIcon, hint: "3 clicks" },
  price_range: { label: "Price range", icon: ArrowsUpDownIcon, hint: "2 clicks" },
  date_price_range: { label: "Date and price range", icon: ArrowsPointingOutIcon, hint: "2 clicks" },
  long_position: { label: "Long position", icon: ChevronDoubleUpIcon, hint: "1 click, then drag" },
  short_position: { label: "Short position", icon: ChevronDoubleDownIcon, hint: "1 click, then drag" },
  text: { label: "Text", icon: ChatBubbleBottomCenterTextIcon, hint: "1 click" },
};

export const TOOL_GROUPS: Array<{ id: string; label: string; tools: DrawingTool[] }> = [
  {
    id: "lines",
    label: "Lines",
    tools: ["trend_line", "ray", "extended_line", "horizontal_line", "horizontal_ray", "vertical_line", "arrow", "parallel_channel"],
  },
  { id: "fib", label: "Fibonacci", tools: ["fib_retracement", "fib_extension"] },
  { id: "shapes", label: "Shapes", tools: ["rectangle", "brush"] },
  { id: "text", label: "Annotation", tools: ["text"] },
  {
    id: "measure",
    label: "Positions and measuring",
    tools: ["long_position", "short_position", "price_range", "date_price_range"],
  },
];
