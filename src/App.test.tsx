// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { initialDatabase, loadDatabase, saveDatabase } from "./storage";
import type {
  FoodItem,
  MealEntry,
  MealFoodEntry,
  PhysicalInfo,
  WorkoutSession,
} from "./types";
import { addDays, showDay, showTime, showTimestamp } from "./utils";

function clickButton(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

// Answers the browser's confirm box, and returns it to check the message.
function answerConfirm(answer: boolean) {
  return vi.spyOn(window, "confirm").mockReturnValue(answer);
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

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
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
  clickButton("Sessions");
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
  clickButton("Sessions");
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
  clickButton("Meals");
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
      nutrition: { calories: 750, carbs: 121, protein: 26, fat: 14 },
    },
  ]);

  // Rename one food and remove the other. Meal history keeps both names.
  app.unmount();
  saveDatabase({ ...saved!, foods: [{ ...oats, name: "Porridge" }] });
  render(<App />);
  clickButton("Nutrition");
  clickButton("Meals");
  expect(screen.getByText("Oats")).toBeTruthy();
  expect(screen.getByText("Milk")).toBeTruthy();
});

it("shows the date on Home, and says so when no weight is logged", () => {
  render(<App />);

  expect(screen.getByText(showDay(new Date()))).toBeTruthy();
  expect(screen.getByText("No weight")).toBeTruthy();
});

it("shows the latest weight on Home", () => {
  saveDatabase({
    ...initialDatabase,
    physicalInfo: {
      ...initialDatabase.physicalInfo,
      weight: [{ weightKg: 72.5, timestamp: Date.now() }],
    },
  });
  render(<App />);

  expect(screen.getByText("kg").previousElementSibling?.textContent).toBe(
    "72.5",
  );
  expect(screen.queryByText("No weight")).toBeNull();
});

// Opens Home with one meal today.
function openHomeWithGoal(calories: number, calorieGoal: number | null) {
  saveDatabase({
    ...initialDatabase,
    physicalInfo: { ...initialDatabase.physicalInfo, calorieGoal },
    meals: [
      {
        type: "lunch",
        time: Date.now(),
        foods: [
          {
            food: 1,
            name: "Oats",
            quantity: { type: "weight", grams: 100 },
            nutrition: { calories, carbs: 0, protein: 0, fat: 0 },
          },
        ],
      },
    ],
  });
  render(<App />);
}

// The whole line is read together, but only the calories are green.
function expectGoalLine(eaten: string, goal: string) {
  const calories = screen.getByText(eaten);
  expect(calories.classList).toContain("home__stat-value--accent");
  expect(screen.getByText(goal).className).toBe("home__stat-goal");
  expect(calories.parentElement?.textContent).toBe(`${eaten} ${goal}`);
}

// Opens Home with two meals today, adding up to 95.7 g of carbohydrates,
// 175.2 g of protein and 1,040.4 g of fat.
function openHomeWithMacroGoals(goals: Partial<PhysicalInfo>) {
  const meals = [
    { calories: 500, carbs: 47.3, protein: 100, fat: 1000 },
    { calories: 500, carbs: 48.4, protein: 75.2, fat: 40.4 },
  ];
  saveDatabase({
    ...initialDatabase,
    physicalInfo: { ...initialDatabase.physicalInfo, ...goals },
    meals: meals.map((nutrition) => ({
      type: "lunch",
      time: Date.now(),
      foods: [
        {
          food: 1,
          name: "Oats",
          quantity: { type: "weight", grams: 100 },
          nutrition,
        },
      ],
    })),
  });
  render(<App />);
}

function macroRows() {
  return [...document.querySelectorAll(".home__macro")].map((row) =>
    [...row.children].map((part) => part.textContent),
  );
}

it("shows macros against their goals on Home, in the Log order", () => {
  // Rounding each meal first would give 95 g of carbohydrates.
  openHomeWithMacroGoals({ carbsGoal: 250, proteinGoal: 160, fatGoal: 300 });

  expect(macroRows()).toEqual([
    ["Carbohydrates", "96 of 250 g"],
    ["Protein", "175 of 160 g"],
    ["Fat", "1,040 of 300 g"],
  ]);
});

it("only shows macros that have a goal, below the calorie goal", () => {
  openHomeWithMacroGoals({ calorieGoal: 2200, proteinGoal: 180 });

  expect(macroRows()).toEqual([["Protein", "175 of 180 g"]]);
  expectGoalLine("1,000", "of 2,200 kcal");
  expect(document.querySelector(".home__stats")?.lastElementChild).toBe(
    document.querySelector(".home__macros"),
  );
});

it("shows 0 g on Home when there is a macro goal but no meals", () => {
  saveDatabase({
    ...initialDatabase,
    physicalInfo: { ...initialDatabase.physicalInfo, carbsGoal: 1000 },
  });
  render(<App />);

  expect(macroRows()).toEqual([["Carbohydrates", "0 of 1,000 g"]]);
});

it("doesn't show the macro tile on Home without macro goals", () => {
  openHomeWithMacroGoals({ calorieGoal: 2200 });

  expect(document.querySelector(".home__macros")).toBeNull();
  expect(screen.queryByText("Carbohydrates")).toBeNull();
});

it("works out the calories left on Home from the rounded total", () => {
  // 1,449.5 is shown as 1,450. Without rounding, 750.5 would be left.
  openHomeWithGoal(1449.5, 2200);

  expectGoalLine("1,450", "of 2,200 kcal");
  expect(screen.getByText("750 kcal left")).toBeTruthy();
  expect(screen.queryByText("kcal today")).toBeNull();
  expect(screen.getByText("meal logged")).toBeTruthy();
  expect(screen.getByText("No weight")).toBeTruthy();
});

