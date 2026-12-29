"use client";

import type { ReactNode } from "react";

import type { ToolCapabilities } from "../../../data/tool-styles";
import type { DrawingStyle, LineStyle } from "../../../types/engine";
import { ColorField } from "../../settings/color-field";
import { Segmented, SettingRow, SettingSection, ToggleRow } from "../../settings/setting-row";

interface StyleTabProps {
  style: DrawingStyle;
  caps: ToolCapabilities;
  onChange: (patch: Partial<DrawingStyle>) => void;
}

const LINE_STYLES: Array<{ value: LineStyle; label: ReactNode; title: string }> = [
  { value: "solid", title: "Solid", label: <span className="block w-5 border-t-2 border-current" /> },
  { value: "dashed", title: "Dashed", label: <span className="block w-5 border-t-2 border-dashed border-current" /> },
  { value: "dotted", title: "Dotted", label: <span className="block w-5 border-t-2 border-dotted border-current" /> },
];

export function StyleTab({ style, caps, onChange }: StyleTabProps) {
  return (
    <div className="space-y-6">
      {caps.line ? (
        <SettingSection title="Line">
          <SettingRow label="Colour">
            <ColorField label="Line colour" value={style.color} onChange={(color) => onChange({ color })} />
          </SettingRow>
          <SettingRow label="Width">
            <Segmented
              label="Line width"
              value={String(style.lineWidth)}
              onChange={(value) => onChange({ lineWidth: Number(value) })}
              options={["1", "2", "3", "4"].map((value) => ({ value, label: `${value}px` }))}
            />
          </SettingRow>
          <SettingRow label="Style">
            <Segmented label="Line style" value={style.lineStyle} onChange={(lineStyle) => onChange({ lineStyle })} options={LINE_STYLES} />
          </SettingRow>
        </SettingSection>
      ) : null}
      {caps.extend ? (
        <SettingSection title="Extend">
          <ToggleRow label="Extend left" checked={style.extendLeft} onChange={(extendLeft) => onChange({ extendLeft })} />
          <ToggleRow label="Extend right" checked={style.extendRight} onChange={(extendRight) => onChange({ extendRight })} />
        </SettingSection>
      ) : null}
      {caps.fill ? (
        <SettingSection title="Background">
          <ToggleRow label="Fill" checked={style.fill} onChange={(fill) => onChange({ fill })}>
            <ColorField
              label="Fill colour"
              value={style.fillColor}
              onChange={(fillColor) => onChange({ fillColor })}
              opacity={style.fillOpacity}
              onOpacityChange={(fillOpacity) => onChange({ fillOpacity })}
              disabled={!style.fill}
            />
          </ToggleRow>
          {caps.gradient ? (
            <ToggleRow
              label="Gradient"
              hint="Blends from the fill colour to a second colour"
              checked={style.gradient}
              onChange={(gradient) => onChange({ gradient, fill: style.fill || gradient })}
            >
              <ColorField
                label="Gradient colour"
                value={style.gradientColor}
                onChange={(gradientColor) => onChange({ gradientColor })}
                disabled={!style.gradient}
              />
            </ToggleRow>
          ) : null}
        </SettingSection>
      ) : null}
    </div>
  );
}
