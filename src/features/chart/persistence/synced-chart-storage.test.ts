import { beforeEach, describe, expect, it, vi } from "vitest";
import { INSTRUMENTS } from "../data/instruments";
import { DEFAULT_FAVOURITE_TIMEFRAMES } from "../market/timeframes";
import { DEFAULT_SETTINGS } from "../store/chart-store";
import { DEFAULT_APPEARANCE } from "../types/appearance";
import type { WorkspaceSession } from "../types/storage";
import { createSyncedChartStorage } from "./synced-chart-storage";

const memory = new Map<string, string>();
const server = new Map<string, unknown>();
let online = true;

const session = (timezone: string): WorkspaceSession => ({
  settings: { ...DEFAULT_SETTINGS, timezone },
  watchlist: INSTRUMENTS.slice(0, 2),
  appearance: DEFAULT_APPEARANCE,
  favouriteTimeframes: DEFAULT_FAVOURITE_TIMEFRAMES,
});

beforeEach(() => {
  memory.clear();
  server.clear();
  online = true;
  vi.stubGlobal("window", {
    localStorage: { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => memory.set(key, value) },
  });
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if (!online) throw new TypeError("offline");
    if (init?.method === "POST") {
      const { key, data } = JSON.parse(String(init.body)) as { key: string; data: unknown };
      server.set(key, data);
      return Response.json({ updatedAt: 1 });
    }
    const key = new URL(url, "http://local").searchParams.get("key") ?? "";
    return Response.json({ data: server.get(key) ?? null, updatedAt: server.has(key) ? 1 : null });
  });
});

describe("synced chart storage", () => {
  it("brings the account's settings to a new device", async () => {
    server.set("session", session("Asia/Tokyo"));
    const loaded = await createSyncedChartStorage("user-1").loadSession();
    expect(loaded?.settings.timezone).toBe("Asia/Tokyo");
    expect(memory.get("mychart:user-1:session")).toContain("Asia/Tokyo");
  });

  it("uploads settings saved in this browser when the account has none yet", async () => {
    memory.set("mychart:user-1:session", JSON.stringify(session("Europe/London")));
    const loaded = await createSyncedChartStorage("user-1").loadSession();
    expect(loaded?.settings.timezone).toBe("Europe/London");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect((server.get("session") as WorkspaceSession).settings.timezone).toBe("Europe/London");
  });

  it("saves to the account and keeps a copy on the device", async () => {
    await createSyncedChartStorage("user-1").saveSession(session("America/New_York"));
    expect((server.get("session") as WorkspaceSession).settings.timezone).toBe("America/New_York");
    expect(memory.get("mychart:user-1:session")).toContain("America/New_York");
  });

  it("falls back to this device and says so when the account cannot be reached", async () => {
    online = false;
    memory.set("mychart:user-1:session", JSON.stringify(session("Africa/Lagos")));
    const storage = createSyncedChartStorage("user-1");
    expect((await storage.loadSession())?.settings.timezone).toBe("Africa/Lagos");
    await expect(storage.saveSession(session("Europe/Paris"))).rejects.toThrow(/this device only/);
    expect(memory.get("mychart:user-1:session")).toContain("Europe/Paris");
  });

  it("keeps saved layouts in the account", async () => {
    const storage = createSyncedChartStorage("user-1");
    await storage.saveLayout("Morning", DEFAULT_SETTINGS);
    await storage.saveLayout("Evening", DEFAULT_SETTINGS);
    const names = (await createSyncedChartStorage("user-1").listLayouts()).map((layout) => layout.name);
    expect(names.sort()).toEqual(["Evening", "Morning"]);
  });
});
