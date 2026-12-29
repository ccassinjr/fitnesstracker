# To do

## Now

## After that

- Add a daily calorie goal that the user types in
- Home: show calories eaten against the goal, with macro totals
- Home: label the weight card when nothing is logged

## Polish

- Validation messages on food, meal and portion forms
- Pre-defined meal slots
- Only show ml for foods with a known density
- Allow leading zeros in date of birth
- Move repeated input and button styles into shared classes
- Export and import data
- Refresh data when a tab comes back into view
- Number fields: negatives, NaN, decimals, "Hiit"
- Unsaved weight on Profile is lost on save
- Cancel should fully undo food and profile edits
- Food search misses good matches
- Keyboard access, linked labels, bigger routine arrows
- Profile capitals and unused code
- Replace or remove xlsx (only used by scripts/build-food-data.mjs)
- Remove Reset button before release
- Remove foods by id instead of position, to match the new key.
- Check whether search results should be sorted by score. This code calculates it and uses it to filter out weak matches, but I can't see it being used for sorting.
- Edit routine: after a save, the reopened form shows the name as typed, not as saved, and the picker keeps its last choice
- Edit exercise: after changing strength to cardio, the form remembers the old muscle group
- Profile: after logging a weight and saving, Save changes is enabled on reopening with no changes
- Profile: switching activity level type doesn't count as a change until the field below is edited
- Profile: block e and E in height, date of birth and daily calories
- Use --tap-target on buttons across the app, starting with the remove buttons
- Ask to confirm before removing an exercise.
- Add a pressed style (:active) to buttons, so taps show on a phone
- Make the sub-tabs real buttons, so they work with a keyboard and screen reader
- Make the exercise category badge neutral, so it doesn't look like a button
- Home: say "Weight not logged" on the empty weight card
- Profile: show a message when weight history is empty
- Profile: show "Not set" for sex and activity level until chosen
- Home: use showDay for the date, so the format is only in one place
- Meal foods: keep the amount on one line next to a long food name
- Meal history: shorten "Remove meal" to "Remove", so the date and button fit on one line
- Log meal form: write "Carbohydrates" in full and add a space before "g", to match the Log tab

## Later

- Show today's workout on Home
- Start a session from a routine
- Cardio sessions
- Boxing rounds in sessions
- Water intake
- Food data: the build script drops foods with 0 carbs, protein or fat, so many oils and plain meats may be missing
- Food data: some values are wrong, such as Organic Extra Virgin Olive Oil at 163 kcal
