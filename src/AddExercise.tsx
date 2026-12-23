import { useState, type FormEvent, type ReactElement } from "react";
import type {
  Database,
  SetDatabase,
  Exercise,
  ExerciseCategory,
  MuscleGroup,
} from "./types";
import { titleCase, generateId } from "./utils";
import "./styles/exercises.css";

export function AddExercise({
  db,
  setDb,
}: {
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [exName, setExName] = useState("");
  const [exCategory, setExCategory] = useState<ExerciseCategory>("strength");
  const [exMuscleGroup, setExMuscleGroup] = useState<MuscleGroup>("chest");
  const [exIsRoundBased, setExIsRoundBased] = useState(false);

  function handleAddExercise(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const newExercise: Exercise = {
      id: generateId(),
      name: titleCase(exName.trim()),
      category: exCategory,
      ...(exCategory === "strength" ? { muscleGroup: exMuscleGroup } : {}),
      ...(exCategory === "cardio" ? { isRoundBased: exIsRoundBased } : {}),
    };
    setDb({ ...db, exercises: [...db.exercises, newExercise] });
    cancelAddExercise();
  }

  function cancelAddExercise() {
    setIsOpen(false);
    setExName("");
    setExCategory("strength");
    setExMuscleGroup("chest");
    setExIsRoundBased(false);
  }

  return (
    <>
      <div className="section__header">
        <h2 className="section__title">Exercises</h2>
        {!isOpen && (
          <button
            className="exercise-list__toggle"
            type="button"
            onClick={() => setIsOpen(true)}
          >
            Add exercise
          </button>
        )}
      </div>

      {isOpen && (
        <form className="exercise-form" onSubmit={handleAddExercise}>
          <div className="exercise-form__field">
            <label className="exercise-form__label">Name</label>
            <input
              className="exercise-form__input"
              type="text"
              placeholder="e.g. Bench Press"
              value={exName}
              onChange={(e) => setExName(e.target.value)}
            />
          </div>
          <div className="exercise-form__field">
            <label className="exercise-form__label">Category</label>
            <select
              className="exercise-form__select"
              value={exCategory}
              onChange={(e) =>
                setExCategory(e.target.value as ExerciseCategory)
              }
            >
              <option value="strength">Strength</option>
              <option value="cardio">Cardio</option>
            </select>
          </div>
          {exCategory === "strength" && (
            <div className="exercise-form__field">
              <label className="exercise-form__label">Muscle group</label>
              <select
                className="exercise-form__select"
                value={exMuscleGroup}
                onChange={(e) =>
                  setExMuscleGroup(e.target.value as MuscleGroup)
                }
              >
                <option value="chest">Chest</option>
                <option value="back">Back</option>
                <option value="legs">Legs</option>
                <option value="shoulders">Shoulders</option>
                <option value="arms">Arms</option>
                <option value="core">Core</option>
                <option value="full body">Full body</option>
              </select>
            </div>
          )}
          {exCategory === "cardio" && (
            <div className="exercise-form__field exercise-form__field--checkbox">
              <label className="exercise-form__checkbox-label">
                <input
                  className="exercise-form__checkbox"
                  type="checkbox"
                  checked={exIsRoundBased}
                  onChange={(e) => setExIsRoundBased(e.target.checked)}
                />
                Round-based (e.g. boxing, circuits)
              </label>
            </div>
          )}
          <div className="exercise-form__actions">
            <button
              className="exercise-form__btn exercise-form__btn--primary"
              type="submit"
              disabled={!exName.trim()}
            >
              Add exercise
            </button>
            <button
              className="exercise-form__btn exercise-form__btn--ghost"
              type="button"
              onClick={cancelAddExercise}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </>
  );
}
