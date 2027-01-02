import type { z } from "zod";
import { alertsSchema, drawingsSchema, savedLayoutsSchema, sessionSchema } from "../schemas/workspace.schema";
import type { ChartStorage, SavedLayout } from "../types/storage";
import { documentResponseSchema, drawingsKey } from "./document-keys";
import { createLocalChartStorage } from "./local-chart-storage";

const ENDPOINT = "/api/workspace/documents";
const OFFLINE = "Saved on this device only. Your account could not be reached, so this change will not follow you to other devices yet.";

async function fetchDocument(key: string): Promise<unknown> {
  const response = await fetch(`${ENDPOINT}?${new URLSearchParams({ key })}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`document ${response.status}`);
  const parsed = documentResponseSchema.safeParse(await response.json());
  if (!parsed.success) throw new Error("document shape");
  return parsed.data.data;
}

async function storeDocument(key: string, data: unknown): Promise<void> {
  const response = await fetch(ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key, data }) }).catch(() => null);
  if (!response?.ok) throw new Error(OFFLINE);
}

const hasContent = (value: unknown) => value !== null && !(Array.isArray(value) && value.length === 0);

export function createSyncedChartStorage(userId: string): ChartStorage {
  const local = createLocalChartStorage(userId);

  async function load<S extends z.ZodType>(key: string, schema: S, readLocal: () => Promise<z.infer<S> | null>, writeLocal: (value: z.infer<S>) => Promise<void>): Promise<z.infer<S> | null> {
    try {
      const parsed = schema.safeParse(await fetchDocument(key));
      if (parsed.success && parsed.data !== null) {
        await writeLocal(parsed.data).catch(() => undefined);
        return parsed.data;
      }
      const fallback = await readLocal();
      if (hasContent(fallback)) void storeDocument(key, fallback).catch(() => undefined);
      return fallback;
    } catch {
      return readLocal();
    }
  }

  async function save(key: string, data: unknown, writeLocal: () => Promise<void>) {
    await writeLocal().catch(() => undefined);
    await storeDocument(key, data);
  }

  const listLayouts = async () => (await load("layouts", savedLayoutsSchema, async () => local.listLayouts(), async () => undefined)) ?? [];

  return {
    loadSession: () => load("session", sessionSchema, () => local.loadSession(), (value) => local.saveSession(value)),
    saveSession: (session) => save("session", session, () => local.saveSession(session)),
    loadDrawings: async (instrument) =>
      (await load(drawingsKey(instrument), drawingsSchema, () => local.loadDrawings(instrument), (value) => local.saveDrawings(instrument, value))) ?? [],
    saveDrawings: (instrument, drawings) => save(drawingsKey(instrument), drawings, () => local.saveDrawings(instrument, drawings)),
    listLayouts: async () => [...(await listLayouts())].sort((a, b) => b.updatedAt - a.updatedAt),
    saveLayout: async (name, settings) => {
      const existing = await listLayouts();
      const match = existing.find((layout) => layout.name.toLowerCase() === name.toLowerCase());
      const layout: SavedLayout = { id: match?.id ?? crypto.randomUUID(), name, settings, updatedAt: Date.now() };
      await storeDocument("layouts", [layout, ...existing.filter((item) => item.id !== layout.id)]);
      return layout;
    },
    deleteLayout: async (id) => storeDocument("layouts", (await listLayouts()).filter((item) => item.id !== id)),
    loadAlerts: async () => (await load("alerts", alertsSchema, () => local.loadAlerts(), (value) => local.saveAlerts(value))) ?? [],
    saveAlerts: (alerts) => save("alerts", alerts, () => local.saveAlerts(alerts)),
  };
}
