import "server-only";
import { forexComAccountSchema, forexComMarketsSchema } from "../../schemas/forexcom.schema";
import type { AssetClass, Instrument } from "../../types/market";
import { MarketDataError } from "../market-error";
import { forexComGet } from "./forexcom-session";

const PAIR = /^[A-Z]{3}\/[A-Z]{3}$/;
const COMMODITY = /gold|silver|oil|crude|brent|gas|copper|platinum|palladium|xau|xag|corn|wheat|sugar|coffee|soy|cocoa|cotton/i;

const holder = globalThis as typeof globalThis & { forexComMarketIds?: Map<string, number>; forexComClientAccount?: Promise<number> | null };
const marketIds = (holder.forexComMarketIds ??= new Map());

export function toSymbol(name: string): string {
  return name.trim().replace(/\s+/g, "-").replace(/[^A-Za-z0-9./_-]/g, "").slice(0, 32);
}

function assetClassOf(name: string): AssetClass {
  if (PAIR.test(name)) return "forex";
  return COMMODITY.test(name) ? "commodities" : "indices";
}

function precisionOf(name: string): number {
  if (!PAIR.test(name)) return 2;
  return name.includes("JPY") ? 3 : 5;
}

function clientAccountId(): Promise<number> {
  holder.forexComClientAccount ??= forexComGet("/TradingAPI/useraccount/ClientAndTradingAccount")
    .then((body) => {
      const parsed = forexComAccountSchema.safeParse(body);
      if (!parsed.success) throw new MarketDataError("FOREX.com did not return the account details.", 502);
      return parsed.data.ClientAccountId;
    })
    .catch((error: unknown) => {
      holder.forexComClientAccount = null;
      throw error;
    });
  return holder.forexComClientAccount;
}

export async function searchForexCom(query: string, maxResults: number): Promise<Array<{ MarketId: number; Name: string }>> {
  const params = new URLSearchParams({
    searchByMarketName: "true",
    searchByMarketCode: "true",
    cfdProductType: "true",
    spreadProductType: "false",
    binaryProductType: "false",
    includeOptions: "false",
    query,
    maxResults: String(maxResults),
    ClientAccountId: String(await clientAccountId()),
  });
  const parsed = forexComMarketsSchema.safeParse(await forexComGet("/TradingAPI/market/search", params));
  if (!parsed.success) throw new MarketDataError("FOREX.com search returned an unexpected response.", 502);
  parsed.data.Markets.forEach((market) => marketIds.set(toSymbol(market.Name).toUpperCase(), market.MarketId));
  return parsed.data.Markets;
}

export async function marketIdFor(symbol: string): Promise<number> {
  const key = symbol.toUpperCase();
  const known = marketIds.get(key);
  if (known) return known;
  await searchForexCom(symbol.replace(/-/g, " "), 50);
  const found = marketIds.get(key);
  if (!found) throw new MarketDataError(`FOREX.com has no market called ${symbol}.`, 404);
  return found;
}

export async function fetchForexComInstruments(query: string): Promise<Instrument[]> {
  const markets = await searchForexCom(query, 30);
  return markets.map((market) => ({
    symbol: toSymbol(market.Name),
    name: market.Name,
    assetClass: assetClassOf(market.Name),
    source: "forexcom",
    exchange: "FOREX.com",
    pricePrecision: precisionOf(market.Name),
  }));
}
