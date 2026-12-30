import "server-only";
import { ApiError } from "./api-error";

async function fetchWithRetry(url: string, timeoutMs: number, attempts = 2): Promise<Response> {
  try {
    return await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { accept: "application/json" },
    });
  } catch {
    if (attempts > 1) return fetchWithRetry(url, timeoutMs, attempts - 1);
    throw new ApiError("The data source did not respond.", 504);
  }
}

export async function fetchJson(url: string, timeoutMs = 8_000): Promise<unknown> {
  const response = await fetchWithRetry(url, timeoutMs);
  if (response.status === 429) {
    throw new ApiError("The data source is limiting requests. Try again in a minute.", 429);
  }
  if (!response.ok && response.status >= 500) {
    throw new ApiError("The data source is unavailable.", 502);
  }
  return response.json();
}
