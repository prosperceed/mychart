"use client";

import { Button } from "@/components/ui/button";
import { DialogClose, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TOOL_META } from "../../../data/drawing-tools";
import { TOOL_CAPABILITIES } from "../../../data/tool-styles";
import { useDrawingStore } from "../../../store/drawing-store";
import { useWorkspaceStore } from "../../../store/workspace-store";
import { useDrawingEditor } from "../../../hooks/use-drawing-editor";
import { useChartServices } from "../../providers/chart-services";
import { CoordinatesTab } from "./coordinates-tab";
import { StyleTab } from "./style-tab";
import { TextTab } from "./text-tab";

export function DrawingSettingsDialog() {
  const { engine } = useChartServices();
  const drawingId = useWorkspaceStore((state) => state.drawingId);
  const drawing = useDrawingStore((state) => state.present.find((item) => item.id === drawingId) ?? null);
  const update = useDrawingEditor(drawing);

  if (!drawing || !engine) {
    return (
      <DialogContent title="Drawing settings">
        <p className="px-5 py-8 text-center text-[0.8125rem] text-fg-muted">This drawing no longer exists.</p>
      </DialogContent>
    );
  }

  const caps = TOOL_CAPABILITIES[drawing.tool];
  const hasStyle = caps.line || caps.extend || caps.ends || caps.fill || caps.position;
  const first = hasStyle ? "style" : caps.text ? "text" : "coordinates";

  return (
    <DialogContent title={`${TOOL_META[drawing.tool].label} settings`} className="max-w-lg">
      <Tabs defaultValue={first} className="flex min-h-0 flex-1 flex-col">
        <TabsList className="border-b border-border px-4 py-2">
          {hasStyle ? <TabsTrigger value="style">Style</TabsTrigger> : null}
          {caps.text ? <TabsTrigger value="text">Text</TabsTrigger> : null}
          <TabsTrigger value="coordinates">Coordinates</TabsTrigger>
        </TabsList>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <TabsContent value="style" className="outline-none">
            <StyleTab style={drawing.style} caps={caps} onChange={update} />
          </TabsContent>
          <TabsContent value="text" className="outline-none">
            <TextTab style={drawing.style} onChange={update} />
          </TabsContent>
          <TabsContent value="coordinates" className="outline-none">
            <CoordinatesTab drawing={drawing} onMove={(points) => engine.moveDrawing(drawing.id, points)} />
          </TabsContent>
        </div>
      </Tabs>
      <div className="flex justify-end border-t border-border px-5 py-3">
        <DialogClose asChild>
          <Button size="sm">Done</Button>
        </DialogClose>
      </div>
    </DialogContent>
  );
}
