import { beforeEach, describe, expect, it } from "vitest";
import type { Drawing } from "../types/engine";
import { useDrawingStore } from "./drawing-store";

const drawing = (id: string): Drawing => ({
  id,
  tool: "trend_line",
  points: [
    { time: 1, price: 10 },
    { time: 2, price: 12 },
  ],
  style: { color: "#63b56c", lineWidth: 2, dashed: false },
});

describe("drawing history", () => {
  beforeEach(() => useDrawingStore.getState().reset([]));

  it("records each change and steps back and forward", () => {
    const store = useDrawingStore.getState();
    store.commit([drawing("a")]);
    store.commit([drawing("a"), drawing("b")]);

    expect(useDrawingStore.getState().undo()).toEqual([drawing("a")]);
    expect(useDrawingStore.getState().undo()).toEqual([]);
    expect(useDrawingStore.getState().undo()).toBeNull();
    expect(useDrawingStore.getState().redo()).toEqual([drawing("a")]);
  });

  it("ignores commits that change nothing", () => {
    const store = useDrawingStore.getState();
    store.commit([drawing("a")]);
    const revision = useDrawingStore.getState().revision;
    store.commit([drawing("a")]);
    expect(useDrawingStore.getState().revision).toBe(revision);
    expect(useDrawingStore.getState().past).toHaveLength(1);
  });

  it("clears the redo stack after a new change", () => {
    const store = useDrawingStore.getState();
    store.commit([drawing("a")]);
    useDrawingStore.getState().undo();
    useDrawingStore.getState().commit([drawing("c")]);
    expect(useDrawingStore.getState().future).toEqual([]);
  });

  it("starts a fresh history when drawings are loaded for another symbol", () => {
    useDrawingStore.getState().commit([drawing("a")]);
    useDrawingStore.getState().reset([drawing("z")]);
    expect(useDrawingStore.getState().past).toEqual([]);
    expect(useDrawingStore.getState().undo()).toBeNull();
  });
});
