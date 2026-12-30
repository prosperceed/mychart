import type { Trade } from "../types/trade";

export function fingerprint(trade: Trade): string {
  if (trade.externalId) return `id:${trade.externalId}`;
  const first = [...trade.fills].sort((a, b) => a.executedAt - b.executedAt)[0];
  if (first?.externalId) return `fill:${first.externalId}`;
  return [trade.symbol, trade.side, first?.executedAt, first?.quantity, first?.price].join("|");
}

export function splitDuplicates(incoming: Trade[], existing: Trade[]) {
  const seen = new Set(existing.map(fingerprint));
  const fresh: Trade[] = [];
  const duplicates: Trade[] = [];
  for (const trade of incoming) {
    const key = fingerprint(trade);
    if (seen.has(key)) {
      duplicates.push(trade);
    } else {
      seen.add(key);
      fresh.push(trade);
    }
  }
  return { fresh, duplicates };
}
