"use client";

import { CalendarDaysIcon, GlobeAltIcon, NewspaperIcon, PresentationChartBarIcon } from "@heroicons/react/24/outline";
import type { TradeResult } from "@/features/analytics/metrics/trade-result";
import { useMarketRequest } from "../hooks/use-market-request";
import { useAssistantStore } from "../store/assistant-store";
import { ComposerChip } from "./composer-chip";
import { TradePicker } from "./trade-picker";

export const weekAheadQuestion = (symbol: string) =>
  `What is scheduled in the coming week that could move ${symbol}, what do markets expect, and how has it reacted to similar events before?`;

export function ComposerChips({ results, disabled }: { results: TradeResult[]; disabled: boolean }) {
  const mode = useAssistantStore((state) => state.mode);
  const reviewWeek = useAssistantStore((state) => state.reviewWeek);
  const showHabits = useAssistantStore((state) => state.showHabits);
  const askMarket = useAssistantStore((state) => state.askMarket);
  const { symbol, build } = useMarketRequest();

  if (mode === "markets") {
    return (
      <>
        <ComposerChip icon={GlobeAltIcon} label="Market context" title={`A briefing on ${symbol}`} onClick={() => askMarket(build(null))} disabled={disabled} />
        <ComposerChip icon={NewspaperIcon} label="Week ahead" onClick={() => askMarket(build(weekAheadQuestion(symbol)))} disabled={disabled} />
      </>
    );
  }
  return (
    <>
      <ComposerChip icon={CalendarDaysIcon} label="Weekly review" onClick={reviewWeek} disabled={disabled} />
      <TradePicker results={results} disabled={disabled} />
      <ComposerChip icon={PresentationChartBarIcon} label="My habits" onClick={showHabits} disabled={disabled} />
    </>
  );
}