it("shows calories over the goal on Home", () => {
  openHomeWithGoal(2350, 2200);

  expectGoalLine("2,350", "of 2,200 kcal");
  expect(screen.getByText("150 kcal over")).toBeTruthy();
});

it("keeps the three tiles on Home when there is no goal", () => {
  openHomeWithGoal(103258, null);

  const calories = screen.getByText("kcal today");
  expect(calories.previousElementSibling?.textContent).toBe("103,258");
  expect(calories.closest(".home__stats")?.className).toBe("home__stats");
  expect(screen.queryByText(/kcal (left|over)/)).toBeNull();
});

function expectPer100gLabels() {
  for (const name of ["Calories", "Carbohydrates", "Protein", "Fat"]) {
    expect(screen.getByText(`${name} per 100 g`)).toBeTruthy();
  }
}

it('writes "per 100 g" in the add and edit food forms', () => {
  render(<App />);
  clickButton("Nutrition");

  clickButton("Add");
  expectPer100gLabels();
  clickButton("Cancel");

  fireEvent.change(screen.getByPlaceholderText("Search food items..."), {
    target: { value: initialDatabase.foods[0]!.name },
  });
  fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]!);
  expectPer100gLabels();
});

it("shows nutrition and the number of items in the food list", () => {
  const oats: FoodItem = {
    id: 1,
    name: "Rolled Oats",
    calories_per_100g: 375,
    carbs: 60.5,
    protein: 13,
    fat: 7.5,
    common_portions: [],
  };
  const oatMilk: FoodItem = { ...oats, id: 2, name: "Oat Milk" };
  saveDatabase({ ...initialDatabase, foods: [oats, oatMilk] });
  render(<App />);
  clickButton("Nutrition");
  const search = screen.getByPlaceholderText("Search food items...");

  fireEvent.change(search, { target: { value: "Rolled" } });
  expect(logTotal("kcal")).toBe("375");
  expect(logTotal("Carbohydrates")).toBe("60.5 g");
  expect(logTotal("Protein")).toBe("13 g");
  expect(logTotal("Fat")).toBe("7.5 g");
  expect(screen.getByText("Page 1 of 1 · 1 item")).toBeTruthy();

  fireEvent.change(search, { target: { value: "Oat" } });
  expect(screen.getByText("Page 1 of 1 · 2 items")).toBeTruthy();
});

function expectCaloriesToday(calories: string) {
  clickButton("Home");
  const label = screen.getByText("kcal today");
  expect(label.previousElementSibling?.textContent).toBe(calories);
}

it("counts grams and millilitres in the Log meal form, the same as Home", () => {
  const oats: FoodItem = {
    id: 1,
    name: "Oats",
    calories_per_100g: 375,
    carbs: 60.5,
    protein: 13,
    fat: 7,
    common_portions: [],
  };
  const milk: FoodItem = {
    id: 2,
    name: "Milk",
    calories_per_100g: 50,
    carbs: 4.75,
    protein: 3.5,
    fat: 1.75,
    common_portions: [],
  };
  saveDatabase({ ...initialDatabase, foods: [oats, milk] });
  render(<App />);

  clickButton("Nutrition");
  clickButton("Meals");
  addFoodToMeal("Oats", "200", "weight");
  addFoodToMeal("Milk", "200", "volume");

  // Each food in turn, then the total.
  function shown(label: string) {
    return screen
      .getAllByText(label)
      .map((element) => element.previousElementSibling?.textContent);
  }
  expect(shown("kcal")).toEqual(["750", "100", "850"]);
  expect(shown("Carbohydrates")).toEqual(["121 g", "9.5 g", "130.5 g"]);
  expect(shown("Protein")).toEqual(["26 g", "7 g", "33 g"]);
  expect(shown("Fat")).toEqual(["14 g", "3.5 g", "17.5 g"]);
  expect(screen.getByText("200 g + 200 ml")).toBeTruthy();

  clickButton("Log meal");
  expectCaloriesToday("850");
});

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
  clickButton("Meals");
  addFoodToMeal("Oats", "200", "weight");
  clickButton("Log meal");
  expectCaloriesToday("750");

  // Edit the food's calories.
  clickButton("Nutrition");
  clickButton("Food items");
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
  answerConfirm(true);
  clickButton("Nutrition");
  fireEvent.change(screen.getByPlaceholderText("Search food items..."), {
    target: { value: "Oats" },
  });
  clickButton("Remove");
  expect(loadDatabase()?.foods).toEqual([]);
  expectCaloriesToday("750");
});

const loggedOats: MealFoodEntry = {
  food: 1,
  name: "Oats",
  quantity: { type: "weight", grams: 12.5 },
  nutrition: { calories: 46.875, carbs: 7.5625, protein: 1.625, fat: 0.875 },
};
const loggedRice: MealFoodEntry = {
  food: 2,
  name: "Rice",
  quantity: { type: "weight", grams: 100 },
  nutrition: { calories: 130, carbs: 28, protein: 2.5, fat: 0.25 },
};
const loggedMilk: MealFoodEntry = {
  food: 3,
  name: "Milk",
  quantity: { type: "volume", milliliters: 200 },
  nutrition: { calories: 100, carbs: 9.5, protein: 7, fat: 3.5 },
};
const MILLILITRE_NOTE = "Foods in millilitres are estimates.";

// Opens the Log tab with these meals saved. There are no saved foods,
// so names and totals can only come from the meals.
function openLog(meals: Array<MealEntry>) {
  saveDatabase({ ...initialDatabase, foods: [], meals });
  render(<App />);
  clickButton("Log");
}

