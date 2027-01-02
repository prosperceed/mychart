import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FactSheet, ReportRequest } from "../schemas/evidence.schema";
import { useAssistantStore } from "../store/assistant-store";

let streamImpl: (onText: (text: string) => void) => Promise<void> = async () => undefined;
let reportImpl: () => Promise<unknown> = async () => ({});

vi.mock("./assistant-api", () => ({
  streamAnswer: (_request: unknown, onText: (text: string) => void) => streamImpl(onText),
  requestReport: () => reportImpl(),
}));

const { askAssistant, newConversation, runReview } = await import("./use-assistant-thread");
const facts = {} as FactSheet;

beforeEach(() => {
  useAssistantStore.getState().reset();
  vi.stubGlobal("crypto", { randomUUID: (() => { let n = 0; return () => `id-${(n += 1)}`; })() });
});

describe("assistant conversation", () => {
  it("adds the question and streams the answer into one turn", async () => {
    streamImpl = async (onText) => {
      onText("You ");
      onText("lose most on SOL.");
    };
    await askAssistant("Which symbols cost me the most?", facts);
    const turns = useAssistantStore.getState().turns;
    expect(turns.map((turn) => turn.kind)).toEqual(["user", "answer"]);
    expect(turns[1]).toMatchObject({ content: "You lose most on SOL.", done: true });
    expect(useAssistantStore.getState().pending).toBe(false);
  });

  it("drops the empty answer and shows the error when the assistant fails", async () => {
    streamImpl = async () => {
      throw new Error("The assistant is unavailable right now.");
    };
    await askAssistant("How did I do?", facts);
    expect(useAssistantStore.getState().turns.map((turn) => turn.kind)).toEqual(["user"]);
    expect(useAssistantStore.getState().error).toMatch(/unavailable/);
  });

  it("stores a review's result on its turn and clears everything on a new chat", async () => {
    reportImpl = async () => ({ report: { headline: "Calm week" }, cached: false });
    useAssistantStore.getState().reviewWeek();
    const turn = useAssistantStore.getState().turns[0];
    await runReview(turn.id, {} as ReportRequest);
    expect(useAssistantStore.getState().turns[0]).toMatchObject({ result: { status: "done", report: { headline: "Calm week" } } });
    newConversation();
    expect(useAssistantStore.getState().turns).toEqual([]);
  });
});
