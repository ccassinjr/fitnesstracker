import { useState, type FormEvent, type ReactElement } from "react";
import type { PhysicalInfo, Database, SetDatabase } from "./types";
import { capitalise, cn, showTimestamp } from "./utils";
import {
  findCalorieGoalProblem,
  findCarbsGoalProblem,
  findFatGoalProblem,
  findProteinGoalProblem,
  findWeightProblem,
} from "./validation";
import "./styles/physical-info.css";

function StatValue({
  value,
  emptyText = "Not set",
}: {
  value: string | null;
  emptyText?: string;
}): ReactElement {
  return (
    <dd
      className={cn({
        "physical-info__stat-value": true,
        "physical-info__stat-value--empty": value === null,
      })}
    >
      {value ?? emptyText}
    </dd>
  );
}

function showFitnessLevel(level: PhysicalInfo["fitness_level"]): string | null {
  if (level === null) return null;
  if (level.type === "FitnessCategory") return capitalise(level.category);
  // An emptied box is saved as null. Intl can format that without crashing.
  const calories = new Intl.NumberFormat("en-GB").format(
    level.daily_expenditure_calories,
  );
  return `${calories} kcal/day`;
}

export function PhysicalInfo({
  physicalInfo,
  setDatabase,
  database,
}: {
  physicalInfo: PhysicalInfo;
  setDatabase: SetDatabase;
  database: Database;
}): ReactElement {
  const lastWeight = physicalInfo.weight[physicalInfo.weight.length - 1];
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(physicalInfo.name);
  const [sex, setSex] = useState(physicalInfo.sex);
  const [height, setHeight] = useState(
    physicalInfo.height === 0 ? NaN : physicalInfo.height,
  );
  const [birthdate, setBirthdate] = useState(physicalInfo.birthdate);
  const [fitnessLevel, setFitnessLevel] = useState(physicalInfo.fitness_level);
  const [fitnessType, setFitnessType] = useState(
    physicalInfo.fitness_level?.type ?? "FitnessCategory",
  );
  const [calorieGoal, setCalorieGoal] = useState(
    physicalInfo.calorieGoal ?? NaN,
  );
  const [carbsGoal, setCarbsGoal] = useState(physicalInfo.carbsGoal ?? NaN);
  const [proteinGoal, setProteinGoal] = useState(
    physicalInfo.proteinGoal ?? NaN,
  );
  const [fatGoal, setFatGoal] = useState(physicalInfo.fatGoal ?? NaN);
  const [weight, setWeight] = useState(NaN);
  const [weightLogged, setWeightLogged] = useState(false);
  const [touched, setTouched] = useState({
    height: false,
    day: false,
    month: false,
    year: false,
    calorieGoal: false,
    carbsGoal: false,
    proteinGoal: false,
    fatGoal: false,
    weight: false,
  });
  const weightProblem = findWeightProblem(weight);
  const calorieGoalProblem = findCalorieGoalProblem(calorieGoal);
  const calorieGoalToSave = isNaN(calorieGoal) ? null : calorieGoal;
  const carbsGoalToSave = isNaN(carbsGoal) ? null : carbsGoal;
  const proteinGoalToSave = isNaN(proteinGoal) ? null : proteinGoal;
  const fatGoalToSave = isNaN(fatGoal) ? null : fatGoal;

  // The same order as the Log tab.
  const macroGoals = [
    {
      name: "carbsGoal",
      label: "Daily carbohydrates goal",
      max: 1000,
      saved: physicalInfo.carbsGoal,
      value: carbsGoal,
      setValue: setCarbsGoal,
      problem: findCarbsGoalProblem(carbsGoal),
    },
    {
      name: "proteinGoal",
      label: "Daily protein goal",
      max: 400,
      saved: physicalInfo.proteinGoal,
      value: proteinGoal,
      setValue: setProteinGoal,
      problem: findProteinGoalProblem(proteinGoal),
    },
    {
      name: "fatGoal",
      label: "Daily fat goal",
      max: 300,
      saved: physicalInfo.fatGoal,
      value: fatGoal,
      setValue: setFatGoal,
      problem: findFatGoalProblem(fatGoal),
    },
  ] as const;

  // Used by both "Log weight" and "Save changes".
  function addTypedWeight(): PhysicalInfo["weight"] {
    if (isNaN(weight)) return database.physicalInfo.weight;
    return [
      ...database.physicalInfo.weight,
      { weightKg: weight, timestamp: Date.now() },
    ];
  }
  function handleOpenEdit() {
    setName(physicalInfo.name);
    setSex(physicalInfo.sex);
    setHeight(physicalInfo.height === 0 ? NaN : physicalInfo.height);
    setBirthdate(physicalInfo.birthdate);
    setFitnessLevel(physicalInfo.fitness_level);
    setFitnessType(physicalInfo.fitness_level?.type ?? "FitnessCategory");
    setCalorieGoal(physicalInfo.calorieGoal ?? NaN);
    setCarbsGoal(physicalInfo.carbsGoal ?? NaN);
    setProteinGoal(physicalInfo.proteinGoal ?? NaN);
    setFatGoal(physicalInfo.fatGoal ?? NaN);
    setWeight(NaN);
    setIsEditing(true);
  }
  function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (
      weightProblem !== null ||
      calorieGoalProblem !== null ||
      macroGoals.some((goal) => goal.problem !== null)
    ) {
      setTouched((t) => ({
        ...t,
        weight: true,
        calorieGoal: true,
        carbsGoal: true,
        proteinGoal: true,
        fatGoal: true,
      }));
      return;
    }
    setDatabase({
      ...database,
      physicalInfo: {
        ...database.physicalInfo,
        name: name,
        sex: sex,
        height: height,
        birthdate: birthdate,
        fitness_level: fitnessLevel,
        calorieGoal: calorieGoalToSave,
        carbsGoal: carbsGoalToSave,
        proteinGoal: proteinGoalToSave,
        fatGoal: fatGoalToSave,
        weight: addTypedWeight(),
      },
    });
    setWeight(NaN);
    setIsEditing(false);
  }
  function handleAddWeight() {
    setDatabase({
      ...database,
      physicalInfo: {
        ...database.physicalInfo,
        weight: addTypedWeight(),
      },
    });
    setWeight(NaN);
    setWeightLogged(true);
  }
  const fitnessLevelChanged =
    fitnessLevel?.type !== physicalInfo.fitness_level?.type ||
    (fitnessLevel?.type === "FitnessCategory" &&
      physicalInfo.fitness_level?.type === "FitnessCategory" &&
      fitnessLevel.category !== physicalInfo.fitness_level.category) ||
    (fitnessLevel?.type === "EnergyExpenditure" &&
      physicalInfo.fitness_level?.type === "EnergyExpenditure" &&
      fitnessLevel.daily_expenditure_calories !==
        physicalInfo.fitness_level.daily_expenditure_calories);

  const hasChanges =
    name !== physicalInfo.name ||
    sex !== physicalInfo.sex ||
    (isNaN(height)
      ? physicalInfo.height !== 0
      : height !== physicalInfo.height) ||
    (birthdate.day === 0
      ? physicalInfo.birthdate.day !== 0
      : birthdate.day !== physicalInfo.birthdate.day) ||
    (birthdate.month === 0
      ? physicalInfo.birthdate.month !== 0
      : birthdate.month !== physicalInfo.birthdate.month) ||
    (birthdate.year === 0
      ? physicalInfo.birthdate.year !== 0
      : birthdate.year !== physicalInfo.birthdate.year) ||
    fitnessLevelChanged ||
    calorieGoalToSave !== physicalInfo.calorieGoal ||
    carbsGoalToSave !== physicalInfo.carbsGoal ||
    proteinGoalToSave !== physicalInfo.proteinGoal ||
    fatGoalToSave !== physicalInfo.fatGoal ||
    weightLogged ||
    !isNaN(weight);

  const formValid =
    name.trim().length > 0 &&
    !isNaN(height) &&
    height >= 50 &&
    height <= 250 &&
    birthdate.day >= 1 &&
    birthdate.day <= 31 &&
    birthdate.month >= 1 &&
    birthdate.month <= 12 &&
    birthdate.year >= 1900 &&
    birthdate.year <= 2026;

  return (
    <section className="section physical-info">
      <div className="section__header">
        <h2 className="section__title">Physical information</h2>
        {!isEditing && (
          <button
            className="physical-info__edit-btn"
            onClick={handleOpenEdit}
          >
            Edit
          </button>
        )}
      </div>
      {isEditing ? (
        <form className="physical-info__form" noValidate onSubmit={handleSave}>
          <div className="physical-info__field">
            <label className="physical-info__label">Name</label>
            <input
              className="physical-info__input"
              name="name"
              type="text"
              placeholder="Your name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="physical-info__field">
            <label className="physical-info__label">Sex</label>
            <select
              className={cn({
                "physical-info__select": true,
                "physical-info__select--empty": sex === null,
              })}
              value={sex ?? ""}
              onChange={(e) =>
                setSex(e.target.value as "male" | "female" | "other")
              }
            >
              {sex === null && (
                <option value="" disabled hidden>
                  Choose an option
                </option>
              )}
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="physical-info__field">
            <label className="physical-info__label">Height (cm)</label>
            <input
              className="physical-info__input"
              type="number"
              min="50"
              max="250"
              placeholder="e.g. 181"
              value={height}
              onChange={(e) => setHeight(e.target.valueAsNumber)}
              onBlur={() => setTouched((t) => ({ ...t, height: true }))}
            />
            {touched.height && (height < 50 || height > 250) && (
              <p className="physical-info__error">
                Enter a height between 50 and 250 cm.
              </p>
            )}
          </div>

          <div className="physical-info__field">
            <span className="physical-info__label">Date of birth</span>
            <div className="physical-info__dob-group">
              <div className="physical-info__dob-field">
                <label className="physical-info__dob-label">Day</label>
                <input
                  className="physical-info__input physical-info__input--dob"
                  type="number"
                  min="1"
                  max="31"
                  placeholder="1"
                  value={birthdate.day === 0 ? "" : birthdate.day}
                  onChange={(e) =>
                    setBirthdate({ ...birthdate, day: e.target.valueAsNumber })
                  }
                  onBlur={() => setTouched((t) => ({ ...t, day: true }))}
                />
                {touched.day &&
                  birthdate.day !== 0 &&
                  (birthdate.day < 1 || birthdate.day > 31) && (
                    <p className="physical-info__error">
                      Enter a day between 1 and 31.
                    </p>
                  )}
              </div>
              <div className="physical-info__dob-field">
                <label className="physical-info__dob-label">Month</label>
                <input
                  className="physical-info__input physical-info__input--dob"
                  type="number"
                  min="1"
                  max="12"
                  placeholder="1"
                  value={birthdate.month === 0 ? "" : birthdate.month}
                  onChange={(e) =>
                    setBirthdate({
                      ...birthdate,
                      month: e.target.valueAsNumber,
                    })
                  }
                  onBlur={() => setTouched((t) => ({ ...t, month: true }))}
                />
                {touched.month &&
                  birthdate.month !== 0 &&
                  (birthdate.month < 1 || birthdate.month > 12) && (
                    <p className="physical-info__error">
                      Enter a month between 1 and 12.
                    </p>
                  )}
              </div>
              <div className="physical-info__dob-field">
                <label className="physical-info__dob-label">Year</label>
                <input
                  className="physical-info__input physical-info__input--dob"
                  type="number"
                  min="1900"
                  max="2026"
                  placeholder="1990"
                  value={birthdate.year === 0 ? "" : birthdate.year}
                  onChange={(e) =>
                    setBirthdate({ ...birthdate, year: e.target.valueAsNumber })
                  }
                  onBlur={() => setTouched((t) => ({ ...t, year: true }))}
                />
                {touched.year &&
                  birthdate.year !== 0 &&
                  (birthdate.year < 1900 || birthdate.year > 2026) && (
                    <p className="physical-info__error">
                      Enter a year between 1900 and 2026.
                    </p>
                  )}
              </div>
            </div>
          </div>

          <div className="physical-info__field">
            <span className="physical-info__label">Activity level</span>
            <div className="physical-info__radio-group">
              <label className="physical-info__radio-label">
                <input
                  className="physical-info__radio"
                  type="radio"
                  value="FitnessCategory"
                  checked={fitnessType === "FitnessCategory"}
                  onChange={() => setFitnessType("FitnessCategory")}
                />
                Category
              </label>
              <label className="physical-info__radio-label">
                <input
                  className="physical-info__radio"
                  type="radio"
                  value="EnergyExpenditure"
                  checked={fitnessType === "EnergyExpenditure"}
                  onChange={() => setFitnessType("EnergyExpenditure")}
                />
                Daily energy expenditure
              </label>
            </div>

            {fitnessType === "FitnessCategory" ? (
              <div className="physical-info__field physical-info__field--nested">
                <label className="physical-info__label">
                  Activity category
                </label>
                <select
                  className={cn({
                    "physical-info__select": true,
                    "physical-info__select--empty": fitnessLevel === null,
                  })}
                  value={
                    fitnessLevel === null
                      ? ""
                      : fitnessLevel.type === "FitnessCategory"
                        ? fitnessLevel.category
                        : "sedentary"
                  }
                  onChange={(e) =>
                    setFitnessLevel({
                      type: "FitnessCategory",
                      category: e.target.value as
                        | "sedentary"
                        | "moderately active"
                        | "active"
                        | "very active",
                    })
                  }
                >
                  {fitnessLevel === null && (
                    <option value="" disabled hidden>
                      Choose an option
                    </option>
                  )}
                  <option value="sedentary">Sedentary</option>
                  <option value="moderately active">Moderately active</option>
                  <option value="active">Active</option>
                  <option value="very active">Very active</option>
                </select>
              </div>
            ) : (
              <div className="physical-info__field physical-info__field--nested">
                <label className="physical-info__label">
                  Calories burned per day (kcal)
                </label>
                <input
                  className="physical-info__input"
                  type="number"
                  value={
                    fitnessLevel?.type === "EnergyExpenditure"
                      ? fitnessLevel.daily_expenditure_calories
                      : 0
                  }
                  onChange={(e) =>
                    setFitnessLevel({
                      type: "EnergyExpenditure",
                      daily_expenditure_calories: e.target.valueAsNumber,
                    })
                  }
                />
              </div>
            )}
          </div>

          <div className="physical-info__field">
            <label className="physical-info__label">
              Daily calorie goal (kcal)
            </label>
            <input
              className="physical-info__input physical-info__input--no-spinner"
              name="calorieGoal"
              type="number"
              inputMode="numeric"
              min="1200"
              max="6000"
              placeholder="Optional"
              value={isNaN(calorieGoal) ? "" : calorieGoal}
              onChange={(e) => setCalorieGoal(e.target.valueAsNumber)}
              onKeyDown={(e) => {
                if (e.key === "e" || e.key === "E") e.preventDefault();
              }}
              onBlur={() => setTouched((t) => ({ ...t, calorieGoal: true }))}
            />
            {touched.calorieGoal && calorieGoalProblem !== null && (
              <p className="physical-info__error">{calorieGoalProblem}</p>
            )}
          </div>

          {macroGoals.map(({ name, label, max, value, setValue, problem }) => (
            <div key={name} className="physical-info__field">
              <label className="physical-info__label">{label} (g)</label>
              <input
                className="physical-info__input physical-info__input--no-spinner"
                name={name}
                type="number"
                inputMode="numeric"
                min="20"
                max={max}
                placeholder="Optional"
                value={isNaN(value) ? "" : value}
                onChange={(e) => setValue(e.target.valueAsNumber)}
                onKeyDown={(e) => {
                  if (e.key === "e" || e.key === "E") e.preventDefault();
                }}
                onBlur={() => setTouched((t) => ({ ...t, [name]: true }))}
              />
              {touched[name] && problem !== null && (
                <p className="physical-info__error">{problem}</p>
              )}
            </div>
          ))}

          <div className="physical-info__divider" />
          <div className="physical-info__field">
            <label className="physical-info__label">Weight (kg)</label>
            <input
              className="physical-info__input"
              name="weight"
              type="number"
              min="0"
              step="0.1"
              placeholder="e.g. 77"
              value={isNaN(weight) ? "" : weight}
              onChange={(e) => setWeight(e.target.valueAsNumber)}
              onKeyDown={(e) => {
                if (e.key === "e" || e.key === "E") e.preventDefault();
              }}
              onBlur={() => setTouched((t) => ({ ...t, weight: true }))}
            />
            {touched.weight && weightProblem !== null && (
              <p className="physical-info__error">{weightProblem}</p>
            )}
          </div>

          <button
            className="physical-info__btn physical-info__btn--secondary"
            type="button"
            disabled={isNaN(weight) || weightProblem !== null}
            onClick={handleAddWeight}
          >
            Log weight
          </button>

          <div className="physical-info__actions">
            <button
              className="physical-info__btn physical-info__btn--primary"
              type="submit"
              disabled={!hasChanges || !formValid}
            >
              Save changes
            </button>
            <button
              className="physical-info__btn physical-info__btn--ghost"
              onClick={() => {
                setIsEditing(false);
                setWeightLogged(false);
                setWeight(NaN);
              }}
              type="button"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="physical-info__display">
          <dl className="physical-info__stats">
            <div className="physical-info__stat">
              <dt className="physical-info__stat-label">Name</dt>
              <StatValue value={physicalInfo.name || null} />
            </div>
            <div className="physical-info__stat">
              <dt className="physical-info__stat-label">Sex</dt>
              <StatValue
                value={physicalInfo.sex && capitalise(physicalInfo.sex)}
              />
            </div>
            <div className="physical-info__stat">
              <dt className="physical-info__stat-label">Height</dt>
              <StatValue
                value={
                  physicalInfo.height === 0 || isNaN(physicalInfo.height)
                    ? null
                    : `${physicalInfo.height} cm`
                }
              />
            </div>
            <div className="physical-info__stat">
              <dt className="physical-info__stat-label">Date of birth</dt>
              <StatValue
                value={
                  physicalInfo.birthdate.day === 0
                    ? null
                    : `${physicalInfo.birthdate.day}/${physicalInfo.birthdate.month}/${physicalInfo.birthdate.year}`
                }
              />
            </div>
            <div className="physical-info__stat">
              <dt className="physical-info__stat-label">Activity level</dt>
              <StatValue value={showFitnessLevel(physicalInfo.fitness_level)} />
            </div>
            <div className="physical-info__stat">
              <dt className="physical-info__stat-label">Daily calorie goal</dt>
              <StatValue
                value={
                  physicalInfo.calorieGoal === null
                    ? null
                    : `${physicalInfo.calorieGoal.toLocaleString("en-GB")} kcal`
                }
              />
            </div>
            {macroGoals.map(({ name, label, saved }) => (
              <div key={name} className="physical-info__stat">
                <dt className="physical-info__stat-label">{label}</dt>
                <StatValue
                  value={
                    saved === null ? null : `${saved.toLocaleString("en-GB")} g`
                  }
                />
              </div>
            ))}

            <div className="physical-info__stat">
              <dt className="physical-info__stat-label">Latest weight</dt>
              <StatValue
                value={
                  lastWeight !== undefined ? `${lastWeight.weightKg} kg` : null
                }
                emptyText="Not logged"
              />
            </div>
          </dl>
        </div>
      )}

      <div className="physical-info__weight-history">
        <h3 className="physical-info__weight-history-title">Weight history</h3>
        {physicalInfo.weight.length === 0 ? (
          <p className="physical-info__weight-empty">No weight logged.</p>
        ) : (
          <ul className="physical-info__weight-list">
            {physicalInfo.weight.map((entry, i) => (
              <li key={i} className="physical-info__weight-item">
                <span className="physical-info__weight-value">
                  {`${entry.weightKg} kg`}
                </span>
                <span className="physical-info__weight-date">
                  {showTimestamp(entry.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