function logTotal(label: string) {
  return screen.getByText(label).previousElementSibling?.textContent;
}

it("shows today's totals and meals in the Log tab", () => {
  const time = Date.now();
  openLog([
    { type: "breakfast", foods: [loggedOats, loggedRice], time },
    { type: "lunch", foods: [loggedRice], time },
  ]);

  expect(
    screen.getByRole("heading", { name: showDay(new Date()) }),
  ).toBeTruthy();
  expect(logTotal("kcal")).toBe("307");
  expect(logTotal("Carbohydrates")).toBe("63.6 g");
  expect(logTotal("Protein")).toBe("6.6 g");
  expect(logTotal("Fat")).toBe("1.4 g");

  expect(screen.getByText("Breakfast")).toBeTruthy();
  expect(screen.getByText("Lunch")).toBeTruthy();
  expect(screen.getAllByText(showTime(time))).toHaveLength(2);
  expect(screen.getByText("Oats")).toBeTruthy();
  expect(screen.getByText("12.5 g")).toBeTruthy();
  expect(screen.getAllByText("Rice")).toHaveLength(2);
  expect(screen.queryByText("No meals logged.")).toBeNull();
  expect(screen.queryByText(MILLILITRE_NOTE)).toBeNull();

  // Home shows the same calories.
  expectCaloriesToday("307");
});

it("counts foods in millilitres and shows a note in the Log tab", () => {
  openLog([
    { type: "snack", foods: [loggedRice, loggedMilk], time: Date.now() },
  ]);

  expect(screen.getByText(MILLILITRE_NOTE)).toBeTruthy();
  expect(logTotal("kcal")).toBe("230");
  expect(logTotal("Carbohydrates")).toBe("37.5 g");
  expect(logTotal("Protein")).toBe("9.5 g");
  expect(logTotal("Fat")).toBe("3.8 g");
  expect(screen.getByText("Milk")).toBeTruthy();
  expect(screen.getByText("200 ml")).toBeTruthy();

  // Home counts them too.
  expectCaloriesToday("230");
});

it("says so in the Log tab when there are no meals today", () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  openLog([{ type: "dinner", foods: [loggedMilk], time: yesterday.getTime() }]);

  expect(screen.getByText("No meals logged.")).toBeTruthy();
  expect(logTotal("kcal")).toBe("0");
  expect(screen.queryByText("Dinner")).toBeNull();
  expect(screen.queryByText(MILLILITRE_NOTE)).toBeNull();
});

function todayAt(hour: number): number {
  return new Date().setHours(hour, 0, 0, 0);
}

// A workout with one exercise and one set.
function workoutAt(time: number, exerciseName: string): WorkoutSession {
  return {
    id: exerciseName,
    time,
    entries: [
      {
        id: `${exerciseName} entry`,
        exerciseId: "exercise",
        exerciseName,
        order: 1,
        type: "strength",
        sets: [{ id: "set", weightKg: 72.5, reps: 8 }],
      },
    ],
  };
}

// Opens the Log tab with these workouts saved. There are no saved
// exercises, so names can only come from the workouts.
function openLogWithWorkouts(
  sessions: Array<WorkoutSession>,
  draftSession: WorkoutSession | null = null,
) {
  saveDatabase({ ...initialDatabase, sessions, draftSession });
  render(<App />);
  clickButton("Log");
}

it("shows a workout's start time, duration and exercises in the Log tab", () => {
  const time = todayAt(18);
  const endTime = time + 52 * 60 * 1000;
  openLogWithWorkouts([{ ...workoutAt(time, "Bench Press"), endTime }]);

  const title = screen.getByText("Workout");
  expect(title.nextElementSibling?.textContent).toBe(
    `${showTime(time)} · 52 min`,
  );
  expect(screen.getByText("Bench Press")).toBeTruthy();
  expect(screen.queryByText("72.5 kg × 8")).toBeNull();
  expect(screen.queryByText("No workouts logged.")).toBeNull();
});

it("shows only the start time in the Log tab without an end time", () => {
  const time = todayAt(18);
  openLogWithWorkouts([workoutAt(time, "Bench Press")]);

  const title = screen.getByText("Workout");
  expect(title.nextElementSibling?.textContent).toBe(showTime(time));
});

it("shows the earliest workout first in the Log tab", () => {
  // Saved in the wrong order, so the Log tab has to sort them.
  openLogWithWorkouts([
    workoutAt(todayAt(18), "Squat"),
    workoutAt(todayAt(7), "Bench Press"),
  ]);

  const names = screen
    .getAllByText(/^(Squat|Bench Press)$/)
    .map((element) => element.textContent);
  expect(names).toEqual(["Bench Press", "Squat"]);
});

it("says so in the Log tab when there are no workouts today", () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  openLogWithWorkouts([workoutAt(yesterday.getTime(), "Bench Press")]);

  expect(screen.getByText("No workouts logged.")).toBeTruthy();
  expect(screen.queryByText("Bench Press")).toBeNull();
});

it("doesn't show an unfinished workout in the Log tab", () => {
  openLogWithWorkouts([], workoutAt(todayAt(18), "Bench Press"));

  expect(screen.getByText("No workouts logged.")).toBeTruthy();
  expect(screen.queryByText("Bench Press")).toBeNull();
});

// Opens Home with these workouts saved.
function openHomeWithWorkouts(
  sessions: Array<WorkoutSession>,
  draftSession: WorkoutSession | null = null,
) {
  saveDatabase({ ...initialDatabase, sessions, draftSession });
  render(<App />);
  expect(screen.getByText("Today's workouts")).toBeTruthy();
}

