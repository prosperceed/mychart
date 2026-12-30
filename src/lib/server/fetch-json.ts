import "server-only";
import { ApiError } from "./api-error";

async function fetchWithRetry(url: string, timeoutMs: number, headers: Record<string, string>, attempts = 2): Promise<Response> {
  try {
    return await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { accept: "application/json", ...headers },
    });
  } catch {
    if (attempts > 1) return fetchWithRetry(url, timeoutMs, headers, attempts - 1);
    throw new ApiError("The data source did not respond.", 504);
  }
}

export async function fetchJson(url: string, timeoutMs = 8_000, headers: Record<string, string> = {}): Promise<unknown> {
  const response = await fetchWithRetry(url, timeoutMs, headers);
  if (response.status === 429) {
    throw new ApiError("The data source is limiting requests. Try again in a minute.", 429);
  }
  if (!response.ok && response.status >= 500) {
    throw new ApiError("The data source is unavailable.", 502);
  }
  return response.json();
}
