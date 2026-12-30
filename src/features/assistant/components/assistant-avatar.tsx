"use client";

import { ThinkingOrb, type OrbState } from "thinking-orbs";
import { CHART_COLORS } from "@/features/chart/engine/klinechart-theme";
import { useTheme } from "@/lib/theme-provider";

interface AssistantAvatarProps {
  active: boolean;
  size?: 20 | 32 | 64;
  state?: OrbState;
}

export function AssistantAvatar({ active, size = 20, state = "breathing" }: AssistantAvatarProps) {
  const { theme } = useTheme();
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full ring-1 ring-border" style={{ width: size + 8, height: size + 8 }}>
      <ThinkingOrb state={state} size={size} theme={theme} color={CHART_COLORS.accent} paused={!active} aria-hidden="true" />
    </span>
  );
}
