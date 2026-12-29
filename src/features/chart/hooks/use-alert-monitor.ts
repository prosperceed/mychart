"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { crossed } from "../alerts/alert-crossing";
import { playChime, showBrowserNotification } from "../alerts/notify";
import { useAlertStore } from "../store/alert-store";
import { useAppearanceStore } from "../store/appearance-store";
import { useChartStore } from "../store/chart-store";
import { useFeedStore } from "../store/feed-store";
import { ALERT_CONDITION_LABELS } from "../types/alert";
import { useQuotes } from "./use-quotes";

const keyOf = (item: { source: string; symbol: string }) => `${item.source}:${item.symbol}`;

export function useAlertMonitor() {
  const alerts = useAlertStore((state) => state.alerts);
  const instrument = useChartStore((state) => state.instrument);
  const lastPrices = useRef(new Map<string, number>());
  const currentKey = keyOf(instrument);

  const watched = useMemo(() => {
    const seen = new Map<string, { source: (typeof alerts)[number]["source"]; symbol: string }>();
    alerts
      .filter((alert) => alert.active && keyOf(alert) !== currentKey)
      .forEach((alert) => seen.set(keyOf(alert), { source: alert.source, symbol: alert.symbol }));
    return [...seen.values()];
  }, [alerts, currentKey]);
  const quotes = useQuotes(watched);

  const evaluate = useCallback((key: string, price: number) => {
    const previous = lastPrices.current.get(key);
    lastPrices.current.set(key, price);
    if (previous === undefined || previous === price) return;
    const store = useAlertStore.getState();
    const settings = useAppearanceStore.getState().appearance.alerts;
    for (const alert of store.alerts) {
      if (!alert.active || keyOf(alert) !== key || !crossed(alert.condition, alert.price, previous, price)) continue;
      store.updateAlert(alert.id, { active: false, triggeredAt: Date.now() });
      const title = `${alert.symbol} ${ALERT_CONDITION_LABELS[alert.condition].toLowerCase()} ${alert.price}`;
      const body = alert.message || `Last price ${price}`;
      store.pushNotice({ alertId: alert.id, title, body });
      if (settings.sound) playChime();
      if (settings.browserNotification) showBrowserNotification(title, body);
    }
  }, []);

  useEffect(() => {
    lastPrices.current.delete(currentKey);
    return useFeedStore.subscribe((state, previous) => {
      if (state.last && state.last !== previous.last) evaluate(currentKey, state.last.close);
    });
  }, [currentKey, evaluate]);

  useEffect(() => {
    if (!quotes.data) return;
    for (const item of watched) {
      const quote = quotes.data.get(item.symbol);
      if (quote) evaluate(keyOf(item), quote.last);
    }
  }, [quotes.data, watched, evaluate]);
}
