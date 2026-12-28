import type { ReactElement } from "react";
import type { Database } from "./types";
import {
  capitalise,
  formatTotal,
  onDay,
  showDay,
  showTime,
  totalNutrition,
} from "./utils";
import { MealFoods } from "./MealFoods";
import "./styles/daily-log.css";

export function DailyLog({ database }: { database: Database }): ReactElement {
  const day = new Date();
  const meals = onDay(database.meals, day);
  const totals = totalNutrition(meals);
  const hasUncountedFood = meals.some((meal) =>
    meal.foods.some((food) => food.nutrition === null),
  );

  const macros = [
    { label: "Carbohydrates", grams: totals.carbs },
    { label: "Protein", grams: totals.protein },
    { label: "Fat", grams: totals.fat },
  ];

  return (
    <div className="daily-log">
      <h2 className="daily-log__date">{showDay(day)}</h2>
      <div className="daily-log__summary">
        <div className="daily-log__totals">
          <div className="daily-log__total">
            <span className="daily-log__calories">
              {Math.round(totals.calories)}
            </span>
            <span className="daily-log__label">kcal</span>
          </div>
          <div className="daily-log__macros">
            {macros.map(({ label, grams }) => (
              <div key={label} className="daily-log__total">
                <span className="daily-log__macro">{formatTotal(grams)} g</span>
                <span className="daily-log__label">{label}</span>
              </div>
            ))}
          </div>
        </div>
        {hasUncountedFood && (
          <p className="daily-log__note">
            Foods in millilitres aren't included in these totals.
          </p>
        )}
      </div>
      <div className="daily-log__section">
        <h3>Meals</h3>
        {meals.length === 0 ? (
          <p className="daily-log__empty">No meals logged.</p>
        ) : (
          <ul className="daily-log__meals">
            {meals.map((meal, i) => (
              <li key={i} className="daily-log__meal">
                <div className="daily-log__meal-header">
                  <span className="daily-log__meal-type">
                    {capitalise(meal.type)}
                  </span>
                  <span className="daily-log__meal-time">
                    {showTime(meal.time)}
                  </span>
                </div>
                <MealFoods foods={meal.foods} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
