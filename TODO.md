# To do

## Now

- Sessions: form, then history
- Show today's workout on Home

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
- Hover rules, Profile capitals and unused code
- Removing or editing a food changes past meals
- Replace or remove xlsx (only used by scripts/build-food-data.mjs)
- Remove Reset button before release
- Remove foods by id instead of position, to match the new key.
- Check whether search results should be sorted by score. This code calculates it and uses it to filter out weak matches, but I can't see it being used for sorting.
- Edit routine: after a save, the reopened form shows the name as typed, not as saved, and the picker keeps its last choice
- Edit exercise: after changing strength to cardio, the form remembers the old muscle group
- Profile: after logging a weight and saving, Save changes is enabled on reopening with no changes
- Profile: switching activity level type doesn't count as a change until the field below is edited
- Profile: block e and E in height, date of birth and daily calories

## Later

- Goals, water intake, daily log
