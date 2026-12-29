"use client";

import { useEffect } from "react";
import { useChartServices } from "../components/providers/chart-services";
import { useAlertStore } from "../store/alert-store";
import { reportSaveError } from "./use-session-persistence";

export function useAlertPersistence() {
  const { storage } = useChartServices();

  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};
    storage
      .loadAlerts()
      .then((alerts) => {
        if (cancelled) return;
        useAlertStore.getState().setAlerts(alerts);
        unsubscribe = useAlertStore.subscribe((state, previous) => {
          if (state.alerts !== previous.alerts) storage.saveAlerts(state.alerts).catch(reportSaveError);
        });
      })
      .catch(reportSaveError);
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [storage]);
}
