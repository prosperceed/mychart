"use client";

import { useAppearanceStore } from "../../../store/appearance-store";
import type { ChartAppearance } from "../../../types/appearance";
import { SettingSection, ToggleRow } from "../../settings/setting-row";

type StatusKey = keyof ChartAppearance["statusLine"];

const SYMBOL_ROWS: Array<{ key: StatusKey; label: string; hint?: string }> = [
  { key: "title", label: "Symbol and timeframe", hint: "For example BTC/USDT · 4H" },
  { key: "ohlc", label: "Open, high, low, close values" },
  { key: "change", label: "Bar change in percent" },
  { key: "volume", label: "Volume" },
];

const INDICATOR_ROWS: Array<{ key: StatusKey; label: string; hint?: string }> = [
  { key: "indicatorLegends", label: "Indicator titles and values" },
  { key: "indicatorArguments", label: "Indicator settings", hint: "Shows the inputs, for example RSI (14)" },
];

export function StatusLineTab() {
  const statusLine = useAppearanceStore((state) => state.appearance.statusLine);
  const update = useAppearanceStore((state) => state.update);
  const row = ({ key, label, hint }: (typeof SYMBOL_ROWS)[number]) => (
    <ToggleRow key={key} label={label} hint={hint} checked={statusLine[key]} onChange={(checked) => update("statusLine", { [key]: checked })} />
  );

  return (
    <div className="space-y-6">
      <SettingSection title="Symbol">{SYMBOL_ROWS.map(row)}</SettingSection>
      <SettingSection title="Indicators">{INDICATOR_ROWS.map(row)}</SettingSection>
    </div>
  );
}
