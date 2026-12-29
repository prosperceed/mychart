import { config } from "dotenv";
import { getDb } from "./index";
import {
  profiles,
  tags,
  tradeFills,
  trades,
  tradingAccounts,
} from "./schema";

config({ path: ".env.local" });

const TEST_PROFILE = {
  authUserId: "test_seed_trader_001",
  email: "test-trader@mychart.local",
  displayName: "[TEST DATA] Demo Trader",
  role: "trader" as const,
  status: "active" as const,
  tradingRules: [
    { id: "r1", label: "Max 1% risk per trade", category: "risk" as const },
    { id: "r2", label: "No trades outside plan window", category: "timing" as const },
  ],
};

async function runSeed() {
  const databaseUrl = process.env.DATABASE_URL ?? "";
  if (!databaseUrl || databaseUrl.includes("ep-mock-000000")) {
    console.log(
      "[TEST DATA] Skipping database seed because DATABASE_URL is pointing at the local mock Neon host.",
    );
    return;
  }

  const db = getDb();

  const [profile] = await db
    .insert(profiles)
    .values(TEST_PROFILE)
    .onConflictDoNothing({ target: profiles.authUserId })
    .returning();

  if (!profile) {
    console.log("[TEST DATA] Seed profile already exists.");
    return;
  }

  const [account] = await db
    .insert(tradingAccounts)
    .values({
      profileId: profile.id,
      name: "[TEST DATA] Paper Account (USD)",
      broker: "TEST_SEED",
      baseCurrency: "USD",
      initialBalance: "10000.00000000",
      isTestData: true,
    })
    .returning();

  const [trade] = await db
    .insert(trades)
    .values({
      profileId: profile.id,
      accountId: account.id,
      symbol: "BTCUSDT",
      side: "long",
      status: "closed",
      source: "manual",
      currency: "USD",
      setup: "[TEST DATA] Breakout retest",
      leverage: "1.0000",
      initialRiskAmount: "100.00000000",
      openedAt: new Date("2026-01-10T10:00:00.000Z"),
      closedAt: new Date("2026-01-10T16:30:00.000Z"),
      isTestData: true,
    })
    .returning();

  await db.insert(tradeFills).values([
    {
      tradeId: trade.id,
      profileId: profile.id,
      side: "long",
      quantity: "0.0500000000",
      price: "90000.00000000",
      fee: "2.25000000",
      feeCurrency: "USD",
      executedAt: new Date("2026-01-10T10:00:00.000Z"),
    },
    {
      tradeId: trade.id,
      profileId: profile.id,
      side: "short",
      quantity: "0.0500000000",
      price: "92400.00000000",
      fee: "2.31000000",
      feeCurrency: "USD",
      executedAt: new Date("2026-01-10T16:30:00.000Z"),
    },
  ]);

  await db.insert(tags).values({
    profileId: profile.id,
    name: "test-data",
    color: "#4e9a57",
  });

  console.log("[TEST DATA] Seed complete.");
}

runSeed().catch((err: unknown) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
