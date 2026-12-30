import type { PatternId } from "./thresholds";

export interface ClosedTrade {
  id: string;
  symbol: string;
  side: "long" | "short";
  openedAt: number;
  closedAt: number;
  pnl: number;
  r: number | null;
  holdMs: number;
  notional: number;
  setup: string;
  stopWidened: boolean;
  hasStopHistory: boolean;
}

export type FindingStatus = "found" | "not_found" | "insufficient";

export interface Finding {
  pattern: PatternId;
  status: FindingStatus;
  sampleSize: number;
  evidence: string[];
  facts: Record<string, number | string>;
  summary: string;
}
