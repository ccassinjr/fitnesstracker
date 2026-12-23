import { useState, type FormEvent, type ReactElement } from "react";
import type { Database, SetDatabase, Routine, RoutineExercise } from "./types";
import { titleCase, generateId } from "./utils";
import "./styles/routines.css";

export function AddRoutine({
  db,
  setDb,
}: {
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [routineName, setRoutineName] = useState("");
  const [selectedExerciseId, setSelectedExerciseId] = useState("");
  const [stagedExercises, setStagedExercises] = useState<RoutineExercise[]>([]);

  const sortedExercises = [...db.exercises].sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  const effectiveSelectedId =
    selectedExerciseId || sortedExercises[0]?.id || "";

  function handleAddToRoutine() {
    if (!effectiveSelectedId) return;
    setStagedExercises((prev) => [
      ...prev,
      { exerciseId: effectiveSelectedId, order: prev.length + 1 },
    ]);
  }

  function handleRemoveFromStaged(index: number) {
    setStagedExercises((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      return updated.map((ex, i) => ({ ...ex, order: i + 1 }));
    });
  }

  function handleAddRoutine(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const newRoutine: Routine = {
      id: generateId(),
      name: titleCase(routineName.trim()),
      exercises: stagedExercises,
    };
    setDb({ ...db, routines: [...db.routines, newRoutine] });
    cancelAddRoutine();
  }

  function cancelAddRoutine() {
    setIsOpen(false);
    setRoutineName("");
    setStagedExercises([]);
    setSelectedExerciseId("");
  }

  return (
    <>
      <div className="section__header">
        <h2 className="section__title">Routines</h2>
        {!isOpen && (
          <button
            className="routine-list__toggle"
            type="button"
            onClick={() => setIsOpen(true)}
          >
            Add routine
          </button>
        )}
      </div>

      {isOpen && (
        <form className="routine-form" onSubmit={handleAddRoutine}>
          <div className="routine-form__field">
            <label className="routine-form__label">Routine name</label>
            <input
              className="routine-form__input"
              type="text"
              placeholder="e.g. Push Day"
              value={routineName}
              onChange={(e) => setRoutineName(e.target.value)}
            />
          </div>
          <div className="routine-form__picker">
            <label className="routine-form__label">Exercises</label>
            <div className="routine-form__picker-row">
              <select
                className="routine-form__select"
                value={effectiveSelectedId}
                disabled={sortedExercises.length === 0}
                onChange={(e) => setSelectedExerciseId(e.target.value)}
              >
                {sortedExercises.length === 0 ? (
                  <option value="">No exercises added yet</option>
                ) : (
                  sortedExercises.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name}
                    </option>
                  ))
                )}
              </select>
              <button
                className="routine-form__add-btn"
                type="button"
                disabled={sortedExercises.length === 0}
                onClick={handleAddToRoutine}
              >
                Add to routine
              </button>
            </div>
          </div>
          {stagedExercises.length > 0 && (
            <ul className="routine-form__staged">
              {stagedExercises.map((re, i) => {
                const ex = db.exercises.find((e) => e.id === re.exerciseId);
                return (
                  <li key={i} className="routine-form__staged-item">
                    <span className="routine-form__staged-name">
                      {i + 1}. {ex?.name ?? "Unknown exercise"}
                    </span>
                    <button
                      className="routine-form__staged-remove"
                      type="button"
                      onClick={() => handleRemoveFromStaged(i)}
                    >
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="routine-form__actions">
            <button
              className="routine-form__btn routine-form__btn--primary"
              type="submit"
              disabled={!routineName.trim() || stagedExercises.length === 0}
            >
              Add routine
            </button>
            <button
              className="routine-form__btn routine-form__btn--ghost"
              type="button"
              onClick={cancelAddRoutine}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </>
  );
}
