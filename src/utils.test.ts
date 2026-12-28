import { describe, expect, it, test } from "vitest";
import type { FoodItem, Routine, WorkoutSession } from "./types";
import {
  findRoutinesUsing,
  nutritionFor,
  showDuration,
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

describe("nutritionFor", () => {
  const oats: FoodItem = {
    id: 1,
    name: "Oats",
    calories_per_100g: 375,
    carbs: 60.5,
    protein: 13,
    fat: 7,
    common_portions: [],
  };

  it("works out nutrition for the weight", () => {
    expect(nutritionFor(oats, { type: "weight", grams: 200 })).toEqual({
      calories: 750,
      carbs: 121,
      protein: 26,
      fat: 14,
    });
  });

  it("doesn't round", () => {
    expect(nutritionFor(oats, { type: "weight", grams: 12.5 })).toEqual({
      calories: 46.875,
      carbs: 7.5625,
      protein: 1.625,
      fat: 0.875,
    });
  });

  it("returns null for millilitres", () => {
    expect(nutritionFor(oats, { type: "volume", milliliters: 200 })).toBeNull();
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

describe("showDuration", () => {
  const second = 1000;
  const minute = 60 * second;
  const hour = 60 * minute;

  function sessionLasting(durationMs: number): WorkoutSession {
    const time = 1760000000000;
    return { id: "session", time, endTime: time + durationMs, entries: [] };
  }

  it("shows minutes only when under an hour", () => {
    expect(showDuration(sessionLasting(52 * minute))).toBe("52 min");
  });

  it("shows hours only when there are no minutes left over", () => {
    expect(showDuration(sessionLasting(hour))).toBe("1 h");
  });

  it("shows hours and minutes", () => {
    expect(showDuration(sessionLasting(hour + 5 * minute))).toBe("1 h 5 min");
  });

  it("rounds down to whole minutes", () => {
    expect(showDuration(sessionLasting(52 * minute + 59 * second))).toBe(
      "52 min",
    );
    expect(showDuration(sessionLasting(hour - 1))).toBe("59 min");
  });

  it("shows anything shorter than a minute as under 1 min", () => {
    expect(showDuration(sessionLasting(0))).toBe("Under 1 min");
    expect(showDuration(sessionLasting(minute - 1))).toBe("Under 1 min");
    expect(showDuration(sessionLasting(minute))).toBe("1 min");
  });

  it("returns null without an end time", () => {
    expect(
      showDuration({ id: "session", time: 1760000000000, entries: [] }),
    ).toBeNull();
  });

  it("returns null when the end is before the start", () => {
    expect(showDuration(sessionLasting(-1))).toBeNull();
  });

  it("shows exactly 4 hours, but nothing longer", () => {
    expect(showDuration(sessionLasting(4 * hour))).toBe("4 h");
    expect(showDuration(sessionLasting(4 * hour + 1))).toBeNull();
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
