import { describe, expect, it } from "vitest";
import { assertOwner } from "./ownership";

describe("assertOwner", () => {
  it("allows access when resource belongs to current user", () => {
    expect(() => assertOwner("user_1", "user_1")).not.toThrow();
  });

  it("throws when resource belongs to another user", () => {
    expect(() => assertOwner("user_2", "user_1")).toThrow(/Forbidden/);
  });
});