// The text next to each "Workout" on Home, from top to bottom.
function homeWorkoutDetails() {
  return screen
    .getAllByText("Workout")
    .map((title) => title.nextElementSibling?.textContent);
}

it("shows a workout's number of exercises and duration on Home", () => {
  const time = todayAt(18);
  const endTime = time + 52 * 60 * 1000;
  const entries = ["Bench Press", "Squat", "Deadlift"].flatMap(
    (name) => workoutAt(time, name).entries,
  );
  openHomeWithWorkouts([{ id: "workout", time, endTime, entries }]);

  expect(homeWorkoutDetails()).toEqual(["3 exercises · 52 min"]);
  expect(screen.queryByText("No workouts logged today.")).toBeNull();
});

it("shows only the number of exercises on Home without an end time", () => {
  openHomeWithWorkouts([workoutAt(todayAt(18), "Bench Press")]);

  expect(homeWorkoutDetails()).toEqual(["1 exercise"]);
});

it("shows the earliest workout first on Home", () => {
  const morning = todayAt(7);
  const evening = todayAt(18);
  // Saved in the wrong order, so Home has to sort them.
  openHomeWithWorkouts([
    { ...workoutAt(evening, "Squat"), endTime: evening + 30 * 60 * 1000 },
    { ...workoutAt(morning, "Bench Press"), endTime: morning + 45 * 60 * 1000 },
  ]);

  expect(homeWorkoutDetails()).toEqual([
    "1 exercise · 45 min",
    "1 exercise · 30 min",
  ]);
});

it("says so on Home when there are no workouts today", () => {
  const yesterday = addDays(new Date(), -1).setHours(12);
  openHomeWithWorkouts([workoutAt(yesterday, "Bench Press")]);

  expect(screen.getByText("No workouts logged today.")).toBeTruthy();
  expect(screen.queryByText("Workout")).toBeNull();
});

it("doesn't show an unfinished workout on Home", () => {
  openHomeWithWorkouts([], workoutAt(todayAt(18), "Bench Press"));

  expect(screen.getByText("No workouts logged today.")).toBeTruthy();
  expect(screen.queryByText("Workout")).toBeNull();
});

function expectLogDay(day: Date) {
  expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
    showDay(day),
  );
}

function isNextDayDisabled(): boolean {
  return screen.getByRole<HTMLButtonElement>("button", { name: "Next day" })
    .disabled;
}

it("opens the Log tab on today, and again after leaving it", () => {
  openLog([]);
  expectLogDay(new Date());
  expect(isNextDayDisabled()).toBe(true);

  clickButton("Previous day");
  expectLogDay(addDays(new Date(), -1));

  clickButton("Home");
  clickButton("Log");
  expectLogDay(new Date());
  expect(isNextDayDisabled()).toBe(true);
});

it("shows the chosen day's meals, workouts and totals in the Log tab", () => {
  const yesterday = addDays(new Date(), -1).setHours(12);
  saveDatabase({
    ...initialDatabase,
    foods: [],
    meals: [
      { type: "dinner", foods: [loggedOats, loggedMilk], time: yesterday },
      { type: "lunch", foods: [loggedRice], time: todayAt(12) },
    ],
    sessions: [
      workoutAt(yesterday, "Squat"),
      workoutAt(todayAt(12), "Bench Press"),
    ],
  });
  render(<App />);
  clickButton("Log");

  function expectToday() {
    expectLogDay(new Date());
    expect(logTotal("kcal")).toBe("130");
    expect(screen.getByText("Lunch")).toBeTruthy();
    expect(screen.getByText("Bench Press")).toBeTruthy();
    expect(screen.queryByText("Dinner")).toBeNull();
    expect(screen.queryByText("Squat")).toBeNull();
    expect(screen.queryByText(MILLILITRE_NOTE)).toBeNull();
    expect(isNextDayDisabled()).toBe(true);
  }
  expectToday();

  // Yesterday.
  clickButton("Previous day");
  expectLogDay(addDays(new Date(), -1));
  expect(logTotal("kcal")).toBe("147");
  expect(logTotal("Carbohydrates")).toBe("17.1 g");
  expect(logTotal("Protein")).toBe("8.6 g");
  expect(logTotal("Fat")).toBe("4.4 g");
  expect(screen.getByText("Dinner")).toBeTruthy();
  expect(screen.getByText("Squat")).toBeTruthy();
  expect(screen.queryByText("Lunch")).toBeNull();
  expect(screen.queryByText("Bench Press")).toBeNull();
  expect(screen.getByText(MILLILITRE_NOTE)).toBeTruthy();
  expect(isNextDayDisabled()).toBe(false);

  // The day before has nothing.
  clickButton("Previous day");
  expect(logTotal("kcal")).toBe("0");
  expect(screen.getByText("No meals logged.")).toBeTruthy();
  expect(screen.getByText("No workouts logged.")).toBeTruthy();

  // Forward to today, and no further.
  clickButton("Next day");
  clickButton("Next day");
  expectToday();
  clickButton("Next day");
  expectToday();
});

it("lets the Log tab reach the new day when open past midnight", () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 31, 23, 50));
  openLog([]);
  expect(isNextDayDisabled()).toBe(true);

  vi.setSystemTime(new Date(2027, 0, 1, 0, 10));
  clickButton("Previous day");
  clickButton("Next day");
  expectLogDay(new Date(2026, 11, 31));
  expect(isNextDayDisabled()).toBe(false);

  clickButton("Next day");
  expectLogDay(new Date(2027, 0, 1));
  expect(isNextDayDisabled()).toBe(true);
});

