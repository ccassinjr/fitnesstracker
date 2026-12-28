import type { ReactElement } from "react";
import type { Database, SetDatabase, WorkoutSession } from "./types";
import { generateId, showTimestamp } from "./utils";
import "./styles/sessions.css";

export function SessionForm({
  db,
  setDb,
}: {
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  const draft = db.draftSession;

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
