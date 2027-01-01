import "server-only";
import { getServerEnv } from "@/lib/env";

export interface ForexComConfig {
  baseUrl: string;
  username: string;
  password: string;
  appKey: string;
}

export function getForexComConfig(): ForexComConfig | null {
  const env = getServerEnv();
  if (!env.FOREXCOM_USERNAME || !env.FOREXCOM_PASSWORD || !env.FOREXCOM_APP_KEY) return null;
  return {
    baseUrl: env.FOREXCOM_API_URL.replace(/\/+$/, ""),
    username: env.FOREXCOM_USERNAME,
    password: env.FOREXCOM_PASSWORD,
    appKey: env.FOREXCOM_APP_KEY,
  };
}

export function isForexComConfigured(): boolean {
  return getForexComConfig() !== null;
}
