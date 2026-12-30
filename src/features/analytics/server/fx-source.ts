import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { ApiError } from "@/lib/server/api-error";
import { capture, unwrap, type ApiResult } from "@/lib/server/api-result";
import { fetchJson } from "@/lib/server/fetch-json";
import type { RateSeries } from "../fx/fx-table";

const BASE_URL = "https://api.frankfurter.dev/v1";

const currenciesSchema = z.record(z.string(), z.string());
const seriesSchema = z.object({
  rates: z.record(z.string(), z.record(z.string(), z.number().positive())),
});

async function loadSupported(): Promise<string[]> {
  const parsed = currenciesSchema.safeParse(await fetchJson(`${BASE_URL}/currencies`));
  if (!parsed.success) throw new ApiError("Exchange rates are unavailable right now.", 502);
  return Object.keys(parsed.data);
}

async function supportedCurrencies(): Promise<ApiResult<string[]>> {
  "use cache";
  const result = await capture(loadSupported);
  if (result.ok) cacheLife("days");
  else cacheLife("seconds");
  return result;
}

async function rateSeries(from: string, symbols: string): Promise<ApiResult<Record<string, RateSeries>>> {
  "use cache";
  const result = await capture(() => loadSeries(from, symbols));
  if (result.ok) cacheLife("hours");
  else cacheLife("seconds");
  return result;
}

async function loadSeries(from: string, symbols: string): Promise<Record<string, RateSeries>> {
  const params = new URLSearchParams({ base: "USD", symbols });
  const parsed = seriesSchema.safeParse(await fetchJson(`${BASE_URL}/${from}..?${params}`, 15_000));
  if (!parsed.success) throw new ApiError("Exchange rates arrived in an unexpected format.", 502);
  const series: Record<string, RateSeries> = {};
  for (const day of Object.keys(parsed.data.rates).sort()) {
    for (const [code, rate] of Object.entries(parsed.data.rates[day])) {
      (series[code] ??= []).push([day, rate]);
    }
  }
  return series;
}

export async function getRates(currencies: string[], from: string) {
  const supported = new Set(unwrap(await supportedCurrencies()));
  const wanted = [...new Set(currencies)].filter((code) => code !== "USD" && supported.has(code)).sort();
  const unsupported = currencies.filter((code) => code !== "USD" && !supported.has(code));
  const rates = wanted.length > 0 ? unwrap(await rateSeries(from, wanted.join(","))) : {};
  return { rates, unsupported: [...new Set(unsupported)] };
}
