"use client";

import { useCallback } from "react";
import { useChartServices } from "../components/providers/chart-services";
import { useDrawingStore } from "../store/drawing-store";
import type { Drawing, DrawingStyle } from "../types/engine";

const CARRIED = new Set<string>([
  "color",
  "lineWidth",
  "lineStyle",
  "fillColor",
  "fillOpacity",
  "gradientColor",
  "targetColor",
  "stopColor",
  "textColor",
  "fontSize",
  "bold",
  "italic",
]);

export function useDrawingEditor(drawing: Drawing | null) {
  const { engine } = useChartServices();
  const setDefaultStyle = useDrawingStore((state) => state.setStyle);
  const markEdit = useDrawingStore((state) => state.markEdit);

  return useCallback(
    (patch: Partial<DrawingStyle>) => {
      if (!engine || !drawing) return;
      markEdit();
      engine.updateDrawing(drawing.id, { ...drawing.style, ...patch });
      const carry = Object.fromEntries(Object.entries(patch).filter(([key]) => CARRIED.has(key)));
      if (Object.keys(carry).length > 0) setDefaultStyle(carry);
    },
    [engine, drawing, setDefaultStyle, markEdit],
  );
}
