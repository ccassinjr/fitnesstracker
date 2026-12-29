import type { ReactElement } from "react";
import type { FoodItem } from "./types";

export function fuzzyMatch(query: string, target: string): Array<number> | null {
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  const indices: Array<number> = [];
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      indices.push(ti);
      qi++;
    }
  }
  return qi === q.length ? indices : null;
}

// Higher score = better match. Rewards consecutive matches and matches at
// the start of words; penalises gaps and longer targets.
export function fuzzyScore(indices: Array<number>, target: string): number {
  const first = indices[0];
  if (first === undefined) return 0;
  let score = 0;
  let lastIdx = -2;
  for (const idx of indices) {
    if (idx === lastIdx + 1) {
      score += 5;
    }
    if (idx === 0) {
      score += 10;
    } else {
      const prev = target[idx - 1];
      if (prev === " " || prev === "-" || prev === "_") {
        score += 5;
      }
    }
    lastIdx = idx;
  }
  score -= first * 0.5;
  score -= target.length * 0.05;
  return score;
}

// Lower case, without commas and other punctuation. Keeps the
// apostrophe in words like "isn't".
function splitWords(text: string): Array<string> {
  return text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’]\p{L}+)*/gu) ?? [];
}

// A letter or number, and maybe an apostrophe, just before a position
// means it's in the middle of a word.
const MID_WORD = /[\p{L}\p{N}]['’]?$/u;

// Where the word starts a word in the target, or -1.
function findWordStart(word: string, target: string): number {
  let start = target.indexOf(word);
  while (
    start > 0 &&
    MID_WORD.test(target.slice(Math.max(0, start - 2), start))
  ) {
    start = target.indexOf(word, start + 1);
  }
  return start;
}

// Returns the letters to highlight, or null unless every word starts a
// word in the target. The order doesn't matter.
function matchWords(
  words: Array<string>,
  target: string,
): Array<number> | null {
  if (words.length === 0) return null;
  const lowerTarget = target.toLowerCase();
  const indices: Array<number> = [];
  for (const word of words) {
    const start = findWordStart(word, lowerTarget);
    if (start === -1) return null;
    for (let i = 0; i < word.length; i++) indices.push(start + i);
  }
  return indices;
}

export type FoodMatch = {
  food: FoodItem;
  // The food's position in the full list.
  originalIndex: number;
  matchIndices: Array<number>;
};

// Foods with every typed word come first, shortest name first. Then
// fuzzy matches, best score first, which still find some typos.
export function searchFoods(
  query: string,
  foods: Array<FoodItem>,
): Array<FoodMatch> {
  if (query.trim() === "") return [];
  const words = splitWords(query);
  const wordMatches: Array<FoodMatch> = [];
  const fuzzyMatches: Array<FoodMatch & { score: number }> = [];

  foods.forEach((food, originalIndex) => {
    const wordIndices = matchWords(words, food.name);
    if (wordIndices !== null) {
      wordMatches.push({ food, originalIndex, matchIndices: wordIndices });
      return;
    }
    const matchIndices = fuzzyMatch(query, food.name);
    if (matchIndices === null) return;
    const score = fuzzyScore(matchIndices, food.name);
    if (score < 18) return;
    fuzzyMatches.push({ food, originalIndex, matchIndices, score });
  });

  wordMatches.sort((a, b) => a.food.name.length - b.food.name.length);
  fuzzyMatches.sort((a, b) => b.score - a.score);
  return [...wordMatches, ...fuzzyMatches];
}

export function highlightMatch(
  name: string,
  matchIndices: Array<number>,
): ReactElement {
  const indexSet = new Set(matchIndices);
  return (
    <>
      {Array.from(name).map((ch, i) =>
        indexSet.has(i) ? (
          <strong key={i}>{ch}</strong>
        ) : (
          <span key={i}>{ch}</span>
        ),
      )}
    </>
  );
}
