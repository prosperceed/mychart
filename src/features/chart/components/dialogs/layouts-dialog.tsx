"use client";

import { TrashIcon } from "@heroicons/react/24/outline";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogContent } from "@/components/ui/dialog";
import { TIMEFRAME_SPECS } from "../../market/timeframes";
import { selectSettings, useChartStore } from "../../store/chart-store";
import { useWorkspaceStore } from "../../store/workspace-store";
import { useChartServices } from "../providers/chart-services";
import { ToolbarButton } from "../toolbar-button";

export function LayoutsDialog() {
  const { storage } = useChartServices();
  const queryClient = useQueryClient();
  const applySettings = useChartStore((state) => state.applySettings);
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const [name, setName] = useState("");
  const layouts = useQuery({ queryKey: ["layouts"], queryFn: () => storage.listLayouts() });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["layouts"] });

  const save = useMutation({
    mutationFn: () => storage.saveLayout(name.trim(), selectSettings(useChartStore.getState())),
    onSuccess: () => {
      setName("");
      void refresh();
    },
  });
  const remove = useMutation({ mutationFn: (id: string) => storage.deleteLayout(id), onSuccess: refresh });

  return (
    <DialogContent title="Layouts" description="Save the symbol, timeframe, chart type and indicators, then switch back in one click.">
      <form
        className="flex gap-2 border-b border-border px-5 py-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim()) save.mutate();
        }}
      >
        <input
          autoFocus
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          placeholder="Layout name, for example Morning FX"
          aria-label="Layout name"
          className="h-9 flex-1 rounded-lg border border-border-strong bg-surface-subtle px-3 text-[0.8125rem] outline-none focus:border-accent"
        />
        <Button type="submit" size="sm" disabled={!name.trim() || save.isPending}>
          Save current
        </Button>
      </form>
      {save.error ? <p className="px-5 pt-3 text-[0.75rem] text-danger">{save.error.message}</p> : null}
      <ul className="flex-1 overflow-y-auto p-2">
        {layouts.data?.length === 0 ? (
          <li className="px-3 py-8 text-center text-[0.8125rem] text-fg-muted">No saved layouts yet.</li>
        ) : null}
        {layouts.data?.map((layout) => (
          <li key={layout.id} className="flex items-center gap-2 rounded-lg pr-2 hover:bg-surface-subtle">
            <button
              type="button"
              onClick={() => {
                applySettings(layout.settings);
                openDialog(null);
              }}
              className="flex min-w-0 flex-1 flex-col px-3 py-2.5 text-left"
            >
              <span className="truncate text-[0.8125rem] font-medium">{layout.name}</span>
              <span className="truncate text-[0.75rem] text-fg-muted">
                {layout.settings.instrument.symbol} · {TIMEFRAME_SPECS[layout.settings.timeframe].label} ·{" "}
                {layout.settings.indicators.length} indicators
              </span>
            </button>
            <ToolbarButton label={`Delete ${layout.name}`} onClick={() => remove.mutate(layout.id)} className="hover:text-danger">
              <TrashIcon className="h-4 w-4" aria-hidden="true" />
            </ToolbarButton>
          </li>
        ))}
      </ul>
    </DialogContent>
  );
}
