import type { WorkoutSession } from "./types";

export function isBlank(text: string): boolean {
  return text.trim() === "";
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
