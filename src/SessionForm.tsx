import { useState, type ReactElement } from "react";
import type {
  Database,
  SetDatabase,
  SessionEntry,
  StrengthSet,
  WorkoutSession,
} from "./types";
import { generateId, showTimestamp } from "./utils";
import "./styles/sessions.css";

export function SessionForm({
  db,
  setDb,
}: {
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  const [selectedExerciseId, setSelectedExerciseId] = useState("");

  const draft = db.draftSession;

  const strengthExercises = db.exercises
    .filter((ex) => ex.category === "strength")
    .sort((a, b) => a.name.localeCompare(b.name));

  const effectiveSelectedId =
    selectedExerciseId || strengthExercises[0]?.id || "";

  function handleStart() {
    const newDraft: WorkoutSession = {
      id: generateId(),
      time: Date.now(),
      entries: [],
    };
    setDb({ ...db, draftSession: newDraft });
  }

  function handleDiscard() {
    if (!window.confirm("Discard this workout? You can't undo this.")) return;
    setDb({ ...db, draftSession: null });
    setSelectedExerciseId("");
  }

  function handleAddExercise() {
    if (draft === null) return;
    const exercise = strengthExercises.find(
      (ex) => ex.id === effectiveSelectedId,
    );
    if (exercise === undefined) return;
    const newEntry: SessionEntry = {
      id: generateId(),
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      order: draft.entries.length + 1,
      type: "strength",
      sets: [],
    };
    setDb({
      ...db,
      draftSession: { ...draft, entries: [...draft.entries, newEntry] },
    });
  }

  function handleRemoveEntry(entry: SessionEntry) {
    if (draft === null) return;
    const hasSets = entry.type === "strength" && entry.sets.length > 0;
    if (
      hasSets &&
      !window.confirm(
        `Remove ${entry.exerciseName} and its sets? You can't undo this.`,
      )
    ) {
      return;
    }
    const entries = draft.entries
      .filter((e) => e.id !== entry.id)
      .map((e, i) => ({ ...e, order: i + 1 }));
    setDb({ ...db, draftSession: { ...draft, entries } });
  }

  function saveSets(entryId: string, sets: StrengthSet[]) {
    if (draft === null) return;
    const entries = draft.entries.map((entry) =>
      entry.id === entryId && entry.type === "strength"
        ? { ...entry, sets }
        : entry,
    );
    setDb({ ...db, draftSession: { ...draft, entries } });
  }

  function handleAddSet(entryId: string, sets: StrengthSet[]) {
    const newSet: StrengthSet = { id: generateId(), weightKg: NaN, reps: NaN };
    saveSets(entryId, [...sets, newSet]);
  }

  function handleRemoveSet(
    entryId: string,
    sets: StrengthSet[],
    setId: string,
  ) {
    saveSets(
      entryId,
      sets.filter((set) => set.id !== setId),
    );
  }

  return (
    <>
      <div className="section__header">
        <h2 className="section__title">Sessions</h2>
        {draft === null && (
          <button
            className="session-form__start"
            type="button"
            onClick={handleStart}
          >
            Start workout
          </button>
        )}
      </div>

      {draft !== null && (
        <div className="session-form">
          <div className="session-form__header">
            <h3 className="session-form__title">Workout in progress</h3>
            <p className="session-form__time">
              Started {showTimestamp(draft.time)}
            </p>
          </div>
          {draft.entries.length > 0 && (
            <ul className="session-form__entries">
              {draft.entries.map((entry) => (
                <li key={entry.id} className="session-form__entry">
                  <div className="session-form__entry-header">
                    <span className="session-form__entry-name">
                      {entry.order}. {entry.exerciseName}
                    </span>
                    <button
                      className="session-form__entry-remove"
                      type="button"
                      onClick={() => handleRemoveEntry(entry)}
                    >
                      Remove
                    </button>
                  </div>
                  {entry.type === "strength" && (
                    <>
                      {entry.sets.length > 0 && (
                        <ul className="session-form__sets">
                          {entry.sets.map((set, i) => (
                            <li key={set.id} className="session-form__set">
                              <span className="session-form__set-label">
                                Set {i + 1}
                              </span>
                              <button
                                className="session-form__set-remove"
                                type="button"
                                aria-label={`Remove set ${i + 1}`}
                                onClick={() =>
                                  handleRemoveSet(entry.id, entry.sets, set.id)
                                }
                              >
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                      <button
                        className="session-form__add-set"
                        type="button"
                        onClick={() => handleAddSet(entry.id, entry.sets)}
                      >
                        Add set
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
          {strengthExercises.length === 0 ? (
            <p className="session-form__empty">
              No strength exercises yet. Add one in the Exercises tab.
            </p>
          ) : (
            <div className="session-form__picker">
              <label
                className="session-form__label"
                htmlFor="session-form-exercise"
              >
                Exercise
              </label>
              <select
                className="session-form__select"
                id="session-form-exercise"
                value={effectiveSelectedId}
                onChange={(e) => setSelectedExerciseId(e.target.value)}
              >
                {strengthExercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name}
                  </option>
                ))}
              </select>
              <button
                className="session-form__add-btn"
                type="button"
                onClick={handleAddExercise}
              >
                Add to workout
              </button>
            </div>
          )}
          <button
            className="session-form__discard"
            type="button"
            onClick={handleDiscard}
          >
            Discard workout
          </button>
        </div>
      )}
    </>
  );
}
