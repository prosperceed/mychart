"use client";

import { useTheme } from "@/lib/theme-provider";
import { useAppearanceStore } from "../../../store/appearance-store";
import type { ChartAppearance } from "../../../types/appearance";
import { ColorField } from "../../settings/color-field";
import { Segmented, SettingRow, SettingSection, ToggleRow } from "../../settings/setting-row";

type Canvas = ChartAppearance["canvas"];
type NullableColor = "gridColor" | "crosshairColor" | "textColor";

const THEME_COLORS: Record<"light" | "dark", Record<NullableColor, string>> = {
  dark: { gridColor: "#1c221e", crosshairColor: "#6b726d", textColor: "#a6ada8" },
  light: { gridColor: "#e6e6e1", crosshairColor: "#8a8f8b", textColor: "#4c524e" },
};

const BACKGROUND_SEEDS: Record<"light" | "dark", Pick<Canvas, "backgroundColor" | "backgroundColor2">> = {
  dark: { backgroundColor: "#0b0e0c", backgroundColor2: "#16211a" },
  light: { backgroundColor: "#ffffff", backgroundColor2: "#e8f1e9" },
};

export function CanvasTab() {
  const canvas = useAppearanceStore((state) => state.appearance.canvas);
  const update = useAppearanceStore((state) => state.update);
  const { theme } = useTheme();
  const set = (patch: Partial<Canvas>) => update("canvas", patch);

  const themed = (key: NullableColor, label: string) => (
    <>
      {canvas[key] ? (
        <button type="button" onClick={() => set({ [key]: null })} className="text-[0.6875rem] text-fg-subtle hover:text-fg">
          Use theme
        </button>
      ) : null}
      <ColorField label={label} value={canvas[key] ?? THEME_COLORS[theme][key]} onChange={(color) => set({ [key]: color })} />
    </>
  );

  return (
    <div className="space-y-6">
      <SettingSection title="Background">
        <SettingRow label="Fill">
          <Segmented
            label="Background fill"
            value={canvas.background}
            onChange={(background) =>
              set(canvas.background === "theme" ? { background, ...BACKGROUND_SEEDS[theme] } : { background })
            }
            options={[
              { value: "theme", label: "Theme" },
              { value: "solid", label: "Solid" },
              { value: "gradient", label: "Gradient" },
            ]}
          />
        </SettingRow>
        {canvas.background !== "theme" ? (
          <SettingRow label={canvas.background === "gradient" ? "Top and bottom colours" : "Colour"}>
            <ColorField label="Background colour" value={canvas.backgroundColor} onChange={(backgroundColor) => set({ backgroundColor })} />
            {canvas.background === "gradient" ? (
              <ColorField label="Second background colour" value={canvas.backgroundColor2} onChange={(backgroundColor2) => set({ backgroundColor2 })} />
            ) : null}
          </SettingRow>
        ) : null}
        <ToggleRow
          label="Symbol watermark"
          hint="Shows the symbol faintly behind the candles"
          checked={canvas.watermark}
          onChange={(watermark) => set({ watermark })}
        />
      </SettingSection>
      <SettingSection title="Grid">
        <ToggleRow label="Vertical lines" checked={canvas.verticalGrid} onChange={(verticalGrid) => set({ verticalGrid })} />
        <ToggleRow label="Horizontal lines" checked={canvas.horizontalGrid} onChange={(horizontalGrid) => set({ horizontalGrid })} />
        <SettingRow label="Grid colour">{themed("gridColor", "Grid colour")}</SettingRow>
      </SettingSection>
      <SettingSection title="Crosshair and text">
        <ToggleRow label="Dashed crosshair" checked={canvas.crosshairDashed} onChange={(crosshairDashed) => set({ crosshairDashed })}>
          {themed("crosshairColor", "Crosshair colour")}
        </ToggleRow>
        <SettingRow label="Scale text colour">{themed("textColor", "Scale text colour")}</SettingRow>
      </SettingSection>
    </div>
  );
}
