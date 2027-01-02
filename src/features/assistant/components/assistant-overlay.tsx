"use client";

import { XMarkIcon } from "@heroicons/react/24/outline";
import { useEffect } from "react";
import { ToolbarButton } from "@/features/chart/components/toolbar-button";
import { useAssistantStore } from "../store/assistant-store";
import { AssistantActions } from "./assistant-actions";
import { AssistantSurface } from "./assistant-surface";

export function AssistantOverlay() {
  const setExpanded = useAssistantStore((state) => state.setExpanded);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setExpanded]);

  return (
    <div className="absolute inset-0 z-30 flex items-stretch justify-center bg-bg/70 p-4 backdrop-blur-sm motion-safe:animate-[mc-pop-in_var(--motion-base)_var(--ease-calm)]">
      <section aria-label="Assistant" className="flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_40px_100px_-40px_rgba(0,0,0,0.5)]">
        <header className="flex h-14 shrink-0 items-center justify-between px-5">
          <span className="text-[0.875rem] font-semibold tracking-[-0.01em]">Assistant</span>
          <div className="flex items-center gap-1">
            <AssistantActions canExpand />
            <ToolbarButton label="Close the assistant" onClick={() => setExpanded(false)}>
              <XMarkIcon className="h-4 w-4" aria-hidden="true" />
            </ToolbarButton>
          </div>
        </header>
        <AssistantSurface roomy />
      </section>
    </div>
  );
}
