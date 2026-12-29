import type { ReactElement } from "react";
import type { Database, MealEntry, SetDatabase } from "./types";
import { showTimestamp, capitalise } from "./utils";
import { MealFoods } from "./MealFoods";
import "./styles/meals.css";

// Such as "Remove breakfast from Thu 9 Oct, 09:53".
function removeLabel(meal: MealEntry): string {
  return `Remove ${meal.type} from ${showTimestamp(meal.time)}`;
}

export function MealLog({
  database,
  setDatabase,
}: {
  database: Database;
  setDatabase: SetDatabase;
}): ReactElement {
  function deleteMeal(meal: MealEntry, reversedIdx: number) {
    if (!window.confirm(`${removeLabel(meal)}? You can't undo this.`)) return;
    const originalIdx = database.meals.length - 1 - reversedIdx;
    setDatabase({
      ...database,
      meals: database.meals.filter((_, i) => i !== originalIdx),
    });
  }

  return (
    <div className="section meal-log">
      <div className="section__header">
        <h2 className="section__title">Meal history</h2>
      </div>
      {database.meals.length === 0 ? (
        <p className="meal-log__empty">No meals logged yet.</p>
      ) : (
        <ul className="meal-log__list">
          {database.meals
            .slice()
            .reverse()
            .map((meal, i) => (
              <li key={i} className="meal-log__item">
                <div className="meal-log__item-header">
                  <span className="meal-log__item-type">
                    {capitalise(meal.type)}
                  </span>
                  <span className="meal-log__item-time">
                    {showTimestamp(meal.time)}
                  </span>
                  <button
                    className="meal-log__delete"
                    type="button"
                    aria-label={removeLabel(meal)}
                    onClick={() => deleteMeal(meal, i)}
                  >
                    Remove
                  </button>
                </div>
                <MealFoods foods={meal.foods} />
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