const WEIGHT_PROBLEM = "Enter a weight greater than 0.";

// Opens the Profile form with a complete profile and one past weight.
function openProfileForm(changes: Partial<PhysicalInfo> = {}) {
  saveDatabase({
    ...initialDatabase,
    physicalInfo: {
      name: "Sam",
      height: 175,
      sex: "other",
      birthdate: { day: 4, month: 7, year: 1990 },
      fitness_level: { type: "FitnessCategory", category: "active" },
      calorieGoal: null,
      carbsGoal: null,
      proteinGoal: null,
      fatGoal: null,
      weight: [{ weightKg: 70, timestamp: 1760000000000 }],
      ...changes,
    },
  });
  render(<App />);
  clickButton("Profile");
  clickButton("Edit");
}

function weightBox() {
  return screen.getByPlaceholderText<HTMLInputElement>("e.g. 77");
}

function typeWeight(value: string) {
  fireEvent.change(weightBox(), { target: { value } });
}

function typeName(value: string) {
  fireEvent.change(screen.getByPlaceholderText("Your name"), {
    target: { value },
  });
}

function savedWeights() {
  return loadDatabase()?.physicalInfo.weight.map((entry) => entry.weightKg);
}

it("logs a typed weight when the profile is saved", () => {
  openProfileForm();
  typeName("Alex");
  typeWeight("72.5");
  clickButton("Save changes");

  expect(loadDatabase()?.physicalInfo.name).toBe("Alex");
  expect(savedWeights()).toEqual([70, 72.5]);
});

it("logs a typed weight on save when it is the only change", () => {
  openProfileForm();
  typeWeight("72.5");
  clickButton("Save changes");

  expect(savedWeights()).toEqual([70, 72.5]);
});

it("saves the profile without logging a weight when the box is empty", () => {
  openProfileForm();
  typeName("Alex");
  clickButton("Save changes");

  expect(loadDatabase()?.physicalInfo.name).toBe("Alex");
  expect(savedWeights()).toEqual([70]);
});

it("logs a weight only once when it is logged before saving", () => {
  openProfileForm();
  typeWeight("72.5");
  clickButton("Log weight");
  typeName("Alex");
  clickButton("Save changes");

  expect(loadDatabase()?.physicalInfo.name).toBe("Alex");
  expect(savedWeights()).toEqual([70, 72.5]);
});

it("keeps an invalid weight in the box and doesn't save the profile", () => {
  openProfileForm();
  typeName("Alex");
  typeWeight("0");
  clickButton("Save changes");

  expect(screen.getByText(WEIGHT_PROBLEM)).toBeTruthy();
  expect(weightBox().value).toBe("0");
  expect(loadDatabase()?.physicalInfo.name).toBe("Sam");
  expect(savedWeights()).toEqual([70]);
});

it("keeps an invalid weight in the box after leaving it", () => {
  openProfileForm();
  typeWeight("0");
  fireEvent.blur(weightBox());

  expect(screen.getByText(WEIGHT_PROBLEM)).toBeTruthy();
  expect(weightBox().value).toBe("0");
});

it("shows profile details in sentence case, and the name as typed", () => {
  saveDatabase({
    ...initialDatabase,
    physicalInfo: {
      name: "sam de Souza",
      height: 175,
      sex: "male",
      birthdate: { day: 4, month: 7, year: 1990 },
      fitness_level: {
        type: "FitnessCategory",
        category: "moderately active",
      },
      calorieGoal: null,
      carbsGoal: null,
      proteinGoal: null,
      fatGoal: null,
      weight: [],
    },
  });
  render(<App />);
  clickButton("Profile");

  expect(screen.getByText("sam de Souza")).toBeTruthy();
  expect(screen.getByText("Male")).toBeTruthy();
  expect(screen.getByText("Moderately active")).toBeTruthy();
});

it("says so on Profile until a weight is logged", () => {
  render(<App />);
  clickButton("Profile");
  expect(screen.getByText("No weight logged.")).toBeTruthy();

  clickButton("Edit");
  typeWeight("72.5");
  clickButton("Log weight");
  expect(screen.queryByText("No weight logged.")).toBeNull();
  expect(screen.getByText("72.5 kg")).toBeTruthy();
});

const EMPTY_VALUE_CLASS = "physical-info__stat-value--empty";
const EMPTY_SELECT_CLASS = "physical-info__select--empty";
const PLACEHOLDER = "Choose an option";

// The value next to a label on Profile, when not editing.
function profileValue(label: string): Element {
  return screen.getByText(label).nextElementSibling!;
}

function choose(current: string, value: string) {
  fireEvent.change(screen.getByDisplayValue(current), { target: { value } });
}

it("shows muted text for everything not set on a new profile", () => {
  render(<App />);
  clickButton("Profile");

  for (const label of [
    "Name",
    "Sex",
    "Height",
    "Date of birth",
    "Activity level",
    "Daily calorie goal",
  ]) {
    expect(profileValue(label).textContent).toBe("Not set");
    expect(profileValue(label).classList).toContain(EMPTY_VALUE_CLASS);
  }
  expect(profileValue("Latest weight").textContent).toBe("Not logged");
  expect(profileValue("Latest weight").classList).toContain(EMPTY_VALUE_CLASS);
});

