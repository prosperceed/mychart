import { describe, expect, it } from "vitest";
import { positionOutcome } from "./position-outcome";

const bar = (time: number, low: number, high: number, close = (low + high) / 2) => ({ time, low, high, close });
const long = { side: "long" as const, entry: 100, target: 110, stop: 95, from: 2 };
const short = { side: "short" as const, entry: 100, target: 90, stop: 105, from: 2 };

describe("positionOutcome", () => {
  it("waits until there is a candle at or after the entry", () => {
    expect(positionOutcome(long, [bar(1, 80, 120)])).toEqual({ state: "waiting" });
  });

  it("follows the last close while neither level is reached", () => {
    expect(positionOutcome(long, [bar(1, 80, 120), bar(2, 98, 104, 103), bar(3, 99, 106, 105)])).toEqual({ state: "open", price: 105, time: 3 });
  });

  it("closes a long at the target or the stop, whichever comes first", () => {
    expect(positionOutcome(long, [bar(2, 98, 104), bar(3, 101, 111), bar(4, 90, 100)])).toEqual({ state: "target", price: 110, time: 3 });
    expect(positionOutcome(long, [bar(2, 98, 104), bar(3, 94, 104), bar(4, 101, 120)])).toEqual({ state: "stop", price: 95, time: 3 });
  });

  it("assumes the stop when one candle reaches both levels", () => {
    expect(positionOutcome(long, [bar(2, 94, 112)])).toEqual({ state: "stop", price: 95, time: 2 });
  });

  it("mirrors the rules for a short", () => {
    expect(positionOutcome(short, [bar(2, 96, 102), bar(3, 89, 99)])).toEqual({ state: "target", price: 90, time: 3 });
    expect(positionOutcome(short, [bar(2, 96, 106)])).toEqual({ state: "stop", price: 105, time: 2 });
  });

  it("ignores candles after the end of the box", () => {
    expect(positionOutcome({ ...long, until: 3 }, [bar(2, 98, 104, 102), bar(3, 99, 105, 104), bar(4, 101, 120)])).toEqual({ state: "open", price: 104, time: 3 });
  });
});
