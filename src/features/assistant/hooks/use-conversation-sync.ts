"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { CONVERSATIONS_KEY, restoreLatest, startSync } from "../conversation/sync";
import { fetchConversations } from "./conversation-api";

let mounted = 0;
let stop: (() => void) | null = null;

export function useConversationSync() {
  const queryClient = useQueryClient();
  useEffect(() => {
    mounted += 1;
    stop ??= startSync(() => void queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY }));
    void restoreLatest(() => queryClient.fetchQuery({ queryKey: CONVERSATIONS_KEY, queryFn: fetchConversations }));
    return () => {
      mounted -= 1;
      if (mounted === 0) {
        stop?.();
        stop = null;
      }
    };
  }, [queryClient]);
}
