import type { Instrument } from "../types/market";

export const normalizeQuery = (query: string) => query.trim().toUpperCase().replace("/", "");

export function matchesQuery(item: Instrument, normalized: string): boolean {
  return (
    item.symbol.toUpperCase().replace("/", "").includes(normalized) ||
    item.name.toUpperCase().includes(normalized)
  );
}
