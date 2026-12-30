export type TradeSide = "long" | "short";
export type FillAction = "buy" | "sell";
export type TradeSource = "manual" | "csv" | "broker";

export interface Fill {
  id: string;
  action: FillAction;
  quantity: string;
  price: string;
  fee: string;
  feeCurrency: string;
  executedAt: number;
  externalId?: string;
}

export interface StopChange {
  at: number;
  from: string | null;
  to: string | null;
}

export interface Trade {
  id: string;
  accountId: string;
  symbol: string;
  side: TradeSide;
  currency: string;
  source: TradeSource;
  externalId?: string;
  drawingId?: string;
  setup: string;
  tags: string[];
  leverage: string;
  stopLoss?: string;
  takeProfit?: string;
  riskAmount?: string;
  stopChanges?: StopChange[];
  note: string;
  fills: Fill[];
  createdAt: number;
  updatedAt: number;
}

export interface Cashflow {
  id: string;
  type: "deposit" | "withdrawal";
  amount: string;
  currency: string;
  occurredAt: number;
  note: string;
}

export interface TradingAccount {
  id: string;
  name: string;
  baseCurrency: string;
  initialBalance: string;
  stablecoinsAsUsd: boolean;
  cashflows: Cashflow[];
  createdAt: number;
}

export interface TradesRepository {
  listAccounts(): Promise<TradingAccount[]>;
  saveAccount(account: TradingAccount): Promise<void>;
  listTrades(): Promise<Trade[]>;
  saveTrades(trades: Trade[]): Promise<void>;
  deleteTrade(id: string): Promise<void>;
}
