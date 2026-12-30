// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { initialDatabase, loadDatabase, saveDatabase } from "./storage";
import type { WorkoutSession } from "./types";

// Written by hand, not typed as Database. Saved data keeps its old
// shape when our types change, so these must not change either.
const savedBeforeTraining = {
  physicalInfo: {
    name: "Sam",
    height: 175,
    sex: "other",
    birthdate: { day: 4, month: 7, year: 1990 },
    fitness_level: { type: "FitnessCategory", category: "active" },
    weight: [{ weightKg: 72.5, timestamp: 1760000000000 }],
  },
  foods: [
    {
      id: 1,
      name: "Oats",
      calories_per_100g: 380,
      carbs: 60,
      protein: 13,
      fat: 7,
      common_portions: [
        { name: "Bowl", amount: { type: "weight", grams: 50 } },
      ],
    },
  ],
  meals: [
    {
      type: "breakfast",
      foods: [{ food: 1, quantity: { type: "weight", grams: 50 } }],
      time: 1760000000000,
    },
  ],
};

const savedBeforeSessions = {
  ...savedBeforeTraining,
  exercises: [
    {
      id: "bench",
      name: "Bench Press",
      category: "strength",
      muscleGroup: "chest",
      notes: "Slow on the way down",
    },
    { id: "boxing", name: "Boxing", category: "cardio", isRoundBased: true },
  ],
  routines: [
    {
      id: "push",
      name: "Push Day",
      exercises: [{ exerciseId: "bench", order: 1 }],
    },
  ],
  sessions: [],
};

const savedBeforeEndTime = {
  ...savedBeforeSessions,
  sessions: [
    {
      id: "session",
      time: 1760000000000,
      entries: [
        {
          id: "entry",
          exerciseId: "bench",
          exerciseName: "Bench Press",
          order: 1,
          type: "strength",
          sets: [{ id: "set", weightKg: 72.5, reps: 8 }],
        },
      ],
    },
  ],
  draftSession: null,
};

function saveRaw(data: unknown): void {
  window.localStorage.setItem("database", JSON.stringify(data));
}

describe("loadDatabase", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns null when nothing is saved", () => {
    expect(loadDatabase()).toBeNull();
  });

  it("keeps everything saved before Sessions", () => {
    saveRaw(savedBeforeSessions);

    const loaded = loadDatabase();

    expect(loaded?.physicalInfo).toEqual({
      ...savedBeforeSessions.physicalInfo,
      calorieGoal: null,
      carbsGoal: null,
      proteinGoal: null,
      fatGoal: null,
    });
    expect(loaded?.foods).toEqual(savedBeforeSessions.foods);
    expect(loaded?.meals).toEqual(savedBeforeSessions.meals);
    expect(loaded?.exercises).toEqual(savedBeforeSessions.exercises);
    expect(loaded?.routines).toEqual(savedBeforeSessions.routines);
    expect(loaded?.sessions).toEqual([]);
    expect(loaded?.draftSession).toBeNull();
  });

  it("adds empty training arrays to data saved before Training", () => {
    saveRaw(savedBeforeTraining);

    const loaded = loadDatabase();

    expect(loaded?.physicalInfo).toEqual({
      ...savedBeforeTraining.physicalInfo,
      calorieGoal: null,
      carbsGoal: null,
      proteinGoal: null,
      fatGoal: null,
    });
    expect(loaded?.foods).toEqual(savedBeforeTraining.foods);
    expect(loaded?.meals).toEqual(savedBeforeTraining.meals);
    expect(loaded?.exercises).toEqual([]);
    expect(loaded?.routines).toEqual([]);
    expect(loaded?.sessions).toEqual([]);
    expect(loaded?.draftSession).toBeNull();
  });

  it("keeps saved daily goals", () => {
    const physicalInfo = {
      ...initialDatabase.physicalInfo,
      calorieGoal: 2200,
      carbsGoal: 250,
      proteinGoal: 160,
      fatGoal: 70,
    };
    saveDatabase({ ...initialDatabase, foods: [], physicalInfo });

    expect(loadDatabase()?.physicalInfo).toEqual(physicalInfo);
  });

  it("keeps sessions saved without an end time", () => {
    saveRaw(savedBeforeEndTime);

    const loaded = loadDatabase();

    expect(loaded?.sessions).toEqual(savedBeforeEndTime.sessions);
    expect(loaded?.sessions[0]?.endTime).toBeUndefined();
  });

  it("keeps a draft, with empty boxes as NaN and 0 as 0", () => {
    const draft: WorkoutSession = {
      id: "draft",
      time: 1760000000000,
      entries: [
        {
          id: "entry",
          exerciseId: "bench",
          exerciseName: "Bench Press",
          order: 1,
          type: "strength",
          sets: [
            { id: "full", weightKg: 72.5, reps: 8 },
            { id: "no-reps", weightKg: 0, reps: NaN },
            { id: "no-weight", weightKg: NaN, reps: 0 },
          ],
        },
      ],
    };
    saveDatabase({ ...initialDatabase, foods: [], draftSession: draft });

    // toEqual treats NaN as equal to NaN, but not to null or 0.
    expect(loadDatabase()?.draftSession).toEqual(draft);
  });
});
