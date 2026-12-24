import { DIE_SIDES } from './constants.js';

/**
 * Create a seedable mulberry32 generator. Same seed always yields the same sequence.
 *
 * @param {number} seed
 * @returns {import('./types.js').Rng}
 */
export function createRng(seed) {
  let state = seed >>> 0;
  return function rng() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Create an RNG that yields a fixed list of floats in [0, 1).
 *
 * @param {number[]} values
 * @returns {import('./types.js').Rng}
 */
export function createSequenceRng(values) {
  let index = 0;
  return function rng() {
    if (values.length === 0) {
      throw new Error('Sequence RNG has no values');
    }
    const value = values[index % values.length];
    index += 1;
    return value;
  };
}

/**
 * Create an RNG that yields the given d6 faces in order (then repeats).
 *
 * @param {number[]} faces
 * @returns {import('./types.js').Rng}
 */
export function createFaceRng(faces) {
  return createSequenceRng(
    faces.map((face) => {
      if (!Number.isInteger(face) || face < 1 || face > DIE_SIDES) {
        throw new Error(`Die face must be an integer 1-${DIE_SIDES}, got ${face}`);
      }
      return (face - 1) / DIE_SIDES + 0.5 / DIE_SIDES;
    }),
  );
}

/**
 * Roll one six-sided die using the injected RNG.
 *
 * @param {import('./types.js').Rng} rng
 * @returns {number}
 */
export function rollDie(rng) {
  if (typeof rng !== 'function') {
    throw new Error('Engine RNG must be a function that returns a float in [0, 1)');
  }
  const sample = rng();
  if (typeof sample !== 'number' || Number.isNaN(sample)) {
    throw new Error('Engine RNG returned a non-number');
  }
  const clamped = Math.min(0.999999999, Math.max(0, sample));
  return 1 + Math.floor(clamped * DIE_SIDES);
}

/**
 * Roll `count` dice.
 *
 * @param {import('./types.js').Rng} rng
 * @param {number} count
 * @returns {number[]}
 */
export function rollDice(rng, count) {
  const dice = [];
  for (let i = 0; i < count; i += 1) {
    dice.push(rollDie(rng));
  }
  return dice;
}
