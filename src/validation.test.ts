import { describe, expect, it } from "vitest";
import type { SessionEntry, StrengthSet, WorkoutSession } from "./types";
import {
  findCalorieGoalProblem,
  findCarbsGoalProblem,
  findFatGoalProblem,
  findProteinGoalProblem,
  findWeightProblem,
  findWorkoutProblem,
  isBlank,
} from "./validation";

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

describe("findWeightProblem", () => {
  it("allows an empty box", () => {
    expect(findWeightProblem(NaN)).toBeNull();
  });

  it("allows a weight above 0", () => {
    expect(findWeightProblem(72.5)).toBeNull();
  });

  it.each([0, -5])("rejects a weight of %d", (weightKg) => {
    expect(findWeightProblem(weightKg)).toBe("Enter a weight greater than 0.");
  });
});

describe("findCalorieGoalProblem", () => {
  it("allows an empty box", () => {
    expect(findCalorieGoalProblem(NaN)).toBeNull();
  });

  it.each([1200, 2200, 6000])("allows a goal of %d", (goal) => {
    expect(findCalorieGoalProblem(goal)).toBeNull();
  });

  it.each([1199, 6001, 2000.5, 0, -2000])("rejects a goal of %s", (goal) => {
    expect(findCalorieGoalProblem(goal)).toBe(
      "Enter a whole number from 1,200 to 6,000",
    );
  });
});

describe.each([
  ["findCarbsGoalProblem", findCarbsGoalProblem, 1000, "1,000"],
  ["findProteinGoalProblem", findProteinGoalProblem, 400, "400"],
  ["findFatGoalProblem", findFatGoalProblem, 300, "300"],
])("%s", (_name, findProblem, max, shownMax) => {
  it("allows an empty box", () => {
    expect(findProblem(NaN)).toBeNull();
  });

  it.each([20, 160, max])("allows a goal of %d", (goal) => {
    expect(findProblem(goal)).toBeNull();
  });

  it.each([19, max + 1, 100.5, 0, -100])("rejects a goal of %s", (goal) => {
    expect(findProblem(goal)).toBe(
      `Enter a whole number from 20 to ${shownMax}`,
    );
  });
});

function makeSet(weightKg: number, reps: number): StrengthSet {
  return { id: "set", weightKg, reps };
}

function makeEntry(exerciseName: string, sets: StrengthSet[]): SessionEntry {
  return {
    id: exerciseName,
    exerciseId: exerciseName,
    exerciseName,
    order: 0,
    type: "strength",
    sets,
  };
}

function makeWorkout(entries: SessionEntry[]): WorkoutSession {
  return { id: "workout", time: 1760000000000, entries };
}

// A workout with one good set, then the set being tested.
function workoutWithSet(weightKg: number, reps: number): WorkoutSession {
  return makeWorkout([
    makeEntry("Bench Press", [makeSet(60, 8), makeSet(weightKg, reps)]),
  ]);
}

describe("findWorkoutProblem", () => {
  it("returns null for a full workout", () => {
    const workout = makeWorkout([
      makeEntry("Bench Press", [makeSet(60, 8), makeSet(72.5, 5)]),
      makeEntry("Squat", [makeSet(100, 1)]),
    ]);
    expect(findWorkoutProblem(workout)).toBeNull();
  });

  it("allows a weight of 0", () => {
    expect(findWorkoutProblem(workoutWithSet(0, 10))).toBeNull();
  });

  it("asks for an exercise when there are none", () => {
    expect(findWorkoutProblem(makeWorkout([]))).toBe(
      "Add an exercise to finish.",
    );
  });

  it("names the exercise that has no sets", () => {
    const workout = makeWorkout([
      makeEntry("Squat", [makeSet(100, 5)]),
      makeEntry("Bench Press", []),
    ]);
    expect(findWorkoutProblem(workout)).toBe(
      "Add a set to Bench Press, or remove it.",
    );
  });

  it.each([
    ["weight", NaN, 8],
    ["reps", 60, NaN],
  ])("asks for an empty %s box to be filled in", (_box, weightKg, reps) => {
    expect(findWorkoutProblem(workoutWithSet(weightKg, reps))).toBe(
      "Fill in the weight and reps for every set.",
    );
  });

  it("rejects a weight below 0", () => {
    expect(findWorkoutProblem(workoutWithSet(-5, 8))).toBe(
      "Weight must be 0 or more.",
    );
  });

  it.each([8.5, 0, -5])("rejects %s reps", (reps) => {
    expect(findWorkoutProblem(workoutWithSet(60, reps))).toBe(
      "Reps must be a whole number, 1 or more.",
    );
  });

  it("returns the first problem when there are several", () => {
    // The first set has bad reps. The second has an empty weight box.
    const sets = [makeSet(60, 8.5), makeSet(NaN, 8)];
    const benchPress = makeEntry("Bench Press", sets);
    const squat = makeEntry("Squat", []);

    expect(findWorkoutProblem(makeWorkout([benchPress, squat]))).toBe(
      "Add a set to Squat, or remove it.",
    );
    expect(findWorkoutProblem(makeWorkout([benchPress]))).toBe(
      "Fill in the weight and reps for every set.",
    );
    expect(findWorkoutProblem(workoutWithSet(-5, 8.5))).toBe(
      "Weight must be 0 or more.",
    );
  });
});
