import { z } from "zod";

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  NEON_AUTH_BASE_URL: z.url("NEON_AUTH_BASE_URL must be a valid URL"),
  NEON_AUTH_COOKIE_SECRET: z
    .string()
    .min(32, "NEON_AUTH_COOKIE_SECRET must be at least 32 characters"),
  GROQ_API_KEY: z.string().min(1, "GROQ_API_KEY is required"),
  AI_MODEL_REVIEW: z.string().min(1).default("openai/gpt-oss-120b"),
  AI_MODEL_LIGHT: z.string().min(1).default("openai/gpt-oss-20b"),
  AI_DAILY_REPORT_LIMIT: z.coerce.number().int().min(0).default(10),
  AI_DAILY_CHAT_LIMIT: z.coerce.number().int().min(0).default(40),
  AI_REPORT_TIMEOUT_MS: z.coerce.number().int().min(1000).default(30_000),
  AI_CHAT_TIMEOUT_MS: z.coerce.number().int().min(1000).default(60_000),
  AI_DAILY_MARKET_LIMIT: z.coerce.number().int().min(0).default(10),
  AI_MARKET_TIMEOUT_MS: z.coerce.number().int().min(1000).default(90_000),
  TWELVE_DATA_API_KEY: z.string().min(1, "TWELVE_DATA_API_KEY is required"),
  TWELVE_DATA_CREDITS_PER_MINUTE: z.coerce.number().int().positive().default(8),
  TWELVE_DATA_CREDITS_PER_DAY: z.coerce.number().int().positive().default(800),
  OANDA_API_TOKEN: optional(z.string().min(20, "OANDA_API_TOKEN looks too short")),
  OANDA_ACCOUNT_ID: optional(z.string().regex(/^[0-9-]{5,40}$/, "OANDA_ACCOUNT_ID looks like 101-004-1234567-001")),
  OANDA_ENVIRONMENT: z.enum(["practice", "live"]).default("practice"),
  FOREXCOM_USERNAME: optional(z.string().min(6, "FOREXCOM_USERNAME must be 6 to 20 characters").max(20)),
  FOREXCOM_PASSWORD: optional(z.string().min(6, "FOREXCOM_PASSWORD must be 6 to 20 characters").max(20)),
  FOREXCOM_APP_KEY: optional(z.string().min(1)),
  FOREXCOM_API_URL: z.url().default("https://ciapi.cityindex.com"),
}).refine((env) => Boolean(env.OANDA_API_TOKEN) === Boolean(env.OANDA_ACCOUNT_ID), {
  message: "Set both OANDA_API_TOKEN and OANDA_ACCOUNT_ID, or neither",
  path: ["OANDA_ACCOUNT_ID"],
}).refine((env) => new Set([Boolean(env.FOREXCOM_USERNAME), Boolean(env.FOREXCOM_PASSWORD), Boolean(env.FOREXCOM_APP_KEY)]).size === 1, {
  message: "Set FOREXCOM_USERNAME, FOREXCOM_PASSWORD and FOREXCOM_APP_KEY together, or none of them",
  path: ["FOREXCOM_APP_KEY"],
});

const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url("NEXT_PUBLIC_APP_URL must be a valid URL"),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().min(1),
  NEXT_PUBLIC_POSTHOG_HOST: z.url("NEXT_PUBLIC_POSTHOG_HOST must be a valid URL"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type ClientEnv = z.infer<typeof clientEnvSchema>;

let cachedServerEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv cannot be called in the browser");
  }
  if (cachedServerEnv) {
    return cachedServerEnv;
  }

  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = z.prettifyError(parsed.error);
    throw new Error(`Invalid server environment variables:\n${details}`);
  }

  cachedServerEnv = parsed.data;
  return cachedServerEnv;
}

export function getClientEnv(): ClientEnv {
  const parsed = clientEnvSchema.safeParse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  });

  if (!parsed.success) {
    const details = z.prettifyError(parsed.error);
    throw new Error(`Invalid client environment variables:\n${details}`);
  }

  return parsed.data;
}
