import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Conversation } from "../schemas/conversation.schema";
import { useAssistantStore } from "../store/assistant-store";

const saved: Conversation[] = [];
vi.mock("../hooks/conversation-api", () => ({
  saveConversation: async (conversation: Conversation) => {
    saved.push(conversation);
    return { updatedAt: 1 };
  },
  fetchConversation: vi.fn(),
  fetchConversations: vi.fn(),
}));

const { markDeleted, startSync } = await import("./sync");
let stop: () => void = () => undefined;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("document", { visibilityState: "visible", addEventListener: vi.fn(), removeEventListener: vi.fn() });
  saved.length = 0;
  useAssistantStore.getState().reset();
  stop = startSync(() => undefined);
});

afterEach(() => {
  stop();
  vi.useRealTimers();
});

const ask = (content: string) => useAssistantStore.getState().push({ id: content, kind: "user", content });

describe("saving chats as you go", () => {
  it("saves once after changes settle and skips unchanged chats", async () => {
    ask("First question");
    ask("Second question");
    await vi.advanceTimersByTimeAsync(1500);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ title: "First question", turns: [{ content: "First question" }, { content: "Second question" }] });
    useAssistantStore.getState().setError(null);
    useAssistantStore.getState().patch("First question", { content: "First question" });
    await vi.advanceTimersByTimeAsync(1500);
    expect(saved).toHaveLength(1);
  });

  it("saves the open chat straight away when a new chat starts", async () => {
    const id = useAssistantStore.getState().conversationId;
    ask("Unsaved question");
    useAssistantStore.getState().reset();
    await vi.advanceTimersByTimeAsync(0);
    expect(saved.map((conversation) => conversation.id)).toEqual([id]);
  });

  it("does not bring back a chat that was deleted", async () => {
    markDeleted(useAssistantStore.getState().conversationId);
    ask("Deleted question");
    await vi.advanceTimersByTimeAsync(1500);
    expect(saved).toHaveLength(0);
  });
});
