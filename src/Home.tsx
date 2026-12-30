import type { ReactElement } from "react";
import type { Database, WorkoutSession } from "./types";
import {
  capitalise,
  cn,
  onDay,
  showDay,
  showDuration,
  showGoalProgress,
  totalNutrition,
} from "./utils";
import "./styles/home.css";

// The number of exercises, then the duration if there is one to show.
function showExercisesAndDuration(workout: WorkoutSession): string {
  const count = workout.entries.length;
  const exercises = `${count} ${count === 1 ? "exercise" : "exercises"}`;
  const duration = showDuration(workout);
  return duration === null ? exercises : `${exercises} · ${duration}`;
}

export function Home({ database }: { database: Database }): ReactElement {
  const firstName = database.physicalInfo.name.split(" ")[0];

  const hour = new Date().getHours();
  const timeOfDay = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  const todayMeals = onDay(database.meals, new Date());
  const totals = totalNutrition(todayMeals);
  const todayCalories = Math.round(totals.calories);

  const { calorieGoal, carbsGoal, proteinGoal, fatGoal } =
    database.physicalInfo;
  const goalProgress =
    calorieGoal === null ? null : showGoalProgress(todayCalories, calorieGoal);

  // The same order as the Log tab. Only macros with a goal are shown.
  const macros = [
    { name: "Carbohydrates", grams: totals.carbs, goal: carbsGoal },
    { name: "Protein", grams: totals.protein, goal: proteinGoal },
    { name: "Fat", grams: totals.fat, goal: fatGoal },
  ].filter((macro) => macro.goal !== null);

  // Earliest first, the same order as the Log tab.
  const todayWorkouts = onDay(database.sessions, new Date()).sort(
    (a, b) => a.time - b.time,
  );

  const latestWeight =
    database.physicalInfo.weight[database.physicalInfo.weight.length - 1];

  return (
    <div className="home">
      <div className="home__greeting">
        <p className="home__time">Good {timeOfDay}</p>
        <p className="home__name">{firstName}</p>
        <p className="home__date">{showDay(new Date())}</p>
      </div>
      <div
        className={cn({
          home__stats: true,
          "home__stats--goal": goalProgress !== null,
        })}
      >
        {goalProgress === null ? (
          <div className="home__stat">
            <span className="home__stat-value home__stat-value--accent">
              {todayCalories.toLocaleString("en-GB")}
            </span>
            <span className="home__stat-label">kcal today</span>
          </div>
        ) : (
          <div className="home__stat home__stat--wide">
            <span className="home__stat-progress">
              <span className="home__stat-value home__stat-value--accent">
                {goalProgress.eaten}
              </span>{" "}
              <span className="home__stat-goal">{goalProgress.goal}</span>
            </span>
            <span className="home__stat-difference">
              {goalProgress.difference}
            </span>
          </div>
        )}
        <div className="home__stat">
          <span className="home__stat-value">{todayMeals.length}</span>
          <span className="home__stat-label">
            {todayMeals.length === 1 ? "meal" : "meals"} logged
          </span>
        </div>
        <div className="home__stat">
          <span className="home__stat-value">
            {latestWeight !== undefined ? latestWeight.weightKg : "—"}
          </span>
          <span className="home__stat-label">
            {latestWeight !== undefined ? "kg" : "No weight"}
          </span>
        </div>
        {macros.length > 0 && (
          <ul className="home__stat home__stat--wide home__macros">
            {macros.map(({ name, grams, goal }) => (
              <li key={name} className="home__macro">
                <span>{name}</span>
                <span>
                  {Math.round(grams).toLocaleString("en-GB")}{" "}
                  <span className="home__macro-goal">
                    of {goal?.toLocaleString("en-GB")} g
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="home__today">
        <h3 className="home__today-title">Today's meals</h3>
        {todayMeals.length === 0 ? (
          <p className="home__today-empty">No meals logged today.</p>
        ) : (
          <ul className="home__meals">
            {todayMeals.map((meal, i) => (
              <li key={i} className="home__meal">
                <span className="home__meal-type">{capitalise(meal.type)}</span>
                <span className="home__meal-count">
                  {meal.foods.length}{" "}
                  {meal.foods.length === 1 ? "item" : "items"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="home__today">
        <h3 className="home__today-title">Today's workouts</h3>
        {todayWorkouts.length === 0 ? (
          <p className="home__today-empty">No workouts logged today.</p>
        ) : (
          <ul className="home__workouts">
            {todayWorkouts.map((workout) => (
              <li key={workout.id} className="home__workout">
                <span className="home__workout-title">Workout</span>
                <span className="home__workout-details">
                  {showExercisesAndDuration(workout)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
