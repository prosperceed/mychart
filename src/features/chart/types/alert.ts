import type { MarketSourceId } from "./market";

export type AlertCondition = "crossing" | "crossing_up" | "crossing_down";

export interface PriceAlert {
  id: string;
  source: MarketSourceId;
  symbol: string;
  price: number;
  condition: AlertCondition;
  message: string;
  active: boolean;
  createdAt: number;
  triggeredAt: number | null;
}

export const ALERT_CONDITION_LABELS: Record<AlertCondition, string> = {
  crossing: "Crossing",
  crossing_up: "Crossing up",
  crossing_down: "Crossing down",
};
