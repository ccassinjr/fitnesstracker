import type { ReactElement } from "react";
import type { Database, SetDatabase, WorkoutSession } from "./types";
import { showDuration, showSet, showTimestamp, sortNewestFirst } from "./utils";
import "./styles/sessions.css";

// The date, then the duration if there is one to show.
function showDateAndDuration(session: WorkoutSession): string {
  const date = showTimestamp(session.time);
  const duration = showDuration(session);
  return duration === null ? date : `${date} · ${duration}`;
}

export function SessionLog({
  db,
  setDb,
}: {
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  const sessions = sortNewestFirst(db.sessions);

  function handleRemove(sessionId: string) {
    if (!window.confirm("Remove this session? You can't undo this.")) return;
    setDb({
      ...db,
      sessions: db.sessions.filter((session) => session.id !== sessionId),
    });
  }

  return (
    <div className="session-log">
      <div className="section__header">
        <h2 className="section__title">Past sessions</h2>
      </div>
      {sessions.length === 0 ? (
        <p className="session-log__empty">No past sessions yet.</p>
      ) : (
        <ul className="session-log__list">
          {sessions.map((session) => (
            <li key={session.id} className="session-log__item">
              <div className="session-log__header">
                <h3 className="session-log__time">
                  {showDateAndDuration(session)}
                </h3>
                <button
                  className="session-log__remove"
                  type="button"
                  aria-label={`Remove session from ${showTimestamp(session.time)}`}
                  onClick={() => handleRemove(session.id)}
                >
                  Remove
                </button>
              </div>
              <ul className="session-log__entries">
                {session.entries.map((entry) => (
                  <li key={entry.id}>
                    <span className="session-log__exercise">
                      {entry.exerciseName}
                    </span>
                    {entry.type === "strength" && (
                      <ul className="session-log__sets">
                        {entry.sets.map((set) => (
                          <li key={set.id} className="session-log__set">
                            {showSet(set)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
