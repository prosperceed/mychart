"use client";

import { useEffect } from "react";
import { useMobileStore } from "../store/mobile-store";
import type { SidePanel } from "../store/workspace-store";

type HistoryState = { mcView?: SidePanel } | null;

export function closeMobileView() {
  if ((window.history.state as HistoryState)?.mcView) window.history.back();
  else useMobileStore.getState().closeView();
}

export function useMobileHistory(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onPop = (event: PopStateEvent) => {
      const view = (event.state as HistoryState)?.mcView ?? null;
      if (view) useMobileStore.getState().openView(view);
      else useMobileStore.getState().closeView();
    };
    window.addEventListener("popstate", onPop);
    const unsubscribe = useMobileStore.subscribe((state, previous) => {
      if (!state.view || state.view === previous.view) return;
      const current = (window.history.state as HistoryState) ?? {};
      if (current?.mcView) window.history.replaceState({ ...current, mcView: state.view }, "");
      else window.history.pushState({ ...current, mcView: state.view }, "");
    });
    return () => {
      window.removeEventListener("popstate", onPop);
      unsubscribe();
    };
  }, [enabled]);
}
