"use client";

import { useChartStore } from "@/features/chart/store/chart-store";
import { useWorkspaceStore } from "@/features/chart/store/workspace-store";
import type { Drawing } from "@/features/chart/types/drawing";
import { cn } from "@/lib/utils";
import { useActiveAccount } from "../hooks/use-active-account";
import { useTrades } from "../hooks/use-trades";
import { draftFromPosition } from "../position/draft-from-position";
import { useTradesUiStore } from "../store/trades-ui-store";

export function PositionTradeButton({ drawing }: { drawing: Drawing }) {
  const { account } = useActiveAccount();
  const linked = useTrades().data?.find((trade) => trade.drawingId === drawing.id);
  const instrument = useChartStore((state) => state.instrument);
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const seedTrade = useTradesUiStore((state) => state.seedTrade);
  const setEditing = useTradesUiStore((state) => state.setEditingTradeId);
  if (!account) return null;

  const open = () => {
    if (linked) {
      setEditing(linked.id);
    } else {
      const seed = draftFromPosition(drawing, {
        accountId: account.id,
        symbol: instrument.symbol,
        pricePrecision: instrument.pricePrecision,
        now: Date.now(),
      });
      if (!seed) return;
      seedTrade(seed);
    }
    openDialog("trade");
  };

  return (
    <button
      type="button"
      onClick={open}
      title={linked ? "This position is logged. Open the trade" : "Log this position as a trade"}
      className={cn(
        "h-8 shrink-0 rounded-lg px-3 text-[0.75rem] font-medium whitespace-nowrap transition-colors",
        linked ? "bg-surface-subtle text-fg hover:bg-border" : "bg-accent text-accent-fg hover:bg-accent/90",
      )}
    >
      {linked ? "Open trade" : "Add trade"}
    </button>
  );
}
