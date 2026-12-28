// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { App } from "./App";
import { initialDatabase, saveDatabase } from "./storage";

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
