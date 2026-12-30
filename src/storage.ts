import { foodDatabase } from "./food-database";
import type { Database, TopNav, WorkoutSession } from "./types";

export const initialDatabase: Database = {
  physicalInfo: {
    name: "",
    height: 0,
    sex: null,
    birthdate: { day: 0, month: 0, year: 0 },
    fitness_level: null,
    calorieGoal: null,
    carbsGoal: null,
    proteinGoal: null,
    fatGoal: null,
    weight: [],
  },
  foods: foodDatabase,
  meals: [],
  exercises: [],
  routines: [],
  sessions: [],
  draftSession: null,
};

const DB_KEY = "database";

// JSON saves NaN as null, so turn null back into NaN.
// Only the draft can have empty number boxes.
function restoreEmptyBoxes(draft: WorkoutSession): WorkoutSession {
  return {
    ...draft,
    entries: draft.entries.map((entry) => {
      if (entry.type !== "strength") return entry;
      return {
        ...entry,
        sets: entry.sets.map((set) => ({
          ...set,
          weightKg: set.weightKg ?? NaN,
          reps: set.reps ?? NaN,
        })),
      };
    }),
  };
}

export function loadDatabase(): Database | null {
  const found = window.localStorage.getItem(DB_KEY);
  if (found === null) return null;

  const database = JSON.parse(found) as Database;

  // Migrate: backfill training arrays missing from databases
  // stored before training was added, and the draft missing from
  // databases stored before sessions were added. Profiles stored
  // before the daily goals were added have no goals.
  return {
    ...database,
    physicalInfo: {
      ...database.physicalInfo,
      calorieGoal: database.physicalInfo.calorieGoal ?? null,
      carbsGoal: database.physicalInfo.carbsGoal ?? null,
      proteinGoal: database.physicalInfo.proteinGoal ?? null,
      fatGoal: database.physicalInfo.fatGoal ?? null,
    },
    exercises: database.exercises ?? [],
    routines: database.routines ?? [],
    sessions: database.sessions ?? [],
    draftSession: database.draftSession
      ? restoreEmptyBoxes(database.draftSession)
      : null,
  };
}

export function saveDatabase(database: Database): void {
  window.localStorage.setItem(DB_KEY, JSON.stringify(database));
}

const TAB_KEY = "tab";

export function loadTab(): TopNav | null {
  const found = window.localStorage.getItem(TAB_KEY);
  if (found === null) return null;
  const parsed = JSON.parse(found) as TopNav;
  const valid: Array<TopNav> = [
    "Home",
    "Nutrition",
    "Training",
    "Log",
    "Profile",
  ];
  return valid.includes(parsed) ? parsed : "Home";
}

export function saveTab(tab: TopNav): void {
  window.localStorage.setItem(TAB_KEY, JSON.stringify(tab));
}
