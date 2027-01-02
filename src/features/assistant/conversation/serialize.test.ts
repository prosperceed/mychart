import { describe, expect, it } from "vitest";
import type { Turn } from "../schemas/conversation.schema";
import { titleFor, toSaved } from "./serialize";

const id = "7d3f1c1e-9f0a-4c55-9d0e-3c3a2b1f0a11";

describe("saving a conversation", () => {
  it("keeps a stopped answer and marks it so it can be continued", () => {
    const turns: Turn[] = [
      { id: "1", kind: "user", content: "Which symbols cost me the most?" },
      { id: "2", kind: "answer", content: "Mostly SOL", done: false },
    ];
    expect(toSaved(id, turns)?.turns[1]).toEqual({ id: "2", kind: "answer", content: "Mostly SOL", done: true, stopped: true });
  });

  it("drops empty answers and marks unfinished reviews as interrupted so they do not run again", () => {
    const saved = toSaved(id, [
      { id: "1", kind: "review", scope: "weekly", result: { status: "loading" } },
      { id: "2", kind: "answer", content: "", done: false },
    ]);
    expect(saved?.turns).toEqual([{ id: "1", kind: "review", scope: "weekly", result: { status: "error", message: "Interrupted before it finished" } }]);
  });

  it("saves nothing for an empty conversation", () => {
    expect(toSaved(id, [])).toBeNull();
  });

  it("titles a conversation from its first question or first card", () => {
    expect(titleFor([{ id: "1", kind: "user", content: "  Do I trade   differently after a loss?  " }])).toBe("Do I trade differently after a loss?");
    expect(titleFor([{ id: "1", kind: "market", request: { symbol: "EUR/USD", assetClass: "forex", question: null } }])).toBe("Market briefing · EUR/USD");
    expect(titleFor([{ id: "1", kind: "user", content: "x".repeat(90) }])).toHaveLength(60);
  });
});
