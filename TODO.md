# To do

## Now

- Check the MacBook for unpushed work, then merge training-tab into main

## After that

- Export and import data
- Remove the Reset button once the live app is set up
- Log meal: focus the amount box when a food is selected
- Home: add an "Add meal" button
- Suggest meals logged often, to add in one tap
- Sessions: fill in last time's weights and reps, to accept or edit
- Sessions: suggest the next weight or reps, based on last time. Carlos writes the logic himself
- Goal calculator: work out calorie and macro goals from the profile. Carlos writes the logic himself, starting with carbohydrates. Add an exception to CLAUDE.md first

## Polish

- Validation messages on food, meal and portion forms
- Pre-defined meal slots
- Only show ml for foods with a known density
- Allow leading zeros in date of birth
- Move repeated input and button styles into shared classes
- Refresh data when a tab comes back into view
- Number fields: negatives, NaN, decimals, "Hiit"
- Keyboard access, linked labels
- Profile unused code
- Replace or remove xlsx (only used by scripts/build-food-data.mjs)
- Update the saved food list without needing Reset
- Remove foods by id instead of position, to match the new key.
- Edit routine: after a save, the reopened form shows the name as typed, not as saved, and the picker keeps its last choice
- Edit exercise: after changing strength to cardio, the form remembers the old muscle group
- Profile: after logging a weight and saving, Save changes is enabled on reopening with no changes
- Profile: switching activity level type doesn't count as a change until the field below is edited
- Profile: block e and E in height, date of birth and daily calories
- Exercise and routine cards open on tap, but aren't real buttons
- Say what each "Remove" button removes for screen readers, and name the routine arrows
- Tell screen readers which sub-tab and bottom navigation tab is selected
- Food items: disabled Previous and Next use opacity 0.35, not 0.4
- Food items: at 320px, the page count wraps onto three lines
- Edit food: disabled Add portion and Save changes still react to a mouse hover
- Remove the unused .training\_\_tab styles in training.css
- Food items: go back to the top of the list after tapping Next or Previous
- Weight history: let me remove a single weight
- Profile: show why Save changes is disabled when required fields are empty
- Activity level: remove the calorie amounts, now there is a daily calorie goal

## Later

- Start a session from a routine
- Cardio sessions
- Boxing rounds in sessions
- Water intake
- Scan barcodes (needs a reliable product database)
- Estimate calories from a photo and weight (needs an AI service and a server)
- Apple Health data (needs a native iPhone app)
