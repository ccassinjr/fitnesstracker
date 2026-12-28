import { describe, expect, it, test } from "vitest";
import type { Routine, WorkoutSession } from "./types";
import {
  findRoutinesUsing,
  showSet,
  sortNewestFirst,
  titleCase,
} from "./utils";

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

describe("showSet", () => {
  it("shows a weight of 0 as bodyweight", () => {
    expect(showSet({ id: "set", weightKg: 0, reps: 10 })).toBe(
      "Bodyweight × 10",
    );
  });

  it("shows a whole number weight in kg", () => {
    expect(showSet({ id: "set", weightKg: 100, reps: 5 })).toBe("100 kg × 5");
  });

  it("shows a decimal weight in kg", () => {
    expect(showSet({ id: "set", weightKg: 72.5, reps: 8 })).toBe("72.5 kg × 8");
  });
});

describe("sortNewestFirst", () => {
  const monday: WorkoutSession = { id: "monday", time: 1000, entries: [] };
  const tuesday: WorkoutSession = { id: "tuesday", time: 2000, entries: [] };
  const friday: WorkoutSession = { id: "friday", time: 3000, entries: [] };

  it("puts the newest session first", () => {
    expect(sortNewestFirst([tuesday, friday, monday])).toEqual([
      friday,
      tuesday,
      monday,
    ]);
  });

  it("doesn't change the original array", () => {
    const sessions = [tuesday, friday, monday];
    sortNewestFirst(sessions);
    expect(sessions).toEqual([tuesday, friday, monday]);
  });
});
