import type Decimal from "decimal.js";

const PRICE_DIGITS = 8;

export function formatMoney(value: Decimal | null, currency: string, { signed = false } = {}): string {
  if (!value) return "—";
  const number = value.toNumber();
  const digits = Math.abs(number) >= 1 || number === 0 ? 2 : 4;
  const text = Math.abs(number).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const sign = number < 0 ? "−" : signed && number > 0 ? "+" : "";
  return `${sign}${text} ${currency}`;
}

export function formatPercent(value: Decimal | null, { signed = false } = {}): string {
  if (!value) return "—";
  const number = value.toNumber() * 100;
  const sign = number < 0 ? "−" : signed && number > 0 ? "+" : "";
  return `${sign}${Math.abs(number).toFixed(1)}%`;
}

export function formatRatio(value: Decimal | null, suffix = ""): string {
  if (!value) return "—";
  return `${value.toNumber().toFixed(2)}${suffix}`;
}

export function formatPrice(value: Decimal | string | null): string {
  if (value === null) return "—";
  const number = typeof value === "string" ? Number(value) : value.toNumber();
  return number.toLocaleString("en-US", { maximumFractionDigits: PRICE_DIGITS });
}

export function formatDuration(ms: number | null): string {
  if (ms === null) return "Open";
  const minutes = Math.round(ms / 60_000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

export function toneOf(value: Decimal | null): "up" | "down" | "flat" {
  if (!value || value.isZero()) return "flat";
  return value.gt(0) ? "up" : "down";
}
