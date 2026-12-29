export class MarketDataError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "MarketDataError";
  }
}

async function fetchWithRetry(url: string, timeoutMs: number, attempts = 2): Promise<Response> {
  try {
    return await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { accept: "application/json" },
    });
  } catch {
    if (attempts > 1) return fetchWithRetry(url, timeoutMs, attempts - 1);
    throw new MarketDataError("The market data source did not respond.", 504);
  }
}

export async function fetchJson(url: string, timeoutMs = 8_000): Promise<unknown> {
  const response = await fetchWithRetry(url, timeoutMs);
  if (response.status === 429) {
    throw new MarketDataError("The market data source is rate limiting requests. Try again in a minute.", 429);
  }
  if (!response.ok && response.status >= 500) {
    throw new MarketDataError("The market data source is unavailable.", 502);
  }
  return response.json();
}

export type MarketResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; status: number };

export async function capture<T>(run: () => Promise<T>): Promise<MarketResult<T>> {
  try {
    return { ok: true, data: await run() };
  } catch (error) {
    if (error instanceof MarketDataError) {
      return { ok: false, message: error.message, status: error.status };
    }
    console.error("market data source failed", error);
    return { ok: false, message: "Market data is unavailable right now.", status: 502 };
  }
}

export function unwrap<T>(result: MarketResult<T>): T {
  if (result.ok) return result.data;
  throw new MarketDataError(result.message, result.status);
}
