import { describe, expect, it } from "vitest";
import { firstName, greetingFor } from "./greeting";

describe("greeting", () => {
  it("greets by the time of day", () => {
    expect(greetingFor(8)).toBe("Good morning");
    expect(greetingFor(14)).toBe("Good afternoon");
    expect(greetingFor(21)).toBe("Good evening");
    expect(greetingFor(2)).toBe("Good evening");
  });

  it("uses the first name only", () => {
    expect(firstName("  Prosper Success ")).toBe("Prosper");
    expect(firstName("")).toBe("");
  });
});
