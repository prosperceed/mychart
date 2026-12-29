"use client";

import { PencilSquareIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { INSTRUMENTS } from "../../data/instruments";
import { useAlertStore } from "../../store/alert-store";
import { useChartStore } from "../../store/chart-store";
import { useWorkspaceStore } from "../../store/workspace-store";
import { ALERT_CONDITION_LABELS } from "../../types/alert";
import { ToolbarButton } from "../toolbar-button";
import { PanelHeader } from "./panel-header";

export function AlertsPanel() {
  const alerts = useAlertStore((state) => state.alerts);
  const updateAlert = useAlertStore((state) => state.updateAlert);
  const removeAlert = useAlertStore((state) => state.removeAlert);
  const openAlertDialog = useWorkspaceStore((state) => state.openAlertDialog);
  const instrument = useChartStore((state) => state.instrument);
  const watchlist = useWorkspaceStore((state) => state.watchlist);
  const setInstrument = useChartStore((state) => state.setInstrument);
  const formatTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "short", timeStyle: "short" });

  return (
    <>
      <PanelHeader title="Alerts">
        <ToolbarButton label="Create alert" hint="Alt A" onClick={() => openAlertDialog({})}>
          <PlusIcon className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>
      </PanelHeader>
      {alerts.length === 0 ? (
        <p className="px-4 py-8 text-center text-[0.8125rem] leading-relaxed text-fg-muted">
          No alerts yet. Create one here, press Alt A, or select a horizontal line and use its bell.
        </p>
      ) : null}
      <ul className="flex-1 divide-y divide-border overflow-y-auto">
        {alerts.map((alert) => {
          const current = alert.source === instrument.source && alert.symbol === instrument.symbol;
          const target = [...watchlist, ...INSTRUMENTS].find((item) => item.source === alert.source && item.symbol === alert.symbol);
          return (
            <li key={alert.id} className={cn("group px-4 py-3", !alert.active && "opacity-70")}>
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  disabled={current || !target}
                  onClick={() => target && setInstrument(target)}
                  className="min-w-0 flex-1 text-left disabled:cursor-default"
                >
                  <span className="block font-mono text-[0.8125rem] font-medium">{alert.symbol}</span>
                  <span className="block text-[0.75rem] text-fg-muted">
                    {ALERT_CONDITION_LABELS[alert.condition]} {alert.price}
                  </span>
                  {alert.message ? <span className="mt-0.5 block truncate text-[0.75rem] text-fg-subtle">{alert.message}</span> : null}
                  {alert.triggeredAt ? (
                    <span className="mt-1 block text-[0.6875rem] text-accent">Fired {formatTime.format(alert.triggeredAt)}</span>
                  ) : null}
                </button>
                <Switch
                  checked={alert.active}
                  aria-label={alert.active ? `Pause ${alert.symbol} alert` : `Turn on ${alert.symbol} alert`}
                  onCheckedChange={(active) => updateAlert(alert.id, { active, triggeredAt: active ? null : alert.triggeredAt })}
                />
              </div>
              <div className="mt-1.5 flex justify-end gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                <ToolbarButton label="Edit alert" onClick={() => openAlertDialog({ alertId: alert.id })} className="h-7 min-w-7">
                  <PencilSquareIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </ToolbarButton>
                <ToolbarButton label="Delete alert" onClick={() => removeAlert(alert.id)} className="h-7 min-w-7 hover:text-danger">
                  <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </ToolbarButton>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="border-t border-border px-4 py-2.5 text-[0.6875rem] leading-relaxed text-fg-subtle">
        Alerts are checked while Mychart is open. Drag an alert line on the chart to move it.
      </p>
    </>
  );
}
