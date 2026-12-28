// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { App } from "./App";
import { initialDatabase, loadDatabase, saveDatabase } from "./storage";
import type { WorkoutSession } from "./types";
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
