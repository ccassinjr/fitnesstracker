import type { WorkoutSession } from "./types";

export function isBlank(text: string): boolean {
  return text.trim() === "";
}

// An empty box is NaN. That isn't a problem, there is just nothing to log.
export function findWeightProblem(weightKg: number): string | null {
  if (weightKg <= 0) return "Enter a weight greater than 0.";
  return null;
}

// An empty box is NaN, which means no goal.
export function findCalorieGoalProblem(calorieGoal: number): string | null {
  if (isNaN(calorieGoal)) return null;
  if (
    !Number.isInteger(calorieGoal) ||
    calorieGoal < 1200 ||
    calorieGoal > 6000
  ) {
    return "Enter a whole number from 1,200 to 6,000";
  }
  return null;
}

// Returns the first problem as a message, or null if there is none.
export function findWorkoutProblem(workout: WorkoutSession): string | null {
  if (workout.entries.length === 0) return "Add an exercise to finish.";

  // Cardio has no sets, so only strength entries are checked.
  const strengthEntries = workout.entries.filter(
    (entry) => entry.type === "strength",
  );

  const emptyEntry = strengthEntries.find((entry) => entry.sets.length === 0);
  if (emptyEntry) {
    return `Add a set to ${emptyEntry.exerciseName}, or remove it.`;
  }

  const sets = strengthEntries.flatMap((entry) => entry.sets);

  if (sets.some((set) => isNaN(set.weightKg) || isNaN(set.reps))) {
    return "Fill in the weight and reps for every set.";
  }
  if (sets.some((set) => set.weightKg < 0)) {
    return "Weight must be 0 or more.";
  }
  if (sets.some((set) => !Number.isInteger(set.reps) || set.reps < 1)) {
    return "Reps must be a whole number, 1 or more.";
  }

  return null;
}
