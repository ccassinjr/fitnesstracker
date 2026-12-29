import { describe, expect, it } from "vitest";
import { searchFoods } from "./fuzzy";
import type { FoodItem } from "./types";

function foodsNamed(...names: Array<string>): Array<FoodItem> {
  return names.map((name, id) => ({
    id,
    name,
    calories_per_100g: 100,
    carbs: 1,
    protein: 1,
    fat: 1,
    common_portions: [],
  }));
}

function namesFound(query: string, ...names: Array<string>): Array<string> {
  return searchFoods(query, foodsNamed(...names)).map(({ food }) => food.name);
}

// The letters that would be highlighted in the first result.
function highlighted(query: string, name: string): string | undefined {
  const match = searchFoods(query, foodsNamed(name))[0];
  return match?.matchIndices.map((i) => name[i]).join("");
}

describe("searchFoods", () => {
  it("returns nothing for an empty search", () => {
    expect(namesFound("  ", "Apple")).toEqual([]);
  });

  it("finds the words in any order, shortest name first", () => {
    expect(
      namesFound(
        "boiled egg",
        "Eggs, Chicken, Whole, Boiled",
        "Eggs, Chicken, Whole, Raw",
        "Eggs, Duck, Boiled and Salted",
        "Egg, Boiled",
      ),
    ).toEqual([
      "Egg, Boiled",
      "Eggs, Chicken, Whole, Boiled",
      "Eggs, Duck, Boiled and Salted",
    ]);
  });

  it("needs every word, and ignores capitals and commas", () => {
    const grilled = "Chicken, Breast, Grilled Without Skin, Meat Only";
    const names = [grilled, "Chicken, Breast, Casseroled", "Grilled Chicken"];
    expect(namesFound("grilled chicken breast", ...names)).toEqual([grilled]);
    expect(namesFound("GRILLED, chicken,breast", ...names)).toEqual([grilled]);
  });

  it("puts foods with every word before fuzzy matches, without repeats", () => {
    expect(
      namesFound("olive oil", "Olive Boil", "Olive Oil Hummus", "Oil, Olive"),
    ).toEqual(["Oil, Olive", "Olive Oil Hummus", "Olive Boil"]);
  });

  it("only matches the start of a word", () => {
    // "Boiled" contains "oil", but doesn't start with it.
    expect(namesFound("oil", "Boiled Ham", "Sunflower Oil")).toEqual([
      "Sunflower Oil",
    ]);
  });

  it("still finds a food after a small typo", () => {
    expect(namesFound("chiken breast", "Salmon", "Chicken Breast")).toEqual([
      "Chicken Breast",
    ]);
  });

  it("returns the letters to highlight", () => {
    expect(highlighted("boiled egg", "Eggs, Duck, Boiled")).toBe("BoiledEgg");
    expect(highlighted("chiken", "Roast Chicken")).toBe("Chiken");
  });

  it("returns each food's position in the full list", () => {
    const results = searchFoods("egg", foodsNamed("Egg Noodles", "Ham", "Egg"));
    expect(results.map((result) => result.originalIndex)).toEqual([2, 0]);
  });
});
