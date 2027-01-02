import { describe, expect, it } from "vitest";
import { joinResumed, resumePoint } from "./resume";

describe("continuing a stopped answer", () => {
  it("drops a half-written last word before continuing", () => {
    expect(resumePoint("You lose most on SO")).toBe("You lose most on");
    expect(resumePoint("You lose most on SOL. ")).toBe("You lose most on SOL.");
    expect(resumePoint("Mostly")).toBe("Mostly");
  });

  it("joins the continuation with one space unless it starts with punctuation or a break", () => {
    expect(joinResumed("You lose most on", "SOL.")).toBe("You lose most on SOL.");
    expect(joinResumed("You lose most on SOL", ", then ETH.")).toBe("You lose most on SOL, then ETH.");
    expect(joinResumed("First point.", "\n\nSecond point.")).toBe("First point.\n\nSecond point.");
  });
});
