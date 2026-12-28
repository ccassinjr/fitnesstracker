import type { ReactElement } from "react";
import type { MealFoodEntry } from "./types";
import { showPortion } from "./utils";
import "./styles/meals.css";

// The foods in one meal, with their amounts. Used by Meal history and
// the daily log.
export function MealFoods({
  foods,
}: {
  foods: Array<MealFoodEntry>;
}): ReactElement {
  return (
    <ul className="meal-log__foods">
      {foods.map((mfe, i) => (
        <li key={i} className="meal-log__food">
          <span className="meal-log__food-name">{mfe.name}</span>
          <span className="meal-log__food-quantity">
            {showPortion(mfe.quantity)}
          </span>
        </li>
      ))}
    </ul>
  );
}
