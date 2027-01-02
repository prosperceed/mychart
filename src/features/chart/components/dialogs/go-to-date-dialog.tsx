"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogContent } from "@/components/ui/dialog";
import { localDay } from "@/features/analytics/metrics/daily";
import { zonedToUtc } from "../../market/zoned-time";
import { useChartStore } from "../../store/chart-store";
import { useWorkspaceStore } from "../../store/workspace-store";
import { useChartServices } from "../providers/chart-services";

const INPUT = "h-9 w-full rounded-lg border border-border-strong bg-surface-subtle px-2.5 text-[0.8125rem] outline-none focus:border-accent";
const EARLIEST = "That date is further back than the history available for this timeframe, so the chart shows the earliest candles. A longer timeframe reaches further back.";

export function GoToDateDialog() {
  const timezone = useChartStore((state) => state.timezone);
  const openDialog = useWorkspaceStore((state) => state.openDialog);
  const setNotice = useWorkspaceStore((state) => state.setNotice);
  const { engine } = useChartServices();
  const [today] = useState(() => localDay(Date.now(), timezone));
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("");
  const [pending, setPending] = useState(false);
  const target = zonedToUtc(date, time, timezone);

  const go = async () => {
    if (target === null || !engine) return;
    setPending(true);
    const result = await engine.goToTime(target);
    setPending(false);
    openDialog(null);
    if (result === "earliest") setNotice(EARLIEST);
  };

  return (
    <DialogContent title="Go to date" description={`Times are in your chart's time zone (${timezone}).`} className="max-w-sm">
      <form
        className="space-y-4 px-5 py-4"
        onSubmit={(event) => {
          event.preventDefault();
          void go();
        }}
      >
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[0.75rem] text-fg-muted">Date</span>
            <input type="date" required value={date} max={today} onChange={(event) => setDate(event.target.value)} className={INPUT} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[0.75rem] text-fg-muted">Time (optional)</span>
            <input type="time" value={time} onChange={(event) => setTime(event.target.value)} className={INPUT} />
          </label>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => openDialog(null)}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={target === null || pending}>
            {pending ? "Loading history…" : "Go to date"}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
