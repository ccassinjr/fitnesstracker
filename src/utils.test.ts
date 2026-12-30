import { afterEach, describe, expect, it, test, vi } from "vitest";
import type {
  FoodItem,
  MealEntry,
  MealFoodEntry,
  Routine,
  WorkoutSession,
} from "./types";
import {
  addDays,
  findRoutinesUsing,
  nutritionFor,
  onDay,
  showDuration,
  showGoalProgress,
  showSet,
  sortNewestFirst,
  titleCase,
  totalNutrition,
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

  it("counts 200 ml of milk as 200 g", () => {
    const milk: FoodItem = {
      ...oats,
      name: "Milk",
      calories_per_100g: 50,
      carbs: 4.75,
      protein: 3.5,
      fat: 1.75,
    };
    expect(nutritionFor(milk, { type: "volume", milliliters: 200 })).toEqual({
      calories: 100,
      carbs: 9.5,
      protein: 7,
      fat: 3.5,
    });
  });

  // With 100 kcal per 100g, the calories are the same as the grams.
  function gramsCounted(fat: number, milliliters: number): number {
    const food: FoodItem = { ...oats, calories_per_100g: 100, fat };
    return nutritionFor(food, { type: "volume", milliliters }).calories;
  }

  it("counts 15 ml of oil as 13.8 g", () => {
    expect(gramsCounted(100, 15)).toBeCloseTo(13.8);
  });

  it("counts a food as oil from exactly 95 g of fat", () => {
    expect(gramsCounted(95, 100)).toBeCloseTo(92);
    expect(gramsCounted(94.9, 100)).toBeCloseTo(100);
  });
});

describe("totalNutrition", () => {
  const oats: MealFoodEntry = {
    food: 1,
    name: "Oats",
    quantity: { type: "weight", grams: 12.5 },
    nutrition: { calories: 46.875, carbs: 7.5625, protein: 1.625, fat: 0.875 },
  };
  const rice: MealFoodEntry = {
    food: 2,
    name: "Rice",
    quantity: { type: "weight", grams: 100 },
    nutrition: { calories: 130, carbs: 28, protein: 2.5, fat: 0.25 },
  };
  const milk: MealFoodEntry = {
    food: 3,
    name: "Milk",
    quantity: { type: "volume", milliliters: 200 },
    nutrition: { calories: 100, carbs: 9.5, protein: 7, fat: 3.5 },
  };

  function mealWith(foods: Array<MealFoodEntry>): MealEntry {
    return { type: "lunch", foods, time: 1760000000000 };
  }

  it("returns 0 for everything when there are no meals", () => {
    expect(totalNutrition([])).toEqual({
      calories: 0,
      carbs: 0,
      protein: 0,
      fat: 0,
    });
  });

  it("adds up every food in several meals, without rounding", () => {
    expect(totalNutrition([mealWith([oats, rice]), mealWith([rice])])).toEqual({
      calories: 306.875,
      carbs: 63.5625,
      protein: 6.625,
      fat: 1.375,
    });
  });

  it("includes foods in millilitres", () => {
    expect(totalNutrition([mealWith([milk, rice]), mealWith([milk])])).toEqual({
      calories: 330,
      carbs: 47,
      protein: 16.5,
      fat: 7.25,
    });
  });
});

describe("onDay", () => {
  // Months count from 0, so 2 is March. These are local times.
  const monday = new Date(2026, 2, 9, 12);
  const tuesday = new Date(2026, 2, 10, 12);
  const beforeMidnight = new Date(2026, 2, 9, 23, 59, 59, 999).getTime();
  const midnight = new Date(2026, 2, 10).getTime();

  it("puts meals either side of midnight on the right day", () => {
    const late: MealEntry = { type: "snack", foods: [], time: beforeMidnight };
    const early: MealEntry = { type: "snack", foods: [], time: midnight };

    expect(onDay([late, early], monday)).toEqual([late]);
    expect(onDay([late, early], tuesday)).toEqual([early]);
  });

  it("puts workouts either side of midnight on the right day", () => {
    const late: WorkoutSession = {
      id: "late",
      time: beforeMidnight,
      entries: [],
    };
    const early: WorkoutSession = { id: "early", time: midnight, entries: [] };

    expect(onDay([late, early], monday)).toEqual([late]);
    expect(onDay([late, early], tuesday)).toEqual([early]);
  });
});

describe("addDays", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // Months count from 0, so 0 is January.
  it("moves over a month end", () => {
    expect(addDays(new Date(2026, 0, 31), 1)).toEqual(new Date(2026, 1, 1));
    expect(addDays(new Date(2026, 2, 1), -1)).toEqual(new Date(2026, 1, 28));
    expect(addDays(new Date(2028, 2, 1), -1)).toEqual(new Date(2028, 1, 29));
  });

  it("moves over a year end", () => {
    expect(addDays(new Date(2026, 11, 31), 1)).toEqual(new Date(2027, 0, 1));
    expect(addDays(new Date(2027, 0, 1), -1)).toEqual(new Date(2026, 11, 31));
  });

  it("moves one date at a time when the clocks change", () => {
    vi.stubEnv("TZ", "Europe/London");
    const hour = 60 * 60 * 1000;

    // The clocks go forward on 29 March 2026, so it lasts 23 hours.
    // Taking 24 hours from 00:30 on 30 March skips to 28 March.
    const march30 = new Date(2026, 2, 30, 0, 30);
    expect(new Date(march30.getTime() - 24 * hour).getDate()).toBe(28);
    expect(addDays(march30, -1)).toEqual(new Date(2026, 2, 29));
    expect(addDays(new Date(2026, 2, 29), 1)).toEqual(new Date(2026, 2, 30));

    // They go back on 25 October 2026, so it lasts 25 hours. Adding 24
    // hours to 00:30 gives the same date again.
    const october25 = new Date(2026, 9, 25, 0, 30);
    expect(new Date(october25.getTime() + 24 * hour).getDate()).toBe(25);
    expect(addDays(october25, 1)).toEqual(new Date(2026, 9, 26));
    expect(addDays(new Date(2026, 9, 26), -1)).toEqual(new Date(2026, 9, 25));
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

describe("showGoalProgress", () => {
  it.each([
    ["under", 1450, "1,450 of 2,200 kcal", "750 kcal left"],
    ["exactly on", 2200, "2,200 of 2,200 kcal", "0 kcal left"],
    ["over", 2350, "2,350 of 2,200 kcal", "150 kcal over"],
    ["far under", 0, "0 of 2,200 kcal", "2,200 kcal left"],
  ])("shows calories %s the goal", (_name, calories, eaten, difference) => {
    expect(showGoalProgress(calories, 2200)).toEqual({ eaten, difference });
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
