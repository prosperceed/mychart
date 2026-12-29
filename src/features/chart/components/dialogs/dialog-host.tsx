"use client";

import { Dialog } from "@/components/ui/dialog";
import { useWorkspaceStore } from "../../store/workspace-store";
import { AlertDialog } from "./alert-dialog";
import { ChartSettingsDialog } from "./chart-settings/chart-settings-dialog";
import { DrawingSettingsDialog } from "./drawing-settings/drawing-settings-dialog";
import { IndicatorsDialog } from "./indicators-dialog";
import { LayoutsDialog } from "./layouts-dialog";
import { ShortcutsDialog } from "./shortcuts-dialog";
import { SymbolSearchDialog } from "./symbol-search-dialog";

export function DialogHost() {
  const dialog = useWorkspaceStore((state) => state.dialog);
  const openDialog = useWorkspaceStore((state) => state.openDialog);

  return (
    <Dialog open={dialog !== null} onOpenChange={(open) => !open && openDialog(null)}>
      {dialog === "symbol" ? <SymbolSearchDialog /> : null}
      {dialog === "indicators" ? <IndicatorsDialog /> : null}
      {dialog === "shortcuts" ? <ShortcutsDialog /> : null}
      {dialog === "layouts" ? <LayoutsDialog /> : null}
      {dialog === "chart-settings" ? <ChartSettingsDialog /> : null}
      {dialog === "drawing-settings" ? <DrawingSettingsDialog /> : null}
      {dialog === "alert" ? <AlertDialog /> : null}
    </Dialog>
  );
}
