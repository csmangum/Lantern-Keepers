import { partyRuneDifficulty } from './heroes.js';

/** @type {Record<import('./types.js').ReadingStyle, import('./types.js').RunePuzzle>} */
export const DEFAULT_RUNE_PUZZLES = {
  picture: {
    glyphs: ['sun', 'moon', 'star'],
    answer: 'sun-moon-star',
    hint: 'Tap the runes in the order they glow.',
    prompt: 'Copy the three glowing runes.',
  },
  word: {
    glyphs: ['sun', 'moon', 'star', 'leaf'],
    answer: 'sun-moon-star-leaf',
    hint: 'Read the four runes from left to right.',
    prompt: 'Enter the four-rune code.',
  },
  puzzle: {
    glyphs: ['sun', 'moon', 'star', 'leaf', 'wave'],
    answer: 'wave-leaf-star-moon-sun',
    hint: 'Puzzle masters read the five runes backwards.',
    prompt: 'Enter the five-rune code, last rune first.',
  },
};

/**
 * Normalize a rune answer for comparison.
 *
 * @param {string} answer
 * @returns {string}
 */
export function normalizeRuneAnswer(answer) {
  return String(answer || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

/**
 * Pick the rune puzzle for this step and party.
 *
 * @param {import('./types.js').ChapterStep} step
 * @param {import('./types.js').Hero[]} heroes
 * @returns {{ difficulty: import('./types.js').ReadingStyle, puzzle: import('./types.js').RunePuzzle }}
 */
export function puzzleForStep(step, heroes) {
  const difficulty = partyRuneDifficulty(heroes);
  const fromStep = step.puzzles && step.puzzles[difficulty];
  const puzzle = fromStep || DEFAULT_RUNE_PUZZLES[difficulty];
  return { difficulty, puzzle };
}

/**
 * Check a submitted rune answer.
 *
 * @param {import('./types.js').RunePuzzle} puzzle
 * @param {string} answer
 * @returns {boolean}
 */
export function checkRuneAnswer(puzzle, answer) {
  return normalizeRuneAnswer(answer) === normalizeRuneAnswer(puzzle.answer);
}
