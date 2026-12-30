"use client";

import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { TOOL_META, type ToolGroupDefinition } from "../../data/drawing-tools";
import { TOOL_SHORTCUTS } from "../../data/shortcuts";
import { useDrawingStore } from "../../store/drawing-store";
import type { DrawingTool } from "../../types/engine";
import { ToolbarButton } from "../toolbar-button";

export function ToolGroup({ group }: { group: ToolGroupDefinition }) {
  const { label, sections } = group;
  const tools = sections.flatMap((section) => section.tools);
  const activeTool = useDrawingStore((state) => state.activeTool);
  const setActiveTool = useDrawingStore((state) => state.setActiveTool);
  const [lastUsed, setLastUsed] = useState<DrawingTool>(tools[0]);
  const [open, setOpen] = useState(false);
  const shown =
    activeTool && tools.includes(activeTool) ? activeTool : lastUsed;
  const meta = TOOL_META[shown];
  const Icon = meta.icon;

  const choose = (tool: DrawingTool) => {
    setLastUsed(tool);
    setActiveTool(tool);
    setOpen(false);
  };

  return (
    <div className="group relative">
      <ToolbarButton
        label={meta.label}
        hint={TOOL_SHORTCUTS[shown]?.label}
        side="right"
        active={activeTool === shown}
        onClick={() => setActiveTool(activeTool === shown ? null : shown)}
        className="h-9 w-9"
      >
        <Icon
          className={cn("h-[18px] w-[18px]", meta.iconClass)}
          aria-hidden="true"
        />
      </ToolbarButton>
      {tools.length > 1 ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            aria-label={`More ${label.toLowerCase()} tools`}
            className="absolute top-0 -right-1.5 flex h-9 w-3 items-center justify-center rounded text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100 hover:text-fg focus-visible:opacity-100 data-[state=open]:opacity-100"
          >
            <ChevronRightIcon className="h-3 w-3" aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent
            side="right"
            align="start"
            sideOffset={10}
            className="max-h-[min(36rem,80vh)] w-72 overflow-y-auto"
          >
            {sections.map((section, index) => (
              <div
                key={section.label ?? label}
                className={
                  index > 0 ? "mt-1 border-t border-border pt-1" : undefined
                }
              >
                <p className="px-2.5 pt-1.5 pb-1 font-mono text-[0.625rem] tracking-[0.08em] text-fg-subtle uppercase">
                  {section.label ?? label}
                </p>
                {section.tools.map((tool) => {
                  const item = TOOL_META[tool];
                  const ItemIcon = item.icon;
                  return (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => choose(tool)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[0.8125rem] transition-colors hover:bg-surface-subtle",
                        activeTool === tool && "text-accent",
                      )}
                    >
                      <ItemIcon
                        className={cn("h-4 w-4 shrink-0", item.iconClass)}
                        aria-hidden="true"
                      />
                      <span className="flex-1">{item.label}</span>
                      <span className="font-mono text-[0.625rem] text-fg-subtle">
                        {TOOL_SHORTCUTS[tool]?.label ?? item.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}
