# Fitness Tracker: Claude Code context

React + TypeScript + Vite. Data is saved in localStorage.
Mobile-first web app. British English throughout.

## Commands
- `npm run dev`: start the app
- `npx tsc -b`: type check, run before every commit
- `npm test`: run unit tests, before every commit

## How to work with me
- You write all the code, including logic and tests. I review, test on
  my phone and commit.
- Do one small step, then stop so I can review.
- Show me your plan before changing any files.
- Only change what I asked for.

## Structure
- `types.ts`: all types. `storage.ts`: load, save and migrations.
- Everything lives in one `Database` object under one storage key.
- New fields in `Database` need a fallback in `loadDatabase`.
- `validation.ts`: checks on user input. `utils.ts`: small helpers.
  Keep these as plain functions, with tests.
- The unfinished workout is `draftSession`, saved on every change.
- Call `setDb` once per handler. A second call overwrites the first.
- Training components use `db` / `setDb`.
  Other components use `database` / `setDatabase`.
- Create string ids with `generateId()` from `utils.ts`, never
  `crypto.randomUUID()` directly. It fails on my phone over HTTP.

## CSS
- One stylesheet per component area, imported in the TSX files.
- BEM class names. Use the variables in `globals.css`.
- rem for font sizes and spacing. px is fine for borders and radii.
- On selects, use `background-color`, never `background`, and set
  padding sides individually. Shorthand breaks the chevron.
- Put hover styles inside `@media (hover: hover)`.
- Remove buttons also use `:active` with `--danger`, outside the
  media query, so they turn red on touch.
- Use `min-height: var(--tap-target)` on new buttons.
- Disabled buttons: `opacity: 0.4` and `cursor: not-allowed`.

## Forms
- Empty number inputs are `NaN`, shown as
  `isNaN(value) ? "" : value`.
- `NaN` is saved as `null`. `loadDatabase` turns it back for the draft.
- Number inputs block `e` and `E`, and hide the spinner.

## Copy
- Sentence case for labels, headings and buttons.
- "Remove", never "Delete".
- Confirm with "You can't undo this." before removing a saved food,
  logged meal, exercise, routine or past session, discarding a workout,
  or removing an exercise that has sets from a workout.
- Don't ask when removing a single set, or a food, portion or exercise
  inside a form. If a removal is blocked, show why and don't ask.

## Status
- Done: Home, Profile, Food items, Meals, Exercises, Routines,
  Sessions (strength only, with duration), Daily log.
- Next: polish.