"use client";

import { useAppearanceStore } from "../../../store/appearance-store";
import type { CandlePartColors } from "../../../types/appearance";
import { ColorField } from "../../settings/color-field";
import { SettingRow, SettingSection, ToggleRow } from "../../settings/setting-row";

const PARTS = [
  { key: "body", label: "Body" },
  { key: "border", label: "Borders" },
  { key: "wick", label: "Wick" },
] as const;

export function SymbolTab() {
  const symbol = useAppearanceStore((state) => state.appearance.symbol);
  const update = useAppearanceStore((state) => state.update);
  const setPart = (key: (typeof PARTS)[number]["key"], patch: Partial<CandlePartColors>) =>
    update("symbol", { [key]: { ...symbol[key], ...patch } });

  return (
    <div className="space-y-6">
      <SettingSection title="Candles">
        {PARTS.map(({ key, label }) => (
          <ToggleRow key={key} label={label} checked={symbol[key].visible} onChange={(visible) => setPart(key, { visible })}>
            <ColorField label={`${label} up`} value={symbol[key].up} onChange={(up) => setPart(key, { up })} disabled={!symbol[key].visible} />
            <ColorField label={`${label} down`} value={symbol[key].down} onChange={(down) => setPart(key, { down })} disabled={!symbol[key].visible} />
          </ToggleRow>
        ))}
        <ToggleRow
          label="Colour bars based on previous close"
          hint="Compare each close with the one before instead of with its own open"
          checked={symbol.compareToPreviousClose}
          onChange={(compareToPreviousClose) => update("symbol", { compareToPreviousClose })}
        />
      </SettingSection>
      <SettingSection title="Line and area">
        <SettingRow label="Line colour">
          <ColorField label="Line colour" value={symbol.lineColor} onChange={(lineColor) => update("symbol", { lineColor })} />
        </SettingRow>
      </SettingSection>
    </div>
  );
}
