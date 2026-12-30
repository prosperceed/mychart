"use client";

import { PanelHeader } from "@/features/chart/components/side-panel/panel-header";
import { Segmented } from "@/features/chart/components/settings/setting-row";
import { useAssistantScope } from "../hooks/use-assistant-scope";
import { useAssistantUiStore, type AssistantTab } from "../store/assistant-ui-store";
import { AskPanel } from "./ask-panel";
import { TradeReview } from "./trade-review";
import { WeeklyReview } from "./weekly-review";

export function AssistantPanel() {
  const { scope, loading } = useAssistantScope();
  const tab = useAssistantUiStore((state) => state.tab);
  const setTab = useAssistantUiStore((state) => state.setTab);
  const reviewTradeId = useAssistantUiStore((state) => state.reviewTradeId);

  return (
    <>
      <PanelHeader title="Assistant">
        <Segmented<AssistantTab>
          label="Assistant view"
          value={tab}
          onChange={setTab}
          options={[
            { value: "review", label: "Review" },
            { value: "ask", label: "Ask" },
          ]}
        />
      </PanelHeader>
      <p className="border-b border-border px-4 py-2 text-[0.6875rem] leading-relaxed text-fg-subtle">
        Educational feedback on your own trades, not financial advice. It never suggests what to trade.
      </p>
      {loading || !scope ? (
        <p className="px-4 py-6 text-[0.8125rem] text-fg-muted">Loading your trades…</p>
      ) : tab === "ask" ? (
        <AskPanel scope={scope} />
      ) : (
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {reviewTradeId ? <TradeReview key={reviewTradeId} tradeId={reviewTradeId} scope={scope} /> : null}
          <WeeklyReview scope={scope} />
        </div>
      )}
    </>
  );
}