it("saves a new profile with sex and activity level not set", () => {
  render(<App />);
  clickButton("Profile");
  clickButton("Edit");
  expect(screen.getAllByDisplayValue(PLACEHOLDER)).toHaveLength(2);

  typeName("Alex");
  fireEvent.change(screen.getByPlaceholderText("e.g. 181"), {
    target: { value: "175" },
  });
  const [day, month] = screen.getAllByPlaceholderText("1");
  fireEvent.change(day!, { target: { value: "4" } });
  fireEvent.change(month!, { target: { value: "7" } });
  fireEvent.change(screen.getByPlaceholderText("1990"), {
    target: { value: "1990" },
  });
  clickButton("Save changes");

  const saved = loadDatabase()?.physicalInfo;
  expect(saved?.name).toBe("Alex");
  expect(saved?.sex).toBeNull();
  expect(saved?.fitness_level).toBeNull();
  expect(profileValue("Sex").textContent).toBe("Not set");
  expect(profileValue("Activity level").textContent).toBe("Not set");
  expect(profileValue("Name").classList).not.toContain(EMPTY_VALUE_CLASS);
});

it("shows a placeholder that can't be selected until a value is chosen", () => {
  openProfileForm({ sex: null, fitness_level: null });
  const selects = screen.getAllByDisplayValue<HTMLSelectElement>(PLACEHOLDER);
  expect(selects).toHaveLength(2);
  for (const select of selects) {
    expect(select.selectedOptions[0]?.disabled).toBe(true);
    expect(select.classList).toContain(EMPTY_SELECT_CLASS);
  }
  expect(screen.queryByRole("option", { name: "Not set" })).toBeNull();

  const [sex, activity] = selects;
  fireEvent.change(sex!, { target: { value: "female" } });
  fireEvent.change(activity!, { target: { value: "sedentary" } });
  expect(screen.queryByText(PLACEHOLDER)).toBeNull();
  for (const select of selects) {
    expect(select.classList).not.toContain(EMPTY_SELECT_CLASS);
  }

  clickButton("Save changes");
  expect(profileValue("Sex").textContent).toBe("Female");
  expect(profileValue("Activity level").textContent).toBe("Sedentary");
  expect(profileValue("Sex").classList).not.toContain(EMPTY_VALUE_CLASS);
});

it("lets a chosen sex and activity level be changed but not cleared", () => {
  openProfileForm();
  expect(screen.queryByText(PLACEHOLDER)).toBeNull();

  choose("Other", "female");
  choose("Active", "very active");
  clickButton("Save changes");
  expect(profileValue("Sex").textContent).toBe("Female");
  expect(profileValue("Activity level").textContent).toBe("Very active");
});

it("saves daily energy expenditure on a profile with no activity level", () => {
  openProfileForm({ fitness_level: null });
  fireEvent.click(screen.getByLabelText("Daily energy expenditure"));
  choose("0", "2500");
  clickButton("Save changes");

  expect(loadDatabase()?.physicalInfo.fitness_level).toEqual({
    type: "EnergyExpenditure",
    daily_expenditure_calories: 2500,
  });
  expect(profileValue("Activity level").textContent).toBe("2,500 kcal/day");
});

// All the goal boxes have the same placeholder, so find them by name.
function goalBox(name = "calorieGoal") {
  const box = screen
    .getAllByPlaceholderText<HTMLInputElement>("Optional")
    .find((input) => input.name === name);
  if (!box) throw new Error(`No box called ${name}`);
  return box;
}

function typeGoal(value: string, name = "calorieGoal") {
  fireEvent.change(goalBox(name), { target: { value } });
}

const GOAL_PROBLEM = "Enter a whole number from 1,200 to 6,000";

it("saves, changes and clears a daily calorie goal", () => {
  openProfileForm();
  typeGoal("2200");
  clickButton("Save changes");
  expect(loadDatabase()?.physicalInfo.calorieGoal).toBe(2200);
  expect(profileValue("Daily calorie goal").textContent).toBe("2,200 kcal");

  clickButton("Edit");
  expect(goalBox().value).toBe("2200");
  typeGoal("1800");
  clickButton("Save changes");
  expect(loadDatabase()?.physicalInfo.calorieGoal).toBe(1800);

  clickButton("Edit");
  typeGoal("");
  clickButton("Save changes");
  expect(loadDatabase()?.physicalInfo.calorieGoal).toBeNull();
  expect(profileValue("Daily calorie goal").textContent).toBe("Not set");
});

it("keeps an invalid calorie goal in the box and doesn't save it", () => {
  openProfileForm({ calorieGoal: 2200 });
  typeGoal("1199");
  expect(screen.queryByText(GOAL_PROBLEM)).toBeNull();
  clickButton("Save changes");

  expect(screen.getByText(GOAL_PROBLEM)).toBeTruthy();
  expect(goalBox().value).toBe("1199");
  expect(loadDatabase()?.physicalInfo.calorieGoal).toBe(2200);
});

it("shows the calorie goal error after leaving the box", () => {
  openProfileForm();
  typeGoal("2000.5");
  fireEvent.blur(goalBox());

  expect(screen.getByText(GOAL_PROBLEM)).toBeTruthy();
});

it("keeps the calorie goal when a weight is logged", () => {
  openProfileForm({ calorieGoal: 2200 });
  typeWeight("72.5");
  clickButton("Log weight");

  expect(loadDatabase()?.physicalInfo.calorieGoal).toBe(2200);
});

it("shows the macro goals below the calorie goal, in the Log order", () => {
  openProfileForm();
  const boxes = screen.getAllByPlaceholderText<HTMLInputElement>("Optional");
  expect(boxes.map((box) => box.previousElementSibling?.textContent)).toEqual([
    "Daily calorie goal (kcal)",
    "Daily carbohydrates goal (g)",
    "Daily protein goal (g)",
    "Daily fat goal (g)",
  ]);

  clickButton("Cancel");
  const labels = screen
    .getAllByText(/^Daily .* goal$/)
    .map((label) => label.textContent);
  expect(labels).toEqual([
    "Daily calorie goal",
    "Daily carbohydrates goal",
    "Daily protein goal",
    "Daily fat goal",
  ]);
});

