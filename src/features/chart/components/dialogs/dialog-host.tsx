"use client";

import { Dialog } from "@/components/ui/dialog";
import { AccountDialog } from "@/features/trades/components/account-dialog";
import { ImportDialog } from "@/features/trades/components/import/import-dialog";
import { TradeDialog } from "@/features/trades/components/trade-dialog";
import { useActiveAccount } from "@/features/trades/hooks/use-active-account";
import { useWorkspaceStore } from "../../store/workspace-store";
import { AlertDialog } from "./alert-dialog";
import { ChartSettingsDialog } from "./chart-settings/chart-settings-dialog";
import { DrawingSettingsDialog } from "./drawing-settings/drawing-settings-dialog";
import { GoToDateDialog } from "./go-to-date-dialog";
import { IndicatorsDialog } from "./indicators-dialog";
import { LayoutsDialog } from "./layouts-dialog";
import { ShortcutsDialog } from "./shortcuts-dialog";
import { SymbolSearchDialog } from "./symbol-search-dialog";

export function DialogHost() {
  const dialog = useWorkspaceStore((state) => state.dialog);
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const { account } = useActiveAccount();

  return (
    <Dialog open={dialog !== null} onOpenChange={(open) => !open && openDialog(null)}>
      {dialog === "symbol" ? <SymbolSearchDialog /> : null}
      {dialog === "indicators" ? <IndicatorsDialog /> : null}
      {dialog === "shortcuts" ? <ShortcutsDialog /> : null}
      {dialog === "layouts" ? <LayoutsDialog /> : null}
      {dialog === "chart-settings" ? <ChartSettingsDialog /> : null}
      {dialog === "drawing-settings" ? <DrawingSettingsDialog /> : null}
      {dialog === "alert" ? <AlertDialog /> : null}
      {dialog === "go-to-date" ? <GoToDateDialog /> : null}
      {account && dialog === "trade" ? <TradeDialog accountId={account.id} /> : null}
      {account && dialog === "import-trades" ? <ImportDialog accountId={account.id} /> : null}
      {account && dialog === "account" ? <AccountDialog key={account.id} account={account} /> : null}
    </Dialog>
  );
}
