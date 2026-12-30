import "server-only";
import { getServerEnv } from "@/lib/env";

const HOSTS = {
  practice: { rest: "https://api-fxpractice.oanda.com", stream: "https://stream-fxpractice.oanda.com" },
  live: { rest: "https://api-fxtrade.oanda.com", stream: "https://stream-fxtrade.oanda.com" },
} as const;

export interface OandaConfig {
  accountId: string;
  rest: string;
  stream: string;
  headers: Record<string, string>;
}

export function getOandaConfig(): OandaConfig | null {
  const env = getServerEnv();
  if (!env.OANDA_API_TOKEN || !env.OANDA_ACCOUNT_ID) return null;
  return {
    accountId: env.OANDA_ACCOUNT_ID,
    ...HOSTS[env.OANDA_ENVIRONMENT],
    headers: { authorization: `Bearer ${env.OANDA_API_TOKEN}`, "accept-datetime-format": "UNIX" },
  };
}

export function isOandaConfigured(): boolean {
  return getOandaConfig() !== null;
}