describe.each([
  ["carbsGoal", "Daily carbohydrates goal", 1000, "1,000"],
  ["proteinGoal", "Daily protein goal", 400, "400"],
  ["fatGoal", "Daily fat goal", 300, "300"],
] as const)("%s on Profile", (name, label, max, shownMax) => {
  const problem = `Enter a whole number from 20 to ${shownMax}`;

  it("is saved, changed and cleared, leaving the other goals alone", () => {
    const goals = {
      calorieGoal: 2200,
      carbsGoal: 250,
      proteinGoal: 160,
      fatGoal: 70,
    };
    openProfileForm({ ...goals, [name]: null });
    typeGoal(String(max), name);
    clickButton("Save changes");
    expect(loadDatabase()?.physicalInfo).toMatchObject({
      ...goals,
      [name]: max,
    });
    expect(profileValue(label).textContent).toBe(`${shownMax} g`);

    clickButton("Edit");
    expect(goalBox(name).value).toBe(String(max));
    typeGoal("90", name);
    clickButton("Save changes");
    expect(loadDatabase()?.physicalInfo[name]).toBe(90);

    clickButton("Edit");
    typeGoal("", name);
    clickButton("Save changes");
    expect(loadDatabase()?.physicalInfo).toMatchObject({
      ...goals,
      [name]: null,
    });
    expect(profileValue(label).textContent).toBe("Not set");
  });

  it("stays in the box and isn't saved when invalid", () => {
    openProfileForm({ [name]: 100 });
    typeGoal("19", name);
    expect(screen.queryByText(problem)).toBeNull();
    clickButton("Save changes");

    expect(screen.getByText(problem)).toBeTruthy();
    expect(goalBox(name).value).toBe("19");
    expect(loadDatabase()?.physicalInfo[name]).toBe(100);
  });

  it("shows its error after leaving the box", () => {
    openProfileForm();
    typeGoal("100.5", name);
    fireEvent.blur(goalBox(name));

    expect(screen.getByText(problem)).toBeTruthy();
  });

  it("is kept when a weight is logged", () => {
    openProfileForm({ [name]: 100 });
    typeWeight("72.5");
    clickButton("Log weight");

    expect(loadDatabase()?.physicalInfo[name]).toBe(100);
  });
});

// Written by hand, like data saved before "Not set" was added.
it.each([
  [{ type: "FitnessCategory", category: "sedentary" }, "Sedentary"],
  [
    { type: "EnergyExpenditure", daily_expenditure_calories: 2500 },
    "2,500 kcal/day",
  ],
])("keeps an already saved profile unchanged: %j", (fitness_level, shown) => {
  const physicalInfo = {
    name: "Sam",
    height: 175,
    sex: "male",
    birthdate: { day: 4, month: 7, year: 1990 },
    fitness_level,
    weight: [{ weightKg: 72.5, timestamp: 1760000000000 }],
  };
  window.localStorage.setItem(
    "database",
    JSON.stringify({ physicalInfo, foods: [], meals: [] }),
  );
  render(<App />);
  clickButton("Profile");

  expect(loadDatabase()?.physicalInfo).toEqual({
    ...physicalInfo,
    calorieGoal: null,
    carbsGoal: null,
    proteinGoal: null,
    fatGoal: null,
  });
  expect(profileValue("Sex").textContent).toBe("Male");
  expect(profileValue("Activity level").textContent).toBe(shown);

  // Saving another change keeps them too.
  clickButton("Edit");
  typeName("Alex");
  clickButton("Save changes");
  expect(loadDatabase()?.physicalInfo).toEqual({
    ...physicalInfo,
    calorieGoal: null,
    carbsGoal: null,
    proteinGoal: null,
    fatGoal: null,
    name: "Alex",
  });
});

it("asks before removing an exercise", () => {
  saveDatabase({
    ...initialDatabase,
    exercises: [{ id: "bench", name: "Bench Press", category: "strength" }],
  });
  render(<App />);
  clickButton("Training");
  fireEvent.click(screen.getByText("Bench Press"));

  const confirm = answerConfirm(false);
  clickButton("Remove exercise");
  expect(confirm).toHaveBeenCalledWith(
    "Remove Bench Press? You can't undo this.",
  );
  expect(loadDatabase()?.exercises).toHaveLength(1);

  answerConfirm(true);
  clickButton("Remove exercise");
  expect(loadDatabase()?.exercises).toEqual([]);
});

it("doesn't ask when a routine still uses the exercise", () => {
  saveDatabase({
    ...initialDatabase,
    exercises: [{ id: "bench", name: "Bench Press", category: "strength" }],
    routines: [
      {
        id: "push",
        name: "Push Day",
        exercises: [{ exerciseId: "bench", order: 1 }],
      },
    ],
  });
  render(<App />);
  clickButton("Training");
  fireEvent.click(screen.getByText("Bench Press"));

  const confirm = answerConfirm(true);
  clickButton("Remove exercise");
  expect(confirm).not.toHaveBeenCalled();
  expect(screen.getByRole("alert").textContent).toBe(
    "Used in Push Day. Remove it from that routine first.",
  );
  expect(loadDatabase()?.exercises).toHaveLength(1);
});

