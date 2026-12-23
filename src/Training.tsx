import { useState, type ReactElement } from "react";
import type { Database, SetDatabase, TrainingTab } from "./types";
import { cn } from "./utils";
import { AddExercise } from "./AddExercise";
import { ExerciseList } from "./ExerciseList";
import { AddRoutine } from "./AddRoutine";
import { RoutineList } from "./RoutineList";
import "./styles/training.css";

export function Training({
  db,
  setDb,
}: {
  db: Database;
  setDb: SetDatabase;
}): ReactElement {
  const [activeTab, setActiveTab] = useState<TrainingTab>("Exercises");

  return (
    <>
      <nav>
        <ul className="tabs">
          {(["Exercises", "Routines", "Sessions"] as TrainingTab[]).map(
            (tab) => (
              <li
                key={tab}
                className={cn({
                  tabs__tab: true,
                  "tabs__tab--active": activeTab === tab,
                })}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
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
          <div className="training__sessions-empty">
            <h3 className="training__sessions-title">Sessions coming soon.</h3>
            <p className="training__sessions-text">
              Workout session logging will appear here.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
