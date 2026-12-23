# Data model

`src/types.ts` is the source of truth. This is the plain-English version.

## Built
- Physical information: name, sex, height (cm), date of birth
  - Activity level: category OR daily energy expenditure (kcal)
  - Weight entries: weight (grams), time
- Food item: name, then calories, carbohydrates, protein and fat per 100g
  - Common portions: name, weight or volume
- Meal: type, time, foods (food item + amount)
- Exercise: name, category (strength / cardio)
  - Strength: muscle group
  - Cardio: round-based or not
- Routine: name, ordered list of exercises

## Next: workout session
- Time, notes (optional), routine it started from (optional)
- Entries: exercise, its name when logged, and one of:
  - Strength: sets (reps + kg)
  - Cardio: duration, calories, average heart rate, RPE 1-10, notes
    - Round-based: rounds, round length, rest

## Planned
- Goal: cut / bulk / maintenance, target weight, daily targets, dates
- Water intake: volume, time
- Daily log: calculated from meals and sessions, not stored