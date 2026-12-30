"use client";

import { useEffect, useState } from "react";
import { useChartServices } from "../components/providers/chart-services";
import { useAppearanceStore } from "../store/appearance-store";
import { selectSettings, useChartStore } from "../store/chart-store";
import { useWorkspaceStore } from "../store/workspace-store";

const SAVE_DELAY_MS = 400;

export function reportSaveError(error: unknown) {
  useWorkspaceStore
    .getState()
    .setNotice(error instanceof Error ? error.message : "This change was not saved.");
}

export function useSessionPersistence(): boolean {
  const { storage } = useChartServices();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    storage
      .loadSession()
      .then((session) => {
        if (cancelled || !session) return;
        useChartStore.getState().applySettings(session.settings);
        useWorkspaceStore.getState().setWatchlist(session.watchlist);
        useAppearanceStore.getState().setAppearance(session.appearance);
        useWorkspaceStore.getState().setFavouriteTimeframes(session.favouriteTimeframes);
      })
      .catch(reportSaveError)
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, [storage]);

  useEffect(() => {
    if (!hydrated) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        storage
          .saveSession({
            settings: selectSettings(useChartStore.getState()),
            watchlist: useWorkspaceStore.getState().watchlist,
            appearance: useAppearanceStore.getState().appearance,
            favouriteTimeframes: useWorkspaceStore.getState().favouriteTimeframes,
          })
          .catch(reportSaveError);
      }, SAVE_DELAY_MS);
    };
    const unsubscribeChart = useChartStore.subscribe(save);
    const unsubscribeAppearance = useAppearanceStore.subscribe(save);
    const unsubscribeWorkspace = useWorkspaceStore.subscribe((state, previous) => {
      if (state.watchlist !== previous.watchlist || state.favouriteTimeframes !== previous.favouriteTimeframes) save();
    });
    return () => {
      clearTimeout(timer);
      unsubscribeChart();
      unsubscribeAppearance();
      unsubscribeWorkspace();
    };
  }, [hydrated, storage]);

  return hydrated;
}
