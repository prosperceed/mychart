import { tradeSchema } from "../schemas/trade.schema";
import type { Fill, Trade } from "../types/trade";
import { groupFills, type SymbolFill } from "./group-fills";
import type { ColumnMapping, ImportMode } from "./mapping";
import {
  normaliseSymbol,
  parseAction,
  parseAmount,
  parseCurrency,
  parseSide,
  parseTime,
  quoteCurrency,
} from "./values";

export interface ImportContext {
  accountId: string;
  timezone: "utc" | "local";
  defaultCurrency: string | null;
}

export interface RowError {
  row: number;
  message: string;
}

type Row = Record<string, string>;

const reader = (row: Row, mapping: ColumnMapping) => (key: string) => {
  const column = mapping[key];
  return column ? row[column]?.trim() || undefined : undefined;
};

function baseTrade(context: ImportContext, symbol: string, currency: string): Omit<Trade, "side" | "fills"> {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    accountId: context.accountId,
    symbol,
    currency,
    source: "csv",
    setup: "",
    tags: [],
    leverage: "1",
    note: "",
    createdAt: now,
    updatedAt: now,
  };
}

function fill(action: Fill["action"], quantity: string, price: string, executedAt: number, fee: string, feeCurrency: string): Fill {
  return { id: crypto.randomUUID(), action, quantity, price, fee, feeCurrency, executedAt };
}

function tradeRow(get: (key: string) => string | undefined, context: ImportContext): Trade | string {
  const symbolRaw = get("symbol");
  const side = parseSide(get("side"));
  const quantity = parseAmount(get("quantity"));
  const entryPrice = parseAmount(get("entryPrice"));
  const entryTime = parseTime(get("entryTime"), context.timezone);
  if (!symbolRaw) return "Symbol is empty";
  if (!side) return `Side "${get("side") ?? ""}" is not buy, sell, long or short`;
  if (!quantity || !entryPrice) return "Quantity or entry price is not a number above zero";
  if (entryTime === null) return `Entry time "${get("entryTime") ?? ""}" is not a date we can read`;
  const symbol = normaliseSymbol(symbolRaw);
  const currency = parseCurrency(get("currency")) ?? context.defaultCurrency ?? quoteCurrency(symbol);
  const fee = parseAmount(get("fee"), { allowZero: true }) ?? "0";
  const feeCurrency = parseCurrency(get("feeCurrency")) ?? currency;
  const exitPrice = parseAmount(get("exitPrice"));
  const exitTime = parseTime(get("exitTime"), context.timezone);
  if ((exitPrice === null) !== (exitTime === null)) return "Exit price and exit time must both be filled in, or both left empty";
  const [open, close] = side === "long" ? (["buy", "sell"] as const) : (["sell", "buy"] as const);
  const fills = [fill(open, quantity, entryPrice, entryTime, exitPrice ? "0" : fee, feeCurrency)];
  if (exitPrice && exitTime !== null) fills.push(fill(close, quantity, exitPrice, exitTime, fee, feeCurrency));
  return {
    ...baseTrade(context, symbol, currency),
    side,
    fills,
    externalId: get("externalId"),
    setup: get("setup") ?? "",
    stopLoss: parseAmount(get("stopLoss")) ?? undefined,
  };
}

function fillRow(get: (key: string) => string | undefined, context: ImportContext): SymbolFill | string {
  const symbolRaw = get("symbol");
  const action = parseAction(get("action"));
  const quantity = parseAmount(get("quantity"));
  const price = parseAmount(get("price"));
  const time = parseTime(get("time"), context.timezone);
  if (!symbolRaw) return "Symbol is empty";
  if (!action) return `"${get("action") ?? ""}" is not buy or sell`;
  if (!quantity || !price) return "Quantity or price is not a number above zero";
  if (time === null) return `Time "${get("time") ?? ""}" is not a date we can read`;
  const symbol = normaliseSymbol(symbolRaw);
  const currency = parseCurrency(get("currency")) ?? context.defaultCurrency ?? quoteCurrency(symbol);
  return {
    ...fill(action, quantity, price, time, parseAmount(get("fee"), { allowZero: true }) ?? "0", parseCurrency(get("feeCurrency")) ?? currency),
    externalId: get("externalId"),
    symbol,
    currency,
  };
}

export function rowsToTrades(mode: ImportMode, rows: Row[], mapping: ColumnMapping, context: ImportContext) {
  const errors: RowError[] = [];
  const candidates: Trade[] = [];
  const fills: SymbolFill[] = [];
  rows.forEach((row, index) => {
    const get = reader(row, mapping);
    const result = mode === "trades" ? tradeRow(get, context) : fillRow(get, context);
    if (typeof result === "string") errors.push({ row: index + 2, message: result });
    else if ("fills" in result) candidates.push(result);
    else fills.push(result);
  });
  for (const group of groupFills(fills)) {
    candidates.push({ ...baseTrade(context, group.symbol, group.currency), side: group.side, fills: group.fills });
  }
  const trades = candidates.filter((trade) => {
    const parsed = tradeSchema.safeParse(trade);
    if (!parsed.success) errors.push({ row: 0, message: `${trade.symbol}: ${parsed.error.issues[0]?.message ?? "Invalid trade"}` });
    return parsed.success;
  });
  return { trades, errors };
}
