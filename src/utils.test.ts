import { expect, test } from "vitest";
import { titleCase } from "./utils";

test("capitalises each word", () => {
  expect(titleCase("bench press")).toBe("Bench Press");
});
