import { useState, type FormEvent, type ReactElement } from "react";
import type {
  Database,
  SetDatabase,
  Exercise,
  ExerciseCategory,
  MuscleGroup,
} from "./types";
import { findRoutinesUsing, titleCase } from "./utils";
import { isBlank } from "./validation";
import "./styles/exercises.css";

function inUseMessage(names: Array<string>): string {
  if (names.length === 1) {
    return `Used in ${names[0]}. Remove it from that routine first.`;
  }
  const allButLast = names.slice(0, -1).join(", ");
  const last = names[names.length - 1];
  return `Used in ${allButLast} and ${last}. Remove it from those routines first.`;
}

function ExerciseItem({
  exercise,
  db,
  setDb,
}: {
  exercise: Exercise;
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(exercise.name);
  const [category, setCategory] = useState<ExerciseCategory>(exercise.category);
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>(
    exercise.muscleGroup ?? "chest",
  );
  const [isRoundBased, setIsRoundBased] = useState(
    exercise.isRoundBased ?? false,
  );
  const [notes, setNotes] = useState(exercise.notes ?? "");
  const [removeError, setRemoveError] = useState("");

  const hasChanges =
    name !== exercise.name ||
    category !== exercise.category ||
    muscleGroup !== (exercise.muscleGroup ?? "chest") ||
    isRoundBased !== (exercise.isRoundBased ?? false) ||
    notes !== (exercise.notes ?? "");

  function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const savedName = titleCase(name.trim());
    const savedNotes = notes.trim();
    const updated: Exercise = {
      id: exercise.id,
      name: savedName,
      category,
      ...(category === "strength" ? { muscleGroup } : {}),
      ...(category === "cardio" ? { isRoundBased } : {}),
      ...(savedNotes ? { notes: savedNotes } : {}),
    };
    setDb({
      ...db,
      exercises: db.exercises.map((ex) =>
        ex.id === exercise.id ? updated : ex,
      ),
    });
    setName(savedName);
    setNotes(savedNotes);
    setRemoveError("");
    setIsEditing(false);
  }

  function handleCancel() {
    setIsEditing(false);
    setName(exercise.name);
    setCategory(exercise.category);
    setMuscleGroup(exercise.muscleGroup ?? "chest");
    setIsRoundBased(exercise.isRoundBased ?? false);
    setNotes(exercise.notes ?? "");
    setRemoveError("");
  }

  function handleRemove() {
    const usedIn = findRoutinesUsing(exercise.id, db.routines);
    if (usedIn.length > 0) {
      setRemoveError(inUseMessage(usedIn.map((routine) => routine.name)));
      return;
    }
    if (!window.confirm(`Remove ${exercise.name}? You can't undo this.`))
      return;
    setDb({
      ...db,
      exercises: db.exercises.filter((ex) => ex.id !== exercise.id),
    });
  }

  if (isEditing) {
    return (
      <li className="exercise-item exercise-item--editing">
        <form className="exercise-item__form" onSubmit={handleSave}>
          <div className="exercise-item__field">
            <label className="exercise-item__label">Name</label>
            <input
              className="exercise-item__input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="exercise-item__field">
            <label className="exercise-item__label">Category</label>
            <select
              className="exercise-item__select"
              value={category}
              onChange={(e) => setCategory(e.target.value as ExerciseCategory)}
            >
              <option value="strength">Strength</option>
              <option value="cardio">Cardio</option>
            </select>
          </div>
          {category === "strength" && (
            <div className="exercise-item__field">
              <label className="exercise-item__label">Muscle group</label>
              <select
                className="exercise-item__select"
                value={muscleGroup}
                onChange={(e) => setMuscleGroup(e.target.value as MuscleGroup)}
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
          {category === "cardio" && (
            <div className="exercise-item__field exercise-item__field--checkbox">
              <label className="exercise-item__checkbox-label">
                <input
                  className="exercise-item__checkbox"
                  type="checkbox"
                  checked={isRoundBased}
                  onChange={(e) => setIsRoundBased(e.target.checked)}
                />
                Round-based (e.g. HIIT, circuits)
              </label>
            </div>
          )}
          <div className="exercise-item__actions">
            <div className="exercise-item__actions-row">
              <button
                className="exercise-item__btn exercise-item__btn--primary"
                type="submit"
                disabled={!hasChanges || isBlank(name)}
              >
                Save changes
              </button>
              <button
                className="exercise-item__btn exercise-item__btn--ghost"
                type="button"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
            <button
              className="exercise-item__btn exercise-item__btn--remove"
              type="button"
              onClick={handleRemove}
            >
              Remove exercise
            </button>
            {removeError !== "" && (
              <p className="exercise-item__error" role="alert">
                {removeError}
              </p>
            )}
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="exercise-item" onClick={() => setIsEditing(true)}>
      <div className="exercise-item__header">
        <span className="exercise-item__name">{exercise.name}</span>
        <span className="exercise-item__badge">
          {exercise.category === "strength" ? "Strength" : "Cardio"}
        </span>
      </div>
      {(exercise.muscleGroup ?? exercise.isRoundBased) && (
        <div className="exercise-item__meta">
          {exercise.category === "strength" && exercise.muscleGroup && (
            <span className="exercise-item__muscle">
              {titleCase(exercise.muscleGroup)}
            </span>
          )}
          {exercise.category === "cardio" && exercise.isRoundBased && (
            <span className="exercise-item__tag">Round-based</span>
          )}
        </div>
      )}
    </li>
  );
}

export function ExerciseList({
  db,
  setDb,
}: {
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  const [exerciseQuery, setExerciseQuery] = useState("");

  const sortedExercises = [...db.exercises].sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  const filteredExercises =
    exerciseQuery.trim() === ""
      ? sortedExercises
      : sortedExercises.filter((ex) =>
          ex.name.toLowerCase().includes(exerciseQuery.toLowerCase()),
        );

  return (
    <>
      <input
        className="exercise-list__search"
        type="text"
        placeholder="Search exercises…"
        value={exerciseQuery}
        onChange={(e) => setExerciseQuery(e.target.value)}
      />

      {filteredExercises.length === 0 && exerciseQuery.trim() !== "" ? (
        <p className="exercise-list__empty">
          No exercises match "{exerciseQuery}".
        </p>
      ) : filteredExercises.length === 0 ? (
        <p className="exercise-list__empty">No exercises added yet.</p>
      ) : (
        <ul className="exercise-list__items">
          {filteredExercises.map((exercise) => (
            <ExerciseItem
              key={exercise.id}
              exercise={exercise}
              db={db}
              setDb={setDb}
            />
          ))}
        </ul>
      )}
    </>
  );
}
