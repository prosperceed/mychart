import type { Period } from "klinecharts";
import type { Timeframe } from "../types/market";

const minute = (span: number): Period => ({ type: "minute", span });
const hour = (span: number): Period => ({ type: "hour", span });

export const PERIODS: Record<Timeframe, Period> = {
  "1m": minute(1),
  "2m": minute(2),
  "3m": minute(3),
  "5m": minute(5),
  "10m": minute(10),
  "15m": minute(15),
  "30m": minute(30),
  "45m": minute(45),
  "1h": hour(1),
  "2h": hour(2),
  "3h": hour(3),
  "4h": hour(4),
  "6h": hour(6),
  "8h": hour(8),
  "12h": hour(12),
  "1d": { type: "day", span: 1 },
  "3d": { type: "day", span: 3 },
  "1w": { type: "week", span: 1 },
  "1M": { type: "month", span: 1 },
  "3M": { type: "month", span: 3 },
  "6M": { type: "month", span: 6 },
  "12M": { type: "year", span: 1 },
};
