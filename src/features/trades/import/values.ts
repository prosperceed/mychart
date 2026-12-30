import Decimal from "decimal.js";
import type { FillAction, TradeSide } from "../types/trade";

export function parseAmount(raw: string | undefined, { allowZero = false } = {}): string | null {
  if (raw === undefined) return null;
  const cleaned = raw.replace(/[\s,$€£¥]/g, "").replace(/^\((.*)\)$/, "-$1");
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const value = new Decimal(cleaned).abs();
  if (!allowZero && value.isZero()) return null;
  return value.toString();
}

export function parseSide(raw: string | undefined): TradeSide | null {
  const value = raw?.trim().toLowerCase() ?? "";
  if (["long", "buy", "b", "bought"].includes(value)) return "long";
  if (["short", "sell", "s", "sold"].includes(value)) return "short";
  return null;
}

export function parseAction(raw: string | undefined): FillAction | null {
  const side = parseSide(raw);
  return side === "long" ? "buy" : side === "short" ? "sell" : null;
}

export function parseTime(raw: string | undefined, timezone: "utc" | "local"): number | null {
  const value = raw?.trim() ?? "";
  if (!value) return null;
  if (/^\d{13}$/.test(value)) return Number(value);
  if (/^\d{10}(\.\d+)?$/.test(value)) return Math.round(Number(value) * 1000);
  const normalised = value.replace(/\//g, "-").replace(" ", "T");
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(normalised);
  const isoLike = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?)?/.test(normalised);
  if (!isoLike) return null;
  const withTime = normalised.includes("T") ? normalised : `${normalised}T00:00:00`;
  const parsed = Date.parse(hasZone || timezone === "local" ? withTime : `${withTime}Z`);
  return Number.isNaN(parsed) ? null : parsed;
}

export function parseCurrency(raw: string | undefined): string | null {
  const value = raw?.trim().toUpperCase() ?? "";
  return /^[A-Z0-9]{2,10}$/.test(value) ? value : null;
}

export function quoteCurrency(symbol: string): string {
  const parts = symbol.toUpperCase().split(/[/\-_]/);
  return parts.length > 1 ? (parts.at(-1) ?? "USD") : "USD";
}

const QUOTES = ["USDT", "USDC", "USD", "EUR", "GBP", "JPY"];

export function normaliseSymbol(raw: string): string {
  const value = raw.trim().toUpperCase();
  if (value.includes("/")) return value;
  const pair = value.match(/^([A-Z0-9]+)[-_]([A-Z0-9]+)$/);
  if (pair) return `${pair[1]}/${pair[2]}`;
  const quote = QUOTES.find((code) => value.endsWith(code) && value.length - code.length >= 2);
  return quote ? `${value.slice(0, -quote.length)}/${quote}` : value;
}
