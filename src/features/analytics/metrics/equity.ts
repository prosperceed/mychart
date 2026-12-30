import Decimal from "decimal.js";
import type { TradingAccount } from "../../trades/types/trade";
import type { FxTable } from "../fx/fx-table";
import type { TradeResult } from "./trade-result";

export interface EquityPoint {
  time: number;
  equity: Decimal;
  performance: Decimal;
}

export interface EquityReport {
  points: EquityPoint[];
  deposits: Decimal;
  withdrawals: Decimal;
  maxDrawdown: Decimal;
  maxDrawdownPercent: Decimal | null;
  roi: Decimal | null;
  unconvertedCashflows: number;
}

type Event = { time: number; pnl: Decimal; cash: Decimal };

export function buildEquity(account: TradingAccount, results: TradeResult[], fx: FxTable): EquityReport {
  const start = new Decimal(account.initialBalance);
  let deposits = new Decimal(0);
  let withdrawals = new Decimal(0);
  let unconvertedCashflows = 0;
  const events: Event[] = [];

  for (const flow of account.cashflows) {
    const amount = fx.convert(new Decimal(flow.amount), flow.currency, account.baseCurrency, flow.occurredAt);
    if (!amount) {
      unconvertedCashflows += 1;
      continue;
    }
    if (flow.type === "deposit") deposits = deposits.plus(amount);
    else withdrawals = withdrawals.plus(amount);
    events.push({ time: flow.occurredAt, pnl: new Decimal(0), cash: flow.type === "deposit" ? amount : amount.neg() });
  }
  for (const result of results) {
    if (result.status === "closed" && result.closedAt !== null && result.netPnlBase) {
      events.push({ time: result.closedAt, pnl: result.netPnlBase, cash: new Decimal(0) });
    }
  }
  events.sort((a, b) => a.time - b.time);

  let equity = start;
  let performance = start;
  let peak = start;
  let maxDrawdown = new Decimal(0);
  let maxDrawdownPercent: Decimal | null = null;
  const points: EquityPoint[] = events.length > 0 ? [{ time: Math.min(account.createdAt, events[0].time), equity: start, performance: start }] : [];
  for (const event of events) {
    equity = equity.plus(event.pnl).plus(event.cash);
    performance = performance.plus(event.pnl);
    points.push({ time: event.time, equity, performance });
    peak = Decimal.max(peak, performance);
    const drawdown = peak.minus(performance);
    if (drawdown.gt(maxDrawdown)) {
      maxDrawdown = drawdown;
      maxDrawdownPercent = peak.gt(0) ? drawdown.div(peak) : null;
    }
  }

  const capital = start.plus(deposits).minus(withdrawals);
  const totalPnl = performance.minus(start);
  return {
    points,
    deposits,
    withdrawals,
    maxDrawdown,
    maxDrawdownPercent,
    roi: capital.gt(0) ? totalPnl.div(capital) : null,
    unconvertedCashflows,
  };
}
