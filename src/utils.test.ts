import { describe, expect, it, test } from "vitest";
import type { Routine } from "./types";
import { findRoutinesUsing, titleCase } from "./utils";

test("capitalises each word", () => {
  expect(titleCase("bench press")).toBe("Bench Press");
});

describe("findRoutinesUsing", () => {
  const pushDay: Routine = {
    id: "push",
    name: "Push Day",
    exercises: [
      { exerciseId: "bench", order: 1 },
      { exerciseId: "plank", order: 2 },
    ],
  };
  const legDay: Routine = {
    id: "legs",
    name: "Leg Day",
    exercises: [
      { exerciseId: "squat", order: 1 },
      { exerciseId: "plank", order: 2 },
      { exerciseId: "squat", order: 3 },
    ],
  };
  const routines = [pushDay, legDay];

  it("returns an empty array when no routine uses the exercise", () => {
    expect(findRoutinesUsing("row", routines)).toEqual([]);
  });

  it("returns the one routine that uses the exercise", () => {
    expect(findRoutinesUsing("bench", routines)).toEqual([pushDay]);
  });

  it("returns both routines that use the exercise", () => {
    expect(findRoutinesUsing("plank", routines)).toEqual([pushDay, legDay]);
  });

  it("returns a routine once when it lists the exercise twice", () => {
    expect(findRoutinesUsing("squat", routines)).toEqual([legDay]);
  });
});
