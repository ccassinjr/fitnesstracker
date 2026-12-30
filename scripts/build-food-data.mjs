/**
 * Builds food-data.json from McCance & Widdowson's (Excel, sheet
 * "1.3 Proximates"). Download it from GOV.UK (search for "CoFID") and put
 * it in the main project folder.
 *
 * Output format per item: { id, food, "Caloric Value", Carbohydrates, Protein, Fat }
 * All values per 100 g. Missing values and 0 kcal are dropped.
 */

import XLSX from 'xlsx';
import { readdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

// ── Helpers ────────────────────────────────────────────────────────────────

function toTitleCase(str) {
  const lower = new Set(['a','an','and','as','at','but','by','for','in',
                         'nor','of','on','or','so','the','to','up','yet','with']);
  return str
    .toLowerCase()
    .replace(/[^\s]+/g, (word, offset) => {
      const bare = word.replace(/[^a-z]/g, '');
      if (offset > 0 && lower.has(bare)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    });
}

// McCance cells: "2.9", "Tr" (trace≈0), "N" (not measured)
function parseMcCanceVal(v) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  if (s === '' || s === 'N' || s === 'N/A' || s === '-') return null;
  if (s === 'Tr') return 0; // trace counts as 0
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

function round1(n) { return Math.round(n * 10) / 10; }

// Returns null if kcal is <= 0 or > 900 (kJ mixup guard), or a macro is negative
function makeEntry(name, kcal, carbs, protein, fat) {
  const r = {
    food: toTitleCase(name.trim()),
    'Caloric Value': round1(kcal),
    Carbohydrates: round1(carbs),
    Protein: round1(protein),
    Fat: round1(fat),
  };
  if (r['Caloric Value'] <= 0 || r['Caloric Value'] > 900) return null;
  if (r.Carbohydrates < 0 || r.Protein < 0 || r.Fat < 0) return null;
  return r;
}

// ── McCance & Widdowson ────────────────────────────────────────────────────

function parseMcCance() {
  const file = readdirSync(ROOT).find(
    name => name.startsWith('McCance') && name.endsWith('.xlsx'));
  if (!file) throw new Error('McCance Excel file not found in the main project folder.');
  const path = join(ROOT, file);
  const wb = XLSX.readFile(path);
  const ws = wb.Sheets['1.3 Proximates'];
  // header row 0, abbrevs row 1, full names row 2 → data from row 3
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

  const results = [];
  for (let i = 3; i < rows.length; i++) {
    const row = rows[i];
    if (typeof row[1] !== 'string') continue;
    // Spelling mistake in the Excel file
    const name = row[1].trim().replace(/(c)ommerical/i, '$1ommercial');
    if (!name) continue;

    const kcal    = parseMcCanceVal(row[12]); // Energy (kcal)
    const carbs   = parseMcCanceVal(row[11]); // Carbohydrate (g)
    const protein = parseMcCanceVal(row[9]);  // Protein (g)
    const fat     = parseMcCanceVal(row[10]); // Fat (g)

    if (!kcal    || kcal    <= 0) continue;
    if (carbs   === null || carbs   < 0) continue;
    if (protein === null || protein < 0) continue;
    if (fat     === null || fat     < 0) continue;

    const entry = makeEntry(name, kcal, carbs, protein, fat);
    if (entry) results.push(entry);
  }

  console.log(`McCance & Widdowson: ${results.length} valid entries`);
  return results;
}

// ── Ids ────────────────────────────────────────────────────────────────────

// Ids must stay the same, because saved meals refer to them. Foods with a 0
// for carbohydrates, protein or fat were added later, after foods from another
// source that have since been removed. That's why their ids start at 10115.
const FIRST_ID_WITH_ZERO = 10115;

// Left out because its calories are wrong: 187 kcal, but its carbohydrates,
// protein and fat add up to about 254.
const LEFT_OUT = 'Lemon Sole, Goujons, Baked';

// These were missing from the list at first, so they have fixed ids after
// all the others.
const ADDED_LATER = new Map([
  ['Baking Powder', 10948],
  ['Cola', 10949],
  ['Fruit Pastilles', 10950],
  ['Honey', 10951],
  ['Marmalade', 10952],
  ['Marshmallows', 10953],
  ['Sauerkraut', 10954],
  ['Tomato Juice', 10955],
]);

// Keeps the first food with each name.
function skipRepeats(entries) {
  const seen = new Set();
  return entries.filter(e => {
    const key = e.food.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function addIds(entries) {
  const hasZero = e => e.Carbohydrates === 0 || e.Protein === 0 || e.Fat === 0;
  const foods = skipRepeats([
    ...entries.filter(e => !hasZero(e)),
    ...entries.filter(hasZero),
  ]);
  const addedLater = foods.filter(e => ADDED_LATER.has(e.food));
  const others = foods.filter(e => !ADDED_LATER.has(e.food));
  return [
    ...others.filter(e => !hasZero(e)).map((e, i) => ({ id: i, ...e })),
    ...others.filter(hasZero).map((e, i) => ({ id: FIRST_ID_WITH_ZERO + i, ...e })),
    ...addedLater.map(e => ({ id: ADDED_LATER.get(e.food), ...e })),
  ].filter(e => e.food !== LEFT_OUT); // after the ids, so the others don't move
}

// ── Main ───────────────────────────────────────────────────────────────────

const foods = addIds(parseMcCance());
writeFileSync(join(ROOT, 'food-data.json'), JSON.stringify(foods, null, 2) + '\n', 'utf8');
console.log(`Done — ${foods.length} foods written to food-data.json.`);
