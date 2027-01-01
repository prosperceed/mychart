import type { Instrument, MarketSourceId, ProviderAvailability, ProviderChoice } from "../types/market";

const CURRENCIES = new Set(
  "USD EUR GBP JPY AUD NZD CAD CHF CNH CNY CZK DKK HKD HUF ILS MXN NOK PLN SEK SGD THB TRY ZAR INR KRW TWD BRL SAR AED".split(" "),
);
const METALS = new Set(["XAU", "XAG", "XPT", "XPD"]);

export const OANDA_ALIASES: Record<string, string> = { "WTI/USD": "WTICO_USD" };

type Routable = Pick<Instrument, "source" | "symbol">;

export function toOandaInstrument(symbol: string): string {
  return OANDA_ALIASES[symbol] ?? symbol.replace("/", "_");
}

export function isInterchangeable(item: Routable): boolean {
  if (item.source === "gateio") return false;
  if (item.symbol in OANDA_ALIASES) return item.source === "twelvedata";
  const [base, quote, extra] = item.symbol.split("/");
  if (!base || !quote || extra !== undefined || !CURRENCIES.has(quote)) return false;
  return CURRENCIES.has(base) || METALS.has(base);
}

type FxSource = "oanda" | "forexcom" | "twelvedata";

export function preferredSource(choice: ProviderChoice, available: ProviderAvailability): FxSource {
  if (choice === "oanda" || choice === "forexcom") return available[choice] ? choice : "twelvedata";
  if (choice === "auto") return available.oanda ? "oanda" : available.forexcom ? "forexcom" : "twelvedata";
  return "twelvedata";
}

export function routeSource(item: Routable, choice: ProviderChoice, available: ProviderAvailability): MarketSourceId {
  return isInterchangeable(item) ? preferredSource(choice, available) : item.source;
}

export function routeItem<T extends Routable>(item: T, choice: ProviderChoice, available: ProviderAvailability): T {
  const source = routeSource(item, choice, available);
  return source === item.source ? item : { ...item, source };
}
