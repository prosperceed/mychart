"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppearanceStore } from "../../../store/appearance-store";
import type { ChartAppearance } from "../../../types/appearance";
import { AlertsTab } from "./alerts-tab";
import { CanvasTab } from "./canvas-tab";
import { DataTab } from "./data-tab";
import { ScalesTab } from "./scales-tab";
import { StatusLineTab } from "./status-line-tab";
import { SymbolTab } from "./symbol-tab";

const TABS: Array<{ value: keyof ChartAppearance; label: string; content: () => ReactNode }> = [
  { value: "symbol", label: "Symbol", content: SymbolTab },
  { value: "statusLine", label: "Status line", content: StatusLineTab },
  { value: "scales", label: "Scales", content: ScalesTab },
  { value: "canvas", label: "Canvas", content: CanvasTab },
  { value: "alerts", label: "Alerts", content: AlertsTab },
  { value: "data", label: "Data", content: DataTab },
];

export function ChartSettingsDialog() {
  const [tab, setTab] = useState<keyof ChartAppearance>("symbol");
  const reset = useAppearanceStore((state) => state.reset);

  return (
    <DialogContent title="Chart settings" description="Changes apply straight away and are saved to your workspace." className="max-w-2xl">
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as keyof ChartAppearance)}
        orientation="vertical"
        className="grid min-h-0 flex-1 sm:grid-cols-[10rem_1fr]"
      >
        <TabsList className="flex-row overflow-x-auto border-b border-border p-2 sm:flex-col sm:border-r sm:border-b-0">
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map(({ value, content: Content }) => (
          <TabsContent key={value} value={value} className="min-h-0 overflow-y-auto px-5 py-4 outline-none">
            <Content />
          </TabsContent>
        ))}
      </Tabs>
      <div className="flex items-center justify-between gap-2 border-t border-border px-5 py-3">
        <Button variant="ghost" size="sm" onClick={() => reset(tab)}>
          Reset this tab
        </Button>
        <DialogClose asChild>
          <Button size="sm">Done</Button>
        </DialogClose>
      </div>
    </DialogContent>
  );
}
