import type { ReactElement } from "react";
import type { Database, WorkoutSession } from "./types";
import {
  capitalise,
  formatTotal,
  onDay,
  showDay,
  showDuration,
  showTime,
  totalNutrition,
} from "./utils";
import { MealFoods } from "./MealFoods";
import "./styles/daily-log.css";

// The start time, then the duration if there is one to show.
function showTimeAndDuration(workout: WorkoutSession): string {
  const time = showTime(workout.time);
  const duration = showDuration(workout);
  return duration === null ? time : `${time} · ${duration}`;
}

export function DailyLog({ database }: { database: Database }): ReactElement {
  const day = new Date();
  const meals = onDay(database.meals, day);
  const totals = totalNutrition(meals);
  const hasUncountedFood = meals.some((meal) =>
    meal.foods.some((food) => food.nutrition === null),
  );

  // Earliest first, the same order as meals.
  const workouts = onDay(database.sessions, day).sort(
    (a, b) => a.time - b.time,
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
      <div className="daily-log__section">
        <h3>Workouts</h3>
        {workouts.length === 0 ? (
          <p className="daily-log__empty">No workouts logged.</p>
        ) : (
          <ul className="daily-log__workouts">
            {workouts.map((workout) => (
              <li key={workout.id} className="daily-log__workout">
                <div className="daily-log__workout-header">
                  <span className="daily-log__workout-title">Workout</span>
                  <span className="daily-log__workout-time">
                    {showTimeAndDuration(workout)}
                  </span>
                </div>
                <ul className="daily-log__exercises">
                  {workout.entries.map((entry) => (
                    <li key={entry.id} className="daily-log__exercise">
                      {entry.exerciseName}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
