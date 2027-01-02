"use client";

import { useEffect } from "react";
import { useMobileStore } from "../store/mobile-store";

type LockableOrientation = ScreenOrientation & { lock?: (orientation: "landscape") => Promise<void>; unlock?: () => void };

const orientation = () => (typeof screen === "undefined" ? undefined : (screen.orientation as LockableOrientation | undefined));

export async function setChartExpanded(expanded: boolean) {
  useMobileStore.getState().setExpanded(expanded);
  if (!expanded) {
    orientation()?.unlock?.();
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
    return;
  }
  try {
    await document.documentElement.requestFullscreen?.({ navigationUI: "hide" });
    await orientation()?.lock?.("landscape");
  } catch {
    return;
  }
}

export function useExpandedChartSync() {
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement && useMobileStore.getState().expanded) useMobileStore.getState().setExpanded(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
}
