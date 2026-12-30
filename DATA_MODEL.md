# Data model

`src/types.ts` is the source of truth. This is the plain-English version.

## Built
- Physical information: name, sex, height (cm), date of birth
  - Activity level: category OR daily energy expenditure (kcal)
  - Daily calorie goal (kcal): whole number from 1,200 to 6,000, or
    null if not set
  - Daily carbohydrates, protein and fat goals (g): whole numbers, or
    null if not set. Carbohydrates 20 to 1,000, protein 20 to 400,
    fat 20 to 300
  - Weight entries: weight (kg), time
- Food item: name, then calories, carbohydrates, protein and fat per 100g
  - Common portions: name, weight or volume
- Meal: type, time, foods
  - Food in a meal: food item, its name when logged, amount, and the
    calories, carbohydrates, protein and fat for that amount
  - Nutrition is saved as exact numbers. Amounts in millilitres are
    turned into grams first, as an estimate: 1 ml is 0.92 g for oils
    (95 g of fat or more per 100g) and 1 g for everything else.
- Exercise: name, category (strength / cardio)
  - Strength: muscle group
  - Cardio: round-based or not
- Routine: name, ordered list of exercises
- Workout session: id, start time, end time (`endTime`), entries
  - The end time is saved when the workout is finished. Sessions saved
    before this was added don't have one.
  - Entry: its own id, exercise, its name when logged, order, sets
    - The entry id is needed because a workout can have the same
      exercise twice
  - Set: id, weight (kg, 0 or more), reps (whole number, 1 or more)
- Draft session (`draftSession`): the workout in progress, or null
  - Same shape as a session, saved on every change
  - Finishing moves it to `sessions` and sets the draft to null

### Empty boxes in the draft
- In the app, an empty weight or reps box is `NaN`.
- JSON can't store `NaN`, so it's saved as `null`.
- `loadDatabase` turns `null` back into `NaN`. A real 0 stays 0.
- Finished sessions have no empty boxes. The app checks this first.

## In the types, not in the app yet
- Session: notes, routine it started from
- Cardio entry: duration, calories, average heart rate, RPE 1-10, notes
  - Round-based: rounds, round length, rest

## Planned
- Goal: cut / bulk / maintenance, target weight, daily targets, dates
- Water intake: volume, time