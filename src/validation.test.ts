import { describe, expect, it } from "vitest";
import { isBlank } from "./validation";

describe("isBlank", () => {
  it("returns true for an empty string", () => {
    expect(isBlank("")).toBe(true);
  });

  it("returns true for only spaces", () => {
    expect(isBlank("   ")).toBe(true);
  });

  it("returns false for a real name", () => {
    expect(isBlank("Oats")).toBe(false);
  });
});
