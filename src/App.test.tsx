// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { App } from "./App";
import { initialDatabase, loadDatabase, saveDatabase } from "./storage";
import type { FoodItem, WorkoutSession } from "./types";
import { showTimestamp } from "./utils";

function clickButton(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function expectHalfLoggedSet() {
  const weight = screen.getByLabelText<HTMLInputElement>(
    "Weight in kg for set 1",
  );
  const reps = screen.getByLabelText<HTMLInputElement>("Reps for set 1");
  expect(weight.value).toBe("72.5");
  expect(reps.value).toBe("");
}

beforeEach(() => {
  cleanup();
  window.localStorage.clear();
});

it("keeps a half-logged workout after switching tabs and reopening", () => {
  // Start with one exercise to pick from.
  saveDatabase({
    ...initialDatabase,
    exercises: [{ id: "bench", name: "Bench Press", category: "strength" }],
  });
  const app = render(<App />);

  // Log a weight, but no reps.
  clickButton("Training");
  fireEvent.click(screen.getByText("Sessions"));
  clickButton("Start workout");
  clickButton("Add to workout");
  clickButton("Add set");
  fireEvent.change(screen.getByLabelText("Weight in kg for set 1"), {
    target: { value: "72.5" },
  });
  expectHalfLoggedSet();

  // Switch tabs.
  clickButton("Home");
  expect(screen.queryByText("Workout in progress")).toBeNull();
  clickButton("Training");
  expectHalfLoggedSet();

  // Close the app and open it again.
  app.unmount();
  render(<App />);
  expectHalfLoggedSet();
});

it("saves a finished workout with its end time and clears the draft", () => {
  // Start with a full workout, ready to finish.
  const workout: WorkoutSession = {
    id: "workout",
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
  };
  saveDatabase({ ...initialDatabase, draftSession: workout });
  render(<App />);

  clickButton("Training");
  const beforeFinish = Date.now();
  clickButton("Finish workout");
  const afterFinish = Date.now();

  const saved = loadDatabase();
  expect(saved?.sessions).toEqual([
    { ...workout, endTime: expect.any(Number) },
  ]);
  const endTime = saved?.sessions[0]?.endTime;
  expect(endTime).toBeGreaterThanOrEqual(beforeFinish);
  expect(endTime).toBeLessThanOrEqual(afterFinish);
  expect(saved?.draftSession).toBeNull();
});

// Opens past sessions with one saved session, and returns its heading.
function pastSessionHeading(session: WorkoutSession): string | null {
  saveDatabase({ ...initialDatabase, sessions: [session] });
  render(<App />);
  clickButton("Training");
  fireEvent.click(screen.getByText("Sessions"));
  return screen.getByRole("heading", { level: 3 }).textContent;
}

it("shows the duration of a past session after its date", () => {
  const time = 1760000000000;
  const endTime = time + 52 * 60 * 1000;

  expect(pastSessionHeading({ id: "new", time, endTime, entries: [] })).toBe(
    `${showTimestamp(time)} · 52 min`,
  );
});

it("shows only the date for a past session without an end time", () => {
  const time = 1760000000000;

  expect(pastSessionHeading({ id: "old", time, entries: [] })).toBe(
    showTimestamp(time),
  );
});

function addFoodToMeal(name: string, amount: string, unit: string) {
  fireEvent.change(screen.getByPlaceholderText("Search foods..."), {
    target: { value: name },
  });
  clickButton(name);
  fireEvent.change(screen.getByPlaceholderText("e.g. 100"), {
    target: { value: amount },
  });
  fireEvent.change(screen.getByDisplayValue("Grams"), {
    target: { value: unit },
  });
  clickButton("Add to meal");
}

it("saves each food's name and nutrition when a meal is logged", () => {
  const oats: FoodItem = {
    id: 1,
    name: "Oats",
    calories_per_100g: 375,
    carbs: 60.5,
    protein: 13,
    fat: 7,
    common_portions: [],
  };
  const milk: FoodItem = { ...oats, id: 2, name: "Milk" };
  saveDatabase({ ...initialDatabase, foods: [oats, milk] });
  const app = render(<App />);

  clickButton("Nutrition");
  fireEvent.click(screen.getByText("Meals"));
  addFoodToMeal("Oats", "12.5", "weight");
  addFoodToMeal("Milk", "200", "volume");
  clickButton("Log meal");

  const saved = loadDatabase();
  expect(saved?.meals[0]?.foods).toEqual([
    {
      food: 1,
      name: "Oats",
      quantity: { type: "weight", grams: 12.5 },
      nutrition: {
        calories: 46.875,
        carbs: 7.5625,
        protein: 1.625,
        fat: 0.875,
      },
    },
    {
      food: 2,
      name: "Milk",
      quantity: { type: "volume", milliliters: 200 },
      nutrition: null,
    },
  ]);

  // Rename one food and remove the other. Meal history keeps both names.
  app.unmount();
  saveDatabase({ ...saved!, foods: [{ ...oats, name: "Porridge" }] });
  render(<App />);
  clickButton("Nutrition");
  fireEvent.click(screen.getByText("Meals"));
  expect(screen.getByText("Oats")).toBeTruthy();
  expect(screen.getByText("Milk")).toBeTruthy();
});

function expectCaloriesToday(calories: string) {
  clickButton("Home");
  const label = screen.getByText("kcal today");
  expect(label.previousElementSibling?.textContent).toBe(calories);
}

it("keeps today's calories after a food is edited or removed", () => {
  const oats: FoodItem = {
    id: 1,
    name: "Oats",
    calories_per_100g: 375,
    carbs: 60.5,
    protein: 13,
    fat: 7,
    common_portions: [],
  };
  saveDatabase({ ...initialDatabase, foods: [oats] });
  render(<App />);

  // Log 200 g.
  clickButton("Nutrition");
  fireEvent.click(screen.getByText("Meals"));
  addFoodToMeal("Oats", "200", "weight");
  clickButton("Log meal");
  expectCaloriesToday("750");

  // Edit the food's calories.
  clickButton("Nutrition");
  fireEvent.click(screen.getByText("Food items"));
  fireEvent.change(screen.getByPlaceholderText("Search food items..."), {
    target: { value: "Oats" },
  });
  clickButton("Edit");
  fireEvent.change(screen.getByDisplayValue("375"), {
    target: { value: "100" },
  });
  clickButton("Save changes");
  expect(loadDatabase()?.foods[0]?.calories_per_100g).toBe(100);
  expectCaloriesToday("750");

  // Remove the food.
  clickButton("Nutrition");
  fireEvent.change(screen.getByPlaceholderText("Search food items..."), {
    target: { value: "Oats" },
  });
  clickButton("Remove");
  expect(loadDatabase()?.foods).toEqual([]);
  expectCaloriesToday("750");
});
