import type { Turn } from "../schemas/conversation.schema";
import { fetchConversation, fetchConversations, saveConversation } from "../hooks/conversation-api";
import { useAssistantStore } from "../store/assistant-store";
import { toSaved } from "./serialize";

export const CONVERSATIONS_KEY = ["assistant", "conversations"] as const;
const SAVE_DELAY_MS = 1200;

const lastSaved = new Map<string, string>();
const deleted = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;
let restored = false;
let onSaved: () => void = () => undefined;

export function rememberSaved(id: string, turns: Turn[]) {
  const conversation = toSaved(id, turns);
  if (conversation) lastSaved.set(id, JSON.stringify(conversation));
}

export function markDeleted(id: string) {
  deleted.add(id);
  lastSaved.delete(id);
}

async function persist(id: string, turns: Turn[]) {
  const conversation = toSaved(id, turns);
  if (!conversation || deleted.has(id)) return;
  const body = JSON.stringify(conversation);
  if (lastSaved.get(id) === body) return;
  lastSaved.set(id, body);
  try {
    await saveConversation(conversation);
    useAssistantStore.getState().setSaveFailed(false);
    onSaved();
  } catch {
    if (lastSaved.get(id) === body) lastSaved.delete(id);
    useAssistantStore.getState().setSaveFailed(true);
  }
}

function saveSoon() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    const { conversationId, turns } = useAssistantStore.getState();
    void persist(conversationId, turns);
  }, SAVE_DELAY_MS);
}

function saveNow() {
  if (!timer) return;
  clearTimeout(timer);
  timer = null;
  const { conversationId, turns } = useAssistantStore.getState();
  void persist(conversationId, turns);
}

export function startSync(saved: () => void): () => void {
  onSaved = saved;
  const stopStore = useAssistantStore.subscribe((state, previous) => {
    if (state.conversationId !== previous.conversationId) {
      if (timer) clearTimeout(timer);
      timer = null;
      void persist(previous.conversationId, previous.turns);
    } else if (state.turns !== previous.turns) saveSoon();
  });
  const onHide = () => {
    if (document.visibilityState === "hidden") saveNow();
  };
  document.addEventListener("visibilitychange", onHide);
  return () => {
    stopStore();
    document.removeEventListener("visibilitychange", onHide);
    saveNow();
  };
}

export async function restoreLatest(list: () => ReturnType<typeof fetchConversations>) {
  if (restored) return;
  restored = true;
  if (useAssistantStore.getState().turns.length) return;
  try {
    const [latest] = await list();
    if (!latest) return;
    const conversation = await fetchConversation(latest.id);
    if (useAssistantStore.getState().turns.length) return;
    rememberSaved(conversation.id, conversation.turns);
    useAssistantStore.getState().open(conversation);
  } catch {
    restored = false;
  }
}
