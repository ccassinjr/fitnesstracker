import { useState, type FormEvent, type ReactElement } from "react";
import type { Database, SetDatabase, Routine, RoutineExercise } from "./types";
import { titleCase } from "./utils";
import { isBlank } from "./validation";
import "./styles/routines.css";

const MAX_VISIBLE = 3;

function RoutineItem({
  routine,
  db,
  setDb,
}: {
  routine: Routine;
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(routine.name);
  const [stagedExercises, setStagedExercises] = useState<RoutineExercise[]>(
    [...routine.exercises].sort((a, b) => a.order - b.order),
  );
  const [selectedExerciseId, setSelectedExerciseId] = useState("");

  const sortedExercises = [...db.exercises].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const effectiveSelectedId =
    selectedExerciseId || sortedExercises[0]?.id || "";

  const originalIds = [...routine.exercises]
    .sort((a, b) => a.order - b.order)
    .map((e) => e.exerciseId)
    .join(",");
  const stagedIds = stagedExercises.map((e) => e.exerciseId).join(",");
  const hasChanges = name !== routine.name || originalIds !== stagedIds;

  function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const updated: Routine = {
      ...routine,
      name: titleCase(name.trim()),
      exercises: stagedExercises,
    };
    setDb({
      ...db,
      routines: db.routines.map((r) => (r.id === routine.id ? updated : r)),
    });
    setIsEditing(false);
  }

  function handleCancel() {
    setIsEditing(false);
    setName(routine.name);
    setStagedExercises(
      [...routine.exercises].sort((a, b) => a.order - b.order),
    );
    setSelectedExerciseId("");
  }

  function handleRemove() {
    if (!window.confirm(`Remove ${routine.name}? You can't undo this.`)) return;
    setDb({
      ...db,
      routines: db.routines.filter((r) => r.id !== routine.id),
    });
  }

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

  function handleMoveUp(index: number) {
    if (index === 0) return;
    setStagedExercises((prev) => {
      const updated = [...prev];
      const a = updated[index - 1];
      const b = updated[index];
      if (a === undefined || b === undefined) return prev;
      updated[index - 1] = b;
      updated[index] = a;
      return updated.map((ex, i) => ({ ...ex, order: i + 1 }));
    });
  }

  function handleMoveDown(index: number) {
    setStagedExercises((prev) => {
      if (index === prev.length - 1) return prev;
      const updated = [...prev];
      const a = updated[index];
      const b = updated[index + 1];
      if (a === undefined || b === undefined) return prev;
      updated[index + 1] = a;
      updated[index] = b;
      return updated.map((ex, i) => ({ ...ex, order: i + 1 }));
    });
  }

  if (isEditing) {
    return (
      <li className="routine-item routine-item--editing">
        <form className="routine-item__form" onSubmit={handleSave}>
          <div className="routine-item__field">
            <label className="routine-item__label">Routine name</label>
            <input
              className="routine-item__input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="routine-item__picker">
            <label className="routine-item__label">Add exercise</label>
            <div className="routine-item__picker-row">
              <select
                className="routine-item__select"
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
                className="routine-item__add-btn"
                type="button"
                disabled={sortedExercises.length === 0}
                onClick={handleAddToRoutine}
              >
                Add to routine
              </button>
            </div>
          </div>
          {stagedExercises.length > 0 && (
            <ul className="routine-item__staged">
              {stagedExercises.map((re, i) => {
                const ex = db.exercises.find((e) => e.id === re.exerciseId);
                return (
                  <li key={i} className="routine-item__staged-item">
                    <span className="routine-item__staged-name">
                      {i + 1}. {ex?.name ?? "Unknown exercise"}
                    </span>
                    <div className="routine-item__staged-controls">
                      <button
                        className="routine-item__move-btn"
                        type="button"
                        disabled={i === 0}
                        onClick={() => handleMoveUp(i)}
                      >
                        ↑
                      </button>
                      <button
                        className="routine-item__move-btn"
                        type="button"
                        disabled={i === stagedExercises.length - 1}
                        onClick={() => handleMoveDown(i)}
                      >
                        ↓
                      </button>
                      <button
                        className="routine-item__staged-remove"
                        type="button"
                        onClick={() => handleRemoveFromStaged(i)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="routine-item__actions">
            <div className="routine-item__actions-row">
              <button
                className="routine-item__btn routine-item__btn--primary"
                type="submit"
                disabled={
                  !hasChanges || isBlank(name) || stagedExercises.length === 0
                }
              >
                Save changes
              </button>
              <button
                className="routine-item__btn routine-item__btn--ghost"
                type="button"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
            <button
              className="routine-item__btn routine-item__btn--remove"
              type="button"
              onClick={handleRemove}
            >
              Remove routine
            </button>
          </div>
        </form>
      </li>
    );
  }

  const count = routine.exercises.length;
  const sorted = [...routine.exercises].sort((a, b) => a.order - b.order);
  const visible = sorted.slice(0, MAX_VISIBLE);
  const overflow = count - MAX_VISIBLE;

  return (
    <li className="routine-item" onClick={() => setIsEditing(true)}>
      <div className="routine-item__body">
        <div className="routine-item__header">
          <span className="routine-item__name">{routine.name}</span>
          <span className="routine-item__count">
            {count} exercise{count !== 1 ? "s" : ""}
          </span>
        </div>
        {count > 0 && (
          <p className="routine-item__exercises">
            {visible
              .map((re) => {
                const ex = db.exercises.find((e) => e.id === re.exerciseId);
                return ex?.name ?? "Unknown";
              })
              .join(", ")}
            {overflow > 0 && (
              <span className="routine-item__overflow"> +{overflow} more</span>
            )}
          </p>
        )}
      </div>
    </li>
  );
}

export function RoutineList({
  db,
  setDb,
}: {
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  return (
    <>
      {db.routines.length === 0 ? (
        <p className="routine-list__empty">No routines added yet.</p>
      ) : (
        <ul className="routine-list__items">
          {db.routines.map((routine) => (
            <RoutineItem
              key={routine.id}
              routine={routine}
              db={db}
              setDb={setDb}
            />
          ))}
        </ul>
      )}
    </>
  );
}
