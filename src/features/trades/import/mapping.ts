export type ImportMode = "trades" | "fills";

export interface ImportField {
  key: string;
  label: string;
  required: boolean;
  aliases: string[];
}

const field = (key: string, label: string, required: boolean, aliases: string[]): ImportField => ({
  key,
  label,
  required,
  aliases: [key.toLowerCase(), ...aliases],
});

const SHARED = [
  field("symbol", "Symbol", true, ["ticker", "instrument", "pair", "market", "asset", "contract"]),
  field("quantity", "Quantity", true, ["qty", "size", "amount", "volume", "units", "lots", "filled", "shares"]),
  field("fee", "Fee", false, ["fees", "commission", "commissions", "trading fee", "cost"]),
  field("feeCurrency", "Fee currency", false, ["fee currency", "fee coin", "commission currency", "fee asset"]),
  field("currency", "Quote currency", false, ["quote", "quote currency", "ccy", "settlement currency"]),
  field("externalId", "Trade or order ID", false, ["id", "trade id", "order id", "orderid", "tradeid", "ticket", "deal", "execution id"]),
];

export const IMPORT_FIELDS: Record<ImportMode, ImportField[]> = {
  trades: [
    ...SHARED.slice(0, 2),
    field("side", "Side", true, ["direction", "type", "position", "long/short", "buy/sell"]),
    field("entryPrice", "Entry price", true, ["entry", "open price", "open", "avg entry", "buy price", "price in"]),
    field("entryTime", "Entry time", true, ["open time", "opened", "entry date", "open date", "date", "time"]),
    field("exitPrice", "Exit price", false, ["exit", "close price", "close", "avg exit", "sell price", "price out"]),
    field("exitTime", "Exit time", false, ["close time", "closed", "exit date", "close date"]),
    field("stopLoss", "Stop loss", false, ["stop", "sl", "stop price"]),
    field("setup", "Setup", false, ["strategy", "tag", "playbook"]),
    ...SHARED.slice(2),
  ],
  fills: [
    ...SHARED.slice(0, 2),
    field("action", "Buy or sell", true, ["side", "direction", "type", "buy/sell"]),
    field("price", "Price", true, ["fill price", "avg price", "execution price", "rate"]),
    field("time", "Time", true, ["date", "datetime", "executed", "execution time", "timestamp", "filled at", "created"]),
    ...SHARED.slice(2),
  ],
};

export type ColumnMapping = Record<string, string | null>;

const simplify = (value: string) => value.toLowerCase().replace(/[^a-z0-9/]+/g, " ").trim();

export function guessMapping(headers: string[], mode: ImportMode): ColumnMapping {
  const used = new Set<string>();
  const mapping: ColumnMapping = {};
  for (const item of IMPORT_FIELDS[mode]) {
    const match = headers.find((header) => !used.has(header) && item.aliases.includes(simplify(header)));
    mapping[item.key] = match ?? null;
    if (match) used.add(match);
  }
  return mapping;
}

export function missingRequired(mapping: ColumnMapping, mode: ImportMode): ImportField[] {
  return IMPORT_FIELDS[mode].filter((item) => item.required && !mapping[item.key]);
}
