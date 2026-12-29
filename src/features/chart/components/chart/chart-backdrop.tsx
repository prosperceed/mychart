"use client";

import { useAppearanceStore } from "../../store/appearance-store";
import { useChartStore } from "../../store/chart-store";

export function ChartBackdrop() {
  const canvas = useAppearanceStore((state) => state.appearance.canvas);
  const symbol = useChartStore((state) => state.instrument.symbol);
  const timeframe = useChartStore((state) => state.timeframe);
  const background =
    canvas.background === "solid"
      ? canvas.backgroundColor
      : canvas.background === "gradient"
        ? `linear-gradient(to bottom, ${canvas.backgroundColor}, ${canvas.backgroundColor2})`
        : undefined;

  return (
    <div aria-hidden="true" className="absolute inset-0 bg-bg" style={background ? { background } : undefined}>
      {canvas.watermark ? (
        <div className="flex h-full flex-col items-center justify-center text-fg opacity-[0.06] select-none">
          <span className="font-mono text-[clamp(2.5rem,8vw,6.5rem)] font-bold tracking-tight">{symbol}</span>
          <span className="font-mono text-[clamp(1rem,2.5vw,2rem)]">{timeframe}</span>
        </div>
      ) : null}
    </div>
  );
}
