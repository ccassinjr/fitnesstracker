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
- Cancel should fully undo food and profile edits
- Keyboard access, linked labels, bigger routine arrows
- Profile unused code
- Replace or remove xlsx (only used by scripts/build-food-data.mjs)
- Remove Reset button before release
- Remove foods by id instead of position, to match the new key.
- Edit routine: after a save, the reopened form shows the name as typed, not as saved, and the picker keeps its last choice
- Edit exercise: after changing strength to cardio, the form remembers the old muscle group
- Profile: after logging a weight and saving, Save changes is enabled on reopening with no changes
- Profile: switching activity level type doesn't count as a change until the field below is edited
- Profile: block e and E in height, date of birth and daily calories
- Use --tap-target on buttons across the app, starting with the remove buttons
- Add a pressed style (:active) to buttons, so taps show on a phone
- Make the sub-tabs real buttons, so they work with a keyboard and screen reader
- Home: say "Weight not logged" on the empty weight card
- Home: use showDay for the date, so the format is only in one place
- Meal foods: keep the amount on one line next to a long food name
- Log meal form: write "Carbohydrates" in full and add a space before "g", to match the Log tab
- Exercise and routine cards open on tap, but aren't real buttons
- Say what each "Remove" button removes for screen readers, and name the routine arrows
- Tell screen readers which sub-tab and bottom navigation tab is selected
- Food items: disabled Previous and Next use opacity 0.35, not 0.4
- Remove the unused .training__tab styles in training.css

## Later

- Show today's workout on Home
- Start a session from a routine
- Cardio sessions
- Boxing rounds in sessions
- Water intake
- Food data: some values are wrong, such as Organic Extra Virgin Olive Oil at 163 kcal
