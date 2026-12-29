"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { matchesQuery, normalizeQuery } from "../data/instrument-match";
import { INSTRUMENTS } from "../data/instruments";
import { requestInstruments } from "../market/api-client";

const DEBOUNCE_MS = 250;

export function useInstrumentSearch(query: string) {
  const [debounced, setDebounced] = useState(query.trim());

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const result = useQuery({
    queryKey: ["instrument-search", debounced],
    queryFn: ({ signal }) => requestInstruments(debounced, signal),
    enabled: debounced.length > 0,
    staleTime: 5 * 60_000,
  });

  const normalized = normalizeQuery(query);
  const local = INSTRUMENTS.filter((item) => matchesQuery(item, normalized));

  return {
    instruments: debounced.length === 0 || !result.data ? local : result.data,
    isSearching: debounced !== query.trim() || result.isFetching,
    error: result.error,
  };
}
