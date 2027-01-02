export function chartTitle(symbol: string, price: number | null, precision: number): string {
  if (price === null) return `${symbol} · Mychart`;
  const formatted = price.toLocaleString("en-US", { minimumFractionDigits: precision, maximumFractionDigits: precision });
  return `${symbol} ${formatted} · Mychart`;
}
