import type { EngineTheme } from "../types/engine";

export const CHART_COLORS = {
  up: "#26a69a",
  down: "#ef5350",
  accent: "#63b56c",
};

export interface ThemePalette {
  background: string;
  grid: string;
  text: string;
  axis: string;
  crosshair: string;
  label: string;
}

export const PALETTE: Record<EngineTheme, ThemePalette> = {
  dark: {
    background: "#0b0e0c",
    grid: "rgba(238, 242, 239, 0.05)",
    text: "#a6ada8",
    axis: "rgba(238, 242, 239, 0.1)",
    crosshair: "rgba(238, 242, 239, 0.35)",
    label: "#2a332d",
  },
  light: {
    background: "#f5f5f1",
    grid: "rgba(17, 19, 18, 0.05)",
    text: "#4c524e",
    axis: "rgba(17, 19, 18, 0.12)",
    crosshair: "rgba(17, 19, 18, 0.35)",
    label: "#3b413d",
  },
};

export function readableOn(hex: string): string {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(value.slice(i, i + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.6 ? "#111312" : "#ffffff";
}

export function alpha(hex: string, opacity: number): string {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(value.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}
