"use client";

import { cn } from "@/lib/utils";
import { preferredSource } from "../../../market/provider-routing";
import { useAppearanceStore } from "../../../store/appearance-store";
import type { ProviderChoice } from "../../../types/market";
import { useChartServices } from "../../providers/chart-services";
import { SettingSection } from "../../settings/setting-row";

interface Option {
  value: ProviderChoice;
  label: string;
  detail: string;
  needs?: "oanda" | "forexcom";
}

const OPTIONS: Option[] = [
  { value: "auto", label: "Automatic", detail: "OANDA, then FOREX.com, then Twelve Data, whichever is set up first" },
  { value: "oanda", label: "OANDA", detail: "Live streaming prices and long history. Free practice account", needs: "oanda" },
  { value: "forexcom", label: "FOREX.com", detail: "Prices every 10 seconds and 4,000 candles of history per load", needs: "forexcom" },
  { value: "twelvedata", label: "Twelve Data", detail: "Updates every 1 to 5 minutes. Free plan allows 800 requests a day" },
];

const NAMES = { oanda: "OANDA", forexcom: "FOREX.com", twelvedata: "Twelve Data" } as const;

export function DataTab() {
  const choice = useAppearanceStore((state) => state.appearance.data.provider);
  const update = useAppearanceStore((state) => state.update);
  const { routing } = useChartServices();
  const active = preferredSource(choice, routing.available);

  return (
    <div className="space-y-6">
      <SettingSection title="Forex and metals provider">
        <div role="radiogroup" aria-label="Forex and metals provider" className="space-y-1.5 pt-1">
          {OPTIONS.map((option) => {
            const disabled = option.needs !== undefined && !routing.available[option.needs];
            const checked = option.value === choice;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={checked}
                disabled={disabled}
                onClick={() => update("data", { provider: option.value })}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-55",
                  checked ? "border-accent bg-accent-tint" : "border-border hover:bg-surface-subtle",
                )}
              >
                <span className={cn("mt-1 h-3 w-3 shrink-0 rounded-full border", checked ? "border-accent bg-accent" : "border-border-strong")} aria-hidden="true" />
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-[0.8125rem] font-medium">
                    {option.label}
                    {disabled ? (
                      <span className="rounded bg-surface-subtle px-1.5 py-0.5 text-[0.625rem] font-medium text-fg-subtle">Not set up</span>
                    ) : null}
                  </span>
                  <span className="block text-[0.6875rem] text-fg-subtle">{option.detail}</span>
                </span>
              </button>
            );
          })}
        </div>
      </SettingSection>
      <p className="rounded-xl bg-surface-subtle px-3.5 py-3 text-[0.75rem] leading-relaxed text-fg-muted">
        Currency pairs and metals now come from {NAMES[active]}. Crypto always comes from Gate.io, stocks and ETFs from Twelve Data, and
        markets found only on OANDA or FOREX.com come from that provider. You can switch at any time; your watchlist, drawings and alerts stay
        as they are.
      </p>
    </div>
  );
}
