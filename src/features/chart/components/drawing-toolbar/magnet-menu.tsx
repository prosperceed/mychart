"use client";

import { ViewfinderCircleIcon } from "@heroicons/react/24/outline";
import {
  Menu,
  MenuContent,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { useDrawingStore } from "../../store/drawing-store";
import type { MagnetMode } from "../../types/engine";

const OPTIONS: Array<{ value: MagnetMode; label: string; detail: string }> = [
  { value: "off", label: "Off", detail: "Points go exactly where you click" },
  { value: "weak", label: "Weak magnet", detail: "Snaps to OHLC when close" },
  { value: "strong", label: "Strong magnet", detail: "Always snaps to the nearest OHLC" },
];

export function MagnetMenu() {
  const magnet = useDrawingStore((state) => state.magnet);
  const setMagnet = useDrawingStore((state) => state.setMagnet);

  return (
    <Menu>
      <MenuTrigger
        aria-label="Magnet mode"
        className={cn(
          "inline-flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-subtle hover:text-fg",
          magnet !== "off" && "bg-accent-tint text-accent hover:bg-accent-tint hover:text-accent",
        )}
      >
        <ViewfinderCircleIcon className="h-[18px] w-[18px]" aria-hidden="true" />
      </MenuTrigger>
      <MenuContent side="right" sideOffset={10} className="w-64">
        <MenuLabel>Magnet</MenuLabel>
        <MenuRadioGroup value={magnet} onValueChange={(value) => setMagnet(value as MagnetMode)}>
          {OPTIONS.map((option) => (
            <MenuRadioItem key={option.value} value={option.value} className="flex-col items-start gap-0">
              <span className="text-[0.8125rem]">{option.label}</span>
              <span className="text-[0.6875rem] text-fg-subtle">{option.detail}</span>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
