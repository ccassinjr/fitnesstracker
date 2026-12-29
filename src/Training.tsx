import { useState, type ReactElement } from "react";
import type { Database, SetDatabase, TrainingTab } from "./types";
import { cn } from "./utils";
import { AddExercise } from "./AddExercise";
import { ExerciseList } from "./ExerciseList";
import { AddRoutine } from "./AddRoutine";
import { RoutineList } from "./RoutineList";
import { SessionForm } from "./SessionForm";
import { SessionLog } from "./SessionLog";
import "./styles/training.css";

export function Training({
  db,
  setDb,
}: {
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  const [activeTab, setActiveTab] = useState<TrainingTab>(
    db.draftSession !== null ? "Sessions" : "Exercises",
  );

  return (
    <>
      <nav>
        <ul className="tabs">
          {(["Exercises", "Routines", "Sessions"] as TrainingTab[]).map(
            (tab) => (
              <li key={tab}>
                <button
                  className={cn({
                    tabs__tab: true,
                    "tabs__tab--active": activeTab === tab,
                  })}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              </li>
            ),
          )}
        </ul>
      </nav>
      <div className="section training">
        {activeTab === "Exercises" && (
          <>
            <AddExercise db={db} setDb={setDb} />
            <ExerciseList db={db} setDb={setDb} />
          </>
        )}
        {activeTab === "Routines" && (
          <>
            <AddRoutine db={db} setDb={setDb} />
            <RoutineList db={db} setDb={setDb} />
          </>
        )}
        {activeTab === "Sessions" && (
          <>
            <SessionForm db={db} setDb={setDb} />
            <SessionLog db={db} setDb={setDb} />
          </>
        )}
      </div>
    </>
  );
}
