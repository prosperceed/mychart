"use client";

import type { DrawingStyle, TextAlign, TextVerticalAlign } from "../../../types/engine";
import { ColorField } from "../../settings/color-field";
import { Segmented, SettingRow, SettingSection } from "../../settings/setting-row";

interface TextTabProps {
  style: DrawingStyle;
  onChange: (patch: Partial<DrawingStyle>) => void;
}

const SIZES = ["10", "12", "13", "14", "16", "20", "24", "28"];

export function TextTab({ style, onChange }: TextTabProps) {
  return (
    <div className="space-y-6">
      <label className="block">
        <span className="sr-only">Text</span>
        <textarea
          autoFocus
          value={style.text}
          maxLength={500}
          rows={3}
          placeholder="Write on this drawing"
          onChange={(event) => onChange({ text: event.target.value })}
          className="w-full resize-y rounded-xl border border-border-strong bg-surface-subtle px-3 py-2.5 text-[0.875rem] outline-none focus:border-accent"
          style={{ fontWeight: style.bold ? 700 : 500, fontStyle: style.italic ? "italic" : "normal", color: style.textColor }}
        />
      </label>
      <SettingSection title="Font">
        <SettingRow label="Colour and size">
          <ColorField label="Text colour" value={style.textColor} onChange={(textColor) => onChange({ textColor })} />
          <select
            aria-label="Font size"
            value={String(style.fontSize)}
            onChange={(event) => onChange({ fontSize: Number(event.target.value) })}
            className="h-8 rounded-lg border border-border bg-surface-subtle px-2 font-mono text-[0.75rem] outline-none focus:border-accent"
          >
            {SIZES.map((size) => (
              <option key={size} value={size}>
                {size}px
              </option>
            ))}
          </select>
        </SettingRow>
        <SettingRow label="Weight and slant">
          <button
            type="button"
            aria-pressed={style.bold}
            onClick={() => onChange({ bold: !style.bold })}
            className="h-8 w-8 rounded-lg border border-border font-bold aria-pressed:border-accent aria-pressed:bg-accent-tint aria-pressed:text-accent"
          >
            B
          </button>
          <button
            type="button"
            aria-pressed={style.italic}
            onClick={() => onChange({ italic: !style.italic })}
            className="h-8 w-8 rounded-lg border border-border italic aria-pressed:border-accent aria-pressed:bg-accent-tint aria-pressed:text-accent"
          >
            I
          </button>
        </SettingRow>
      </SettingSection>
      <SettingSection title="Alignment">
        <SettingRow label="Horizontal">
          <Segmented<TextAlign>
            label="Horizontal alignment"
            value={style.textAlign}
            onChange={(textAlign) => onChange({ textAlign })}
            options={[
              { value: "left", label: "Left" },
              { value: "center", label: "Centre" },
              { value: "right", label: "Right" },
            ]}
          />
        </SettingRow>
        <SettingRow label="Vertical">
          <Segmented<TextVerticalAlign>
            label="Vertical alignment"
            value={style.textVerticalAlign}
            onChange={(textVerticalAlign) => onChange({ textVerticalAlign })}
            options={[
              { value: "top", label: "Top" },
              { value: "middle", label: "Middle" },
              { value: "bottom", label: "Bottom" },
            ]}
          />
        </SettingRow>
      </SettingSection>
    </div>
  );
}
