"use client";

import { useAppearanceStore } from "../../../store/appearance-store";
import { useChartStore } from "../../../store/chart-store";
import type { PriceScaleMode } from "../../../types/engine";
import { ColorField } from "../../settings/color-field";
import { Segmented, SettingRow, SettingSection, ToggleRow } from "../../settings/setting-row";

const DEFAULT_SINGLE_COLOR = "#5b8def";

export function ScalesTab() {
  const scales = useAppearanceStore((state) => state.appearance.scales);
  const update = useAppearanceStore((state) => state.update);
  const priceScale = useChartStore((state) => state.priceScale);
  const setPriceScale = useChartStore((state) => state.setPriceScale);

  return (
    <div className="space-y-6">
      <SettingSection title="Price scale">
        <SettingRow label="Scale type">
          <Segmented<PriceScaleMode>
            label="Scale type"
            value={priceScale}
            onChange={setPriceScale}
            options={[
              { value: "normal", label: "Regular" },
              { value: "percent", label: "Percent" },
              { value: "log", label: "Log" },
            ]}
          />
        </SettingRow>
        <SettingRow label="Placement">
          <Segmented
            label="Price scale placement"
            value={scales.position}
            onChange={(position) => update("scales", { position })}
            options={[
              { value: "left", label: "Left" },
              { value: "right", label: "Right" },
            ]}
          />
        </SettingRow>
      </SettingSection>
      <SettingSection title="Labels">
        <ToggleRow label="Last price line" checked={scales.lastPriceLine} onChange={(lastPriceLine) => update("scales", { lastPriceLine })} />
        <ToggleRow label="Last price label" checked={scales.lastPriceLabel} onChange={(lastPriceLabel) => update("scales", { lastPriceLabel })} />
        <SettingRow label="Last price colour" hint="One colour stays visible whatever colours your candles use">
          <Segmented
            label="Last price colour"
            value={scales.lastPriceColor ? "single" : "candles"}
            onChange={(mode) => update("scales", { lastPriceColor: mode === "single" ? (scales.lastPriceColor ?? DEFAULT_SINGLE_COLOR) : null })}
            options={[
              { value: "candles", label: "Follow candles" },
              { value: "single", label: "One colour" },
            ]}
          />
          {scales.lastPriceColor ? (
            <ColorField label="Last price line colour" value={scales.lastPriceColor} onChange={(lastPriceColor) => update("scales", { lastPriceColor })} />
          ) : null}
        </SettingRow>
        <ToggleRow
          label="High and low marks"
          hint="Marks the highest and lowest price on screen"
          checked={scales.highLowMarks}
          onChange={(highLowMarks) => update("scales", { highLowMarks })}
        />
      </SettingSection>
    </div>
  );
}
