import { DIE_SIDES, GO_BIG_SPARKS_NEEDED } from './constants.js';
import { helpBonusDice, sparkTargetFor } from './heroes.js';
import { rollDice } from './rng.js';

/**
 * Count sparks: dice whose face is at or above the target.
 *
 * @param {number[]} dice
 * @param {number} target
 * @returns {number}
 */
export function countSparks(dice, target) {
  return dice.filter((face) => face >= target).length;
}

/**
 * How many dice an obstacle roll uses, including act-out and help.
 *
 * @param {object} input
 * @param {import('./types.js').Hero} input.hero
 * @param {import('./types.js').SkillName} input.skill
 * @param {boolean} [input.actOut]
 * @param {import('./types.js').Hero | null} [input.helper]
 * @returns {number}
 */
export function obstacleDiceCount({ hero, skill, actOut = false, helper = null }) {
  let count = hero.skills[skill];
  if (actOut) count += 1;
  if (helper) count += helpBonusDice(helper);
  return count;
}

/**
 * Resolve a skill roll that has already been thrown.
 *
 * @param {object} input
 * @param {number[]} input.dice
 * @param {import('./types.js').ReadingStyle} input.readingStyle
 * @param {boolean} [input.goBig]
 * @returns {{ sparks: number, target: number, success: boolean, needed: number }}
 */
export function resolveRoll({ dice, readingStyle, goBig = false }) {
  const target = sparkTargetFor(readingStyle);
  const sparks = countSparks(dice, target);
  const needed = goBig ? GO_BIG_SPARKS_NEEDED : 1;
  return {
    sparks,
    target,
    needed,
    success: sparks >= needed,
  };
}

/**
 * Validate player-entered real dice faces.
 *
 * @param {unknown} dice
 * @param {number} count
 * @returns {number[]}
 */
export function enteredDice(dice, count) {
  if (!Array.isArray(dice) || dice.length !== count) {
    throw new Error(`Enter ${count} real dice`);
  }
  return dice.map((face) => {
    if (!Number.isInteger(face) || face < 1 || face > DIE_SIDES) {
      throw new Error(`Each real die must be a whole number from 1 to ${DIE_SIDES}`);
    }
    return face;
  });
}

/**
 * Roll an obstacle and resolve sparks. Does not mutate game state.
 * Pass `dice` to use real-table faces instead of the RNG.
 *
 * @param {object} input
 * @param {import('./types.js').Rng} input.rng
 * @param {import('./types.js').Hero} input.hero
 * @param {import('./types.js').SkillName} input.skill
 * @param {boolean} [input.actOut]
 * @param {import('./types.js').Hero | null} [input.helper]
 * @param {boolean} [input.goBig]
 * @param {number[]} [input.dice]
 * @returns {{ dice: number[], sparks: number, target: number, success: boolean, needed: number, diceCount: number }}
 */
export function rollObstacle({ rng, hero, skill, actOut = false, helper = null, goBig = false, dice }) {
  const diceCount = obstacleDiceCount({ hero, skill, actOut, helper });
  const faces = dice ? enteredDice(dice, diceCount) : rollDice(rng, diceCount);
  const resolved = resolveRoll({ dice: faces, readingStyle: hero.readingStyle, goBig });
  return { dice: faces, diceCount, ...resolved };
}

/**
 * Gust roll: best skill only, no act-out, help, or Go big.
 * Pass `dice` to use real-table faces instead of the RNG.
 *
 * @param {object} input
 * @param {import('./types.js').Rng} input.rng
 * @param {import('./types.js').Hero} input.hero
 * @param {import('./types.js').SkillName} input.skill
 * @param {number[]} [input.dice]
 * @returns {{ dice: number[], sparks: number, target: number }}
 */
export function rollGust({ rng, hero, skill, dice }) {
  const count = hero.skills[skill];
  const faces = dice ? enteredDice(dice, count) : rollDice(rng, count);
  const target = sparkTargetFor(hero.readingStyle);
  return {
    dice: faces,
    target,
    sparks: countSparks(faces, target),
  };
}
