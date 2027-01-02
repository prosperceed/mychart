"use client";

import { useSyncExternalStore } from "react";

const COMPACT = "(max-width: 767px), (max-height: 500px)";
const LANDSCAPE = "(orientation: landscape)";

function subscribe(onChange: () => void) {
  const queries = [COMPACT, LANDSCAPE].map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

function snapshot(): string {
  return `${window.matchMedia(COMPACT).matches ? 1 : 0}${window.matchMedia(LANDSCAPE).matches ? 1 : 0}`;
}

export function useCompactLayout(): { compact: boolean; landscape: boolean } {
  const value = useSyncExternalStore(subscribe, snapshot, () => "00");
  return { compact: value[0] === "1", landscape: value[1] === "1" };
}
