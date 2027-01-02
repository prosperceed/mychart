"use client";

import { PresentationChartLineIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { closeMobileView } from "../../hooks/use-mobile-history";
import { useMobileStore } from "../../store/mobile-store";
import { PANEL_ITEMS } from "../side-panel/panel-registry";

const ITEMS = [{ id: null, label: "Chart", icon: PresentationChartLineIcon }, ...PANEL_ITEMS];

export function MobileNav({ vertical }: { vertical: boolean }) {
  const view = useMobileStore((state) => state.view);
  const openView = useMobileStore((state) => state.openView);

  return (
    <nav
      aria-label="Workspace sections"
      className={cn(
        "z-50 flex shrink-0 border-border bg-surface",
        vertical ? "w-14 flex-col items-center justify-center gap-1 border-l py-1" : "h-14 items-stretch border-t px-1 pb-[env(safe-area-inset-bottom)]",
      )}
    >
      {ITEMS.map(({ id, label, icon: Icon }) => {
        const active = view === id;
        return (
          <button
            key={label}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => (id ? openView(id) : closeMobileView())}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 rounded-lg text-[0.625rem] transition-colors",
              vertical ? "h-11 w-11" : "flex-1",
              active ? "text-accent" : "text-fg-muted hover:text-fg",
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {vertical ? <span className="sr-only">{label}</span> : label}
          </button>
        );
      })}
    </nav>
  );
}
