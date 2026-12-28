# Fitness Tracker: Claude Code context

React + TypeScript + Vite. Data is saved in localStorage.
Mobile-first web app. British English throughout.

## Commands
- `npm run dev`: start the app
- `npx tsc -b`: type check, run before every commit
- `npm test`: run unit tests, before every commit

## How to work with me
- I'm learning, so I write the logic: state, handlers, types, forms.
- Explain one small step, let me try it, then review my code.
- You can write CSS, repetitive markup and file splits.
- Show me your plan before changing any files.
- Only change what I asked for.

## Structure
- `types.ts`: all types. `storage.ts`: load, save and migrations.
- Everything lives in one `Database` object under one storage key.
- New arrays in `Database` need a fallback in `loadDatabase`.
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
- Disabled buttons: `opacity: 0.4` and `cursor: not-allowed`.

## Forms
- Empty number inputs are `NaN`, shown as
  `isNaN(value) ? "" : value`.
- Number inputs block `e` and `E`, and hide the spinner.

## Copy
- Sentence case for labels, headings and buttons.
- "Remove", never "Delete".

## Status
- Done: Home, Profile, Food items, Meals, Exercises, Routines.
- Next: Sessions (`SessionForm.tsx` and `SessionLog.tsx`).