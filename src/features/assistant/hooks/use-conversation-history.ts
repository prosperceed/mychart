"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CONVERSATIONS_KEY, markDeleted, rememberSaved } from "../conversation/sync";
import { useAssistantStore } from "../store/assistant-store";
import { fetchConversation, fetchConversations, removeConversation } from "./conversation-api";
import { newConversation, stopAssistant } from "./use-assistant-thread";

export function useConversationHistory(enabled: boolean) {
  const queryClient = useQueryClient();
  const list = useQuery({ queryKey: CONVERSATIONS_KEY, queryFn: fetchConversations, enabled, staleTime: 30_000 });

  const open = useMutation({
    mutationFn: fetchConversation,
    onMutate: stopAssistant,
    onSuccess: (conversation) => {
      rememberSaved(conversation.id, conversation.turns);
      useAssistantStore.getState().open(conversation);
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      markDeleted(id);
      await removeConversation(id);
      return id;
    },
    onSuccess: (id) => {
      if (useAssistantStore.getState().conversationId === id) newConversation();
      void queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    },
  });

  return { list, open, remove };
}
