import type {
  FoodItem,
  Timestamp,
  Grams,
  MealEntry,
  Nutrition,
  PortionAmount,
  Routine,
  StrengthSet,
  WorkoutSession,
} from "./types";

// Convert an object of class names into a string.
export function cn(classes: Record<string, boolean>): string {
  return Object.keys(classes)
    .filter((k) => classes[k])
    .join(" ");
}

export function showTimestamp(timestamp: Timestamp): string {
  return new Date(timestamp).toLocaleString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// The time without the date, such as "13:05".
export function showTime(timestamp: Timestamp): string {
  return new Date(timestamp).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// The date without the time, such as "Tuesday 10 March".
export function showDay(day: Date): string {
  return day.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function showWeight(grams: Grams): string {
  if (grams < 1000) {
    return grams + " g";
  }
  return grams / 1000 + " kg";
}

export function showPortion(portion: PortionAmount): string {
  if (portion.type === "weight") return showWeight(portion.grams);
  return `${portion.milliliters} ml`;
}

export function showTotalQuantity(grams: number, milliliters: number): string {
  const parts: Array<string> = [];
  if (grams > 0) parts.push(showWeight(grams));
  if (milliliters > 0) parts.push(`${milliliters} ml`);
  return parts.length === 0 ? "0 g" : parts.join(" + ");
}

// Foods only have nutrition per 100g, so millilitres are turned into
// grams. This is an estimate: oils are 0.92 g per ml, the rest 1 g.
function gramsFor(food: FoodItem, quantity: PortionAmount): Grams {
  if (quantity.type === "weight") return quantity.grams;
  const isOil = food.fat >= 95;
  return quantity.milliliters * (isOil ? 0.92 : 1);
}

// Exact numbers, not rounded.
export function nutritionFor(
  food: FoodItem,
  quantity: PortionAmount,
): Nutrition {
  const factor = gramsFor(food, quantity) / 100;
  return {
    calories: food.calories_per_100g * factor,
    carbs: food.carbs * factor,
    protein: food.protein * factor,
    fat: food.fat * factor,
  };
}

// Adds up the nutrition saved with each food. Not rounded.
export function totalNutrition(meals: Array<MealEntry>): Nutrition {
  const total: Nutrition = { calories: 0, carbs: 0, protein: 0, fat: 0 };
  for (const { nutrition } of meals.flatMap((meal) => meal.foods)) {
    total.calories += nutrition.calories;
    total.carbs += nutrition.carbs;
    total.protein += nutrition.protein;
    total.fat += nutrition.fat;
  }
  return total;
}

// Keeps the meals or workouts from one day, using the phone's local date.
export function onDay<T extends { time: Timestamp }>(
  items: Array<T>,
  day: Date,
): Array<T> {
  const dayString = day.toDateString();
  return items.filter(
    (item) => new Date(item.time).toDateString() === dayString,
  );
}

// Moves by calendar date, not by 24 hours, because days are 23 or 25
// hours long when the clocks change. Returns the start of the day.
export function addDays(day: Date, count: number): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + count);
}

export function formatTotal(n: number): string {
  return (Math.round(n * 10) / 10).toString();
}

// The text shown on Home when there is a calorie goal. Pass the
// rounded calories, so "left" and "over" match the number on screen.
export function showGoalProgress(
  calories: number,
  goal: number,
): { eaten: string; goal: string; difference: string } {
  const format = (n: number) => n.toLocaleString("en-GB");
  return {
    eaten: format(calories),
    goal: `of ${format(goal)} kcal`,
    difference:
      calories > goal
        ? `${format(calories - goal)} kcal over`
        : `${format(goal - calories)} kcal left`,
  };
}

export function capitalise(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function titleCase(str: string): string {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function findRoutinesUsing(
  exerciseId: string,
  routines: Array<Routine>,
): Array<Routine> {
  return routines.filter((routine) =>
    routine.exercises.some((ex) => ex.exerciseId === exerciseId),
  );
}

// A weight of 0 means a bodyweight set.
export function showSet(set: StrengthSet): string {
  if (set.weightKg === 0) return `Bodyweight × ${set.reps}`;
  return `${set.weightKg} kg × ${set.reps}`;
}

const MINUTE_MS = 60 * 1000;
const MAX_DURATION_MS = 4 * 60 * MINUTE_MS;

// Returns null when there is no duration to show. Over 4 hours
// probably means "Finish workout" was pressed late.
export function showDuration(session: WorkoutSession): string | null {
  if (session.endTime === undefined) return null;

  const durationMs = session.endTime - session.time;
  if (durationMs < 0 || durationMs > MAX_DURATION_MS) return null;

  const totalMinutes = Math.floor(durationMs / MINUTE_MS);
  if (totalMinutes < 1) return "Under 1 min";

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${minutes} min`;
}

// Newest start time first. Returns a new array.
export function sortNewestFirst(
  sessions: Array<WorkoutSession>,
): Array<WorkoutSession> {
  return [...sessions].sort((a, b) => b.time - a.time);
}

export function generateId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
