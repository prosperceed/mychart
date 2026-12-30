import Decimal from "decimal.js";
import type { Fill, TradeSide } from "../types/trade";

export interface SymbolFill extends Fill {
  symbol: string;
  currency: string;
}

export interface GroupedTrade {
  symbol: string;
  currency: string;
  side: TradeSide;
  fills: Fill[];
}

const share = (fill: SymbolFill, quantity: Decimal): SymbolFill => ({
  ...fill,
  id: crypto.randomUUID(),
  quantity: quantity.toString(),
  fee: new Decimal(fill.fee).mul(quantity).div(fill.quantity).toString(),
});

const strip = (fill: SymbolFill): Fill => ({
  id: fill.id,
  action: fill.action,
  quantity: fill.quantity,
  price: fill.price,
  fee: fill.fee,
  feeCurrency: fill.feeCurrency,
  executedAt: fill.executedAt,
  externalId: fill.externalId,
});

export function groupFills(fills: SymbolFill[]): GroupedTrade[] {
  const bySymbol = new Map<string, SymbolFill[]>();
  for (const fill of fills) bySymbol.set(fill.symbol, [...(bySymbol.get(fill.symbol) ?? []), fill]);

  const trades: GroupedTrade[] = [];
  for (const [symbol, list] of bySymbol) {
    let current: (GroupedTrade & { position: Decimal }) | null = null;
    const queue = [...list].sort((a, b) => a.executedAt - b.executedAt);
    while (queue.length > 0) {
      const fill = queue.shift() as SymbolFill;
      const quantity = new Decimal(fill.quantity);
      if (!current) {
        current = { symbol, currency: fill.currency, side: fill.action === "buy" ? "long" : "short", fills: [], position: new Decimal(0) };
      }
      const opening = current.side === "long" ? "buy" : "sell";
      if (fill.action === opening) {
        current.fills.push(strip(fill));
        current.position = current.position.plus(quantity);
        continue;
      }
      if (quantity.lte(current.position)) {
        current.fills.push(strip(fill));
        current.position = current.position.minus(quantity);
      } else {
        current.fills.push(strip(share(fill, current.position)));
        queue.unshift(share(fill, quantity.minus(current.position)));
        current.position = new Decimal(0);
      }
      if (current.position.isZero()) {
        trades.push({ symbol, currency: current.currency, side: current.side, fills: current.fills });
        current = null;
      }
    }
    if (current) trades.push({ symbol, currency: current.currency, side: current.side, fills: current.fills });
  }
  return trades;
}
