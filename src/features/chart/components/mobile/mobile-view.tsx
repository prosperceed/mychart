"use client";

import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { closeMobileView } from "../../hooks/use-mobile-history";
import { useMobileStore } from "../../store/mobile-store";
import { PANEL_ITEMS, PanelBody } from "../side-panel/panel-registry";

export function MobileView() {
  const view = useMobileStore((state) => state.view);
  if (!view) return null;
  const label = PANEL_ITEMS.find((item) => item.id === view)?.label ?? "";

  return (
    <section aria-label={label} className="absolute inset-0 z-40 flex flex-col bg-surface motion-safe:animate-[mc-pop-in_var(--motion-base)_var(--ease-calm)]">
      <div className="flex h-10 shrink-0 items-center border-b border-border px-2">
        <button type="button" onClick={closeMobileView} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[0.8125rem] text-fg-muted hover:text-fg">
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
          Chart
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <PanelBody panel={view} />
      </div>
    </section>
  );
}
