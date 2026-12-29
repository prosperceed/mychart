import { describe, expect, it } from "vitest";
import {
  createSessionToken,
  verifySessionToken,
} from "./session-token";

const TEST_SECRET = "test-secret-with-more-than-thirty-two-characters-1234";

describe("session-token", () => {
  it("verifies a valid signed session token", () => {
    const now = Date.now();
    const token = createSessionToken(
      {
        userId: "user_1",
        email: "trader@example.com",
        displayName: "Trader",
        role: "trader",
        issuedAt: now,
        expiresAt: now + 60_000,
        mode: "mock",
      },
      TEST_SECRET,
    );

    const result = verifySessionToken(token, TEST_SECRET);
    expect(result).not.toBeNull();
    expect(result?.email).toBe("trader@example.com");
    expect(result?.role).toBe("trader");
  });

  it("rejects a tampered token", () => {
    const now = Date.now();
    const token = createSessionToken(
      {
        userId: "user_1",
        email: "trader@example.com",
        displayName: "Trader",
        role: "trader",
        issuedAt: now,
        expiresAt: now + 60_000,
        mode: "mock",
      },
      TEST_SECRET,
    );

    const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
    expect(verifySessionToken(tampered, TEST_SECRET)).toBeNull();
  });

  it("rejects an expired token", () => {
    const now = Date.now();
    const token = createSessionToken(
      {
        userId: "user_1",
        email: "trader@example.com",
        displayName: "Trader",
        role: "trader",
        issuedAt: now - 120_000,
        expiresAt: now - 1_000,
        mode: "mock",
      },
      TEST_SECRET,
    );

    expect(verifySessionToken(token, TEST_SECRET)).toBeNull();
  });
});
