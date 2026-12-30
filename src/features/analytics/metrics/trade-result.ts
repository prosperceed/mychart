import Decimal from "decimal.js";
import type { Trade } from "../../trades/types/trade";
import type { FxTable } from "../fx/fx-table";

export interface TradeResult {
  trade: Trade;
  status: "open" | "closed";
  openedAt: number;
  closedAt: number | null;
  openedQuantity: Decimal;
  openQuantity: Decimal;
  averageEntry: Decimal;
  averageExit: Decimal | null;
  realizedPnl: Decimal;
  fees: Decimal | null;
  netPnl: Decimal | null;
  netPnlBase: Decimal | null;
  risk: Decimal | null;
  rMultiple: Decimal | null;
  roi: Decimal | null;
  holdMs: number | null;
}

export const baseAsset = (symbol: string) => symbol.split("/")[0]?.toUpperCase() ?? symbol;

export function tradeResult(trade: Trade, fx: FxTable, baseCurrency: string): TradeResult {
  const fills = [...trade.fills].sort((a, b) => a.executedAt - b.executedAt);
  const opening = trade.side === "long" ? "buy" : "sell";
  const direction = trade.side === "long" ? 1 : -1;
  let position = new Decimal(0);
  let averageCost = new Decimal(0);
  let opened = new Decimal(0);
  let openedValue = new Decimal(0);
  let closed = new Decimal(0);
  let closedValue = new Decimal(0);
  let realized = new Decimal(0);
  let fees: Decimal | null = new Decimal(0);

  for (const fill of fills) {
    const quantity = new Decimal(fill.quantity);
    const price = new Decimal(fill.price);
    if (fill.action === opening) {
      averageCost = averageCost.mul(position).plus(price.mul(quantity)).div(position.plus(quantity));
      position = position.plus(quantity);
      opened = opened.plus(quantity);
      openedValue = openedValue.plus(price.mul(quantity));
    } else {
      realized = realized.plus(price.minus(averageCost).mul(quantity).mul(direction));
      position = position.minus(quantity);
      closed = closed.plus(quantity);
      closedValue = closedValue.plus(price.mul(quantity));
    }
    const fee = new Decimal(fill.fee);
    const feeInQuote = fee.isZero()
      ? fee
      : fill.feeCurrency === baseAsset(trade.symbol) && fill.feeCurrency !== trade.currency
        ? fee.mul(price)
        : fx.convert(fee, fill.feeCurrency, trade.currency, fill.executedAt);
    fees = fees && feeInQuote ? fees.plus(feeInQuote) : null;
  }

  const status = position.isZero() ? "closed" : "open";
  const openedAt = fills[0]?.executedAt ?? trade.createdAt;
  const closedAt = status === "closed" ? (fills.at(-1)?.executedAt ?? null) : null;
  const averageEntry = opened.isZero() ? new Decimal(0) : openedValue.div(opened);
  const netPnl = fees ? realized.minus(fees) : null;
  const risk = trade.riskAmount
    ? new Decimal(trade.riskAmount)
    : trade.stopLoss
      ? averageEntry.minus(trade.stopLoss).abs().mul(opened)
      : null;
  const margin = averageEntry.mul(opened).div(trade.leverage);

  return {
    trade,
    status,
    openedAt,
    closedAt,
    openedQuantity: opened,
    openQuantity: position,
    averageEntry,
    averageExit: closed.isZero() ? null : closedValue.div(closed),
    realizedPnl: realized,
    fees,
    netPnl,
    netPnlBase: netPnl && closedAt !== null ? fx.convert(netPnl, trade.currency, baseCurrency, closedAt) : null,
    risk,
    rMultiple: netPnl && risk && !risk.isZero() ? netPnl.div(risk) : null,
    roi: netPnl && !margin.isZero() ? netPnl.div(margin) : null,
    holdMs: closedAt === null ? null : closedAt - openedAt,
  };
}