it("asks before removing a routine", () => {
  saveDatabase({
    ...initialDatabase,
    routines: [{ id: "push", name: "Push Day", exercises: [] }],
  });
  render(<App />);
  clickButton("Training");
  clickButton("Routines");
  fireEvent.click(screen.getByText("Push Day"));

  const confirm = answerConfirm(false);
  clickButton("Remove routine");
  expect(confirm).toHaveBeenCalledWith("Remove Push Day? You can't undo this.");
  expect(loadDatabase()?.routines).toHaveLength(1);

  answerConfirm(true);
  clickButton("Remove routine");
  expect(loadDatabase()?.routines).toEqual([]);
});

it("asks before removing a saved food", () => {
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
  clickButton("Nutrition");
  fireEvent.change(screen.getByPlaceholderText("Search food items..."), {
    target: { value: "Oats" },
  });

  const confirm = answerConfirm(false);
  clickButton("Remove");
  expect(confirm).toHaveBeenCalledWith("Remove Oats? You can't undo this.");
  expect(loadDatabase()?.foods).toEqual([oats]);

  answerConfirm(true);
  clickButton("Remove");
  expect(loadDatabase()?.foods).toEqual([]);
});

const oatsWithBowl: FoodItem = {
  id: 1,
  name: "Oats",
  calories_per_100g: 375,
  carbs: 60.5,
  protein: 13,
  fat: 7,
  common_portions: [{ name: "1 bowl", amount: { type: "weight", grams: 50 } }],
};

// Opens the edit form for a food with one portion and one logged meal.
// Returns the saved data, to compare with later.
function openFoodWithPortion() {
  saveDatabase({
    ...initialDatabase,
    foods: [oatsWithBowl],
    meals: [{ type: "breakfast", foods: [loggedOats], time: 1760000000000 }],
  });
  render(<App />);
  clickButton("Nutrition");
  fireEvent.change(screen.getByPlaceholderText("Search food items..."), {
    target: { value: "Oats" },
  });
  clickButton("Edit");
  expect(isSaveDisabled()).toBe(true);
  return loadDatabase()!;
}

function isSaveDisabled(): boolean {
  return screen.getByRole<HTMLButtonElement>("button", { name: "Save changes" })
    .disabled;
}

function addCupPortion() {
  fireEvent.change(screen.getByPlaceholderText("e.g. 1 cup"), {
    target: { value: "1 cup" },
  });
  fireEvent.click(screen.getByLabelText("Volume (ml)"));
  fireEvent.change(screen.getByPlaceholderText("e.g. 250"), {
    target: { value: "240" },
  });
  clickButton("Add portion");
}

it("keeps a removed portion when the food edit is cancelled", () => {
  const before = openFoodWithPortion();
  const confirm = answerConfirm(true);

  clickButton("Remove");
  expect(confirm).not.toHaveBeenCalled();
  expect(screen.getByText("No portions added yet.")).toBeTruthy();
  expect(loadDatabase()).toEqual(before);

  clickButton("Cancel");
  expect(loadDatabase()).toEqual(before);
  clickButton("Edit");
  expect(screen.getByText("1 bowl — 50 g")).toBeTruthy();
  expect(isSaveDisabled()).toBe(true);
});

it("drops an added portion when the food edit is cancelled", () => {
  const before = openFoodWithPortion();

  addCupPortion();
  expect(screen.getByText("1 cup — 240 ml")).toBeTruthy();
  expect(loadDatabase()).toEqual(before);

  clickButton("Cancel");
  expect(loadDatabase()).toEqual(before);
  clickButton("Edit");
  expect(screen.queryByText("1 cup — 240 ml")).toBeNull();
  expect(isSaveDisabled()).toBe(true);
});

it("removes a portion when the food is saved, and leaves meals alone", () => {
  const before = openFoodWithPortion();

  clickButton("Remove");
  clickButton("Save changes");
  expect(loadDatabase()).toEqual({
    ...before,
    foods: [{ ...oatsWithBowl, common_portions: [] }],
  });
});

it("adds a portion when the food is saved, and leaves meals alone", () => {
  const before = openFoodWithPortion();

  addCupPortion();
  clickButton("Save changes");
  expect(loadDatabase()).toEqual({
    ...before,
    foods: [
      {
        ...oatsWithBowl,
        common_portions: [
          ...oatsWithBowl.common_portions,
          { name: "1 cup", amount: { type: "volume", milliliters: 240 } },
        ],
      },
    ],
  });
});

it("turns on Save changes when only the portions change", () => {
  openFoodWithPortion();

  addCupPortion();
  expect(isSaveDisabled()).toBe(false);

  // Removing the new portion again leaves nothing to save.
  fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[1]!);
  expect(isSaveDisabled()).toBe(true);

  clickButton("Remove");
  expect(isSaveDisabled()).toBe(false);
});

it("names the meal on its Remove button, and asks before removing it", () => {
  const breakfast: MealEntry = {
    type: "breakfast",
    foods: [loggedOats],
    time: 1760000000000,
  };
  const lunch: MealEntry = {
    type: "lunch",
    foods: [loggedRice],
    time: 1760015000000,
  };
  saveDatabase({ ...initialDatabase, meals: [breakfast, lunch] });
  render(<App />);
  clickButton("Nutrition");
  clickButton("Meals");

  const name = `Remove breakfast from ${showTimestamp(breakfast.time)}`;
  expect(screen.getByRole("button", { name }).textContent).toBe("Remove");

  const confirm = answerConfirm(false);
  clickButton(name);
  expect(confirm).toHaveBeenCalledWith(`${name}? You can't undo this.`);
  expect(loadDatabase()?.meals).toEqual([breakfast, lunch]);

  answerConfirm(true);
  clickButton(name);
  expect(loadDatabase()?.meals).toEqual([lunch]);
});
