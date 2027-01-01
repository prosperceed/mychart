import type { Instrument } from "../types/market";
import { isInterchangeable } from "./provider-routing";

interface Session {
  timeZone: string;
  open: number;
  close: number;
}

const GRACE_MINUTES = 15;
const NEW_YORK = "America/New_York";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const EXCHANGES: Record<string, Session> = {
  NYSE: { timeZone: NEW_YORK, open: 570, close: 960 },
  NASDAQ: { timeZone: NEW_YORK, open: 570, close: 960 },
  "NYSE ARCA": { timeZone: NEW_YORK, open: 570, close: 960 },
  CBOE: { timeZone: NEW_YORK, open: 570, close: 960 },
  XETR: { timeZone: "Europe/Berlin", open: 540, close: 1050 },
  LSE: { timeZone: "Europe/London", open: 480, close: 990 },
  Euronext: { timeZone: "Europe/Paris", open: 540, close: 1050 },
  JPX: { timeZone: "Asia/Tokyo", open: 540, close: 930 },
  TSX: { timeZone: "America/Toronto", open: 570, close: 960 },
  HKEX: { timeZone: "Asia/Hong_Kong", open: 570, close: 960 },
  NSE: { timeZone: "Asia/Kolkata", open: 555, close: 930 },
};

function localTime(now: number, timeZone: string): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { day: WEEKDAYS.indexOf(get("weekday")), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

function roundTheClockWeek(now: number): boolean {
  const { day, minutes } = localTime(now, NEW_YORK);
  if (day === 6) return false;
  if (day === 5) return minutes < 17 * 60 + GRACE_MINUTES;
  if (day === 0) return minutes >= 17 * 60;
  return true;
}

type MarketItem = Pick<Instrument, "source" | "symbol"> & Partial<Pick<Instrument, "assetClass" | "exchange">>;

export function isMarketOpen(item: MarketItem, now = Date.now()): boolean {
  if (item.source === "gateio" || item.assetClass === "crypto") return true;
  if (item.source === "oanda" || item.source === "forexcom" || isInterchangeable(item) || item.assetClass === "forex" || item.assetClass === "commodities") {
    return roundTheClockWeek(now);
  }
  if (!item.assetClass) return true;
  const session = EXCHANGES[item.exchange ?? ""] ?? EXCHANGES.NYSE;
  const { day, minutes } = localTime(now, session.timeZone);
  return day >= 1 && day <= 5 && minutes >= session.open && minutes < session.close + GRACE_MINUTES;
}
