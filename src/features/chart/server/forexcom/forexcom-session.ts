import "server-only";
import { forexComErrorSchema, forexComSessionSchema } from "../../schemas/forexcom.schema";
import { MarketDataError } from "../market-error";
import { getForexComConfig, type ForexComConfig } from "./forexcom-config";

const TIMEOUT_MS = 10_000;
const SESSION_MAX_AGE_MS = 20 * 60_000;

interface SessionState {
  token: string;
  createdAt: number;
}

const holder = globalThis as typeof globalThis & { forexComSession?: SessionState | null; forexComLogin?: Promise<string> | null };

function requireConfig(): ForexComConfig {
  const config = getForexComConfig();
  if (!config) throw new MarketDataError("FOREX.com is not set up on this server. Choose another provider in chart settings.", 503);
  return config;
}

async function logIn(config: ForexComConfig): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}/v2/Session`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ UserName: config.username, Password: config.password, AppKey: config.appKey, AppVersion: "mychart", AppComments: "" }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new MarketDataError("FOREX.com did not respond.", 504);
  }
  const body: unknown = await response.json().catch(() => null);
  const parsed = forexComSessionSchema.safeParse(body);
  if (!response.ok || !parsed.success || !parsed.data.Session) {
    if (parsed.success && parsed.data.Is2FAEnabled) throw new MarketDataError("FOREX.com asks for two-factor sign-in. Use an API user without it.", 502);
    if (parsed.success && parsed.data.PasswordChangeRequired) throw new MarketDataError("FOREX.com wants the password changed before the API can sign in.", 502);
    throw new MarketDataError("FOREX.com rejected the sign-in. Check FOREXCOM_USERNAME, FOREXCOM_PASSWORD and FOREXCOM_APP_KEY.", 502);
  }
  return parsed.data.Session;
}

async function sessionToken(config: ForexComConfig): Promise<string> {
  const current = holder.forexComSession;
  if (current && Date.now() - current.createdAt < SESSION_MAX_AGE_MS) return current.token;
  holder.forexComLogin ??= logIn(config)
    .then((token) => {
      holder.forexComSession = { token, createdAt: Date.now() };
      return token;
    })
    .finally(() => {
      holder.forexComLogin = null;
    });
  return holder.forexComLogin;
}

async function send(config: ForexComConfig, path: string, params: URLSearchParams, token: string) {
  try {
    const response = await fetch(`${config.baseUrl}${path}?${params}`, {
      headers: { accept: "application/json", UserName: config.username, Session: token },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return { status: response.status, body: (await response.json().catch(() => null)) as unknown };
  } catch {
    throw new MarketDataError("FOREX.com did not respond.", 504);
  }
}

export async function forexComGet(path: string, params: URLSearchParams = new URLSearchParams()): Promise<unknown> {
  const config = requireConfig();
  let result = await send(config, path, params, await sessionToken(config));
  const error = forexComErrorSchema.safeParse(result.body);
  if (result.status === 401 || (error.success && error.data.HttpStatus === 401)) {
    holder.forexComSession = null;
    result = await send(config, path, params, await sessionToken(config));
  }
  if (result.status === 429) throw new MarketDataError("FOREX.com is limiting requests. Try again in a minute.", 429);
  if (result.status >= 500) throw new MarketDataError("FOREX.com is unavailable right now.", 502);
  return result.body;
}
