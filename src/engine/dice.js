import { GO_BIG_SPARKS_NEEDED } from './constants.js';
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
 * Roll an obstacle and resolve sparks. Does not mutate game state.
 *
 * @param {object} input
 * @param {import('./types.js').Rng} input.rng
 * @param {import('./types.js').Hero} input.hero
 * @param {import('./types.js').SkillName} input.skill
 * @param {boolean} [input.actOut]
 * @param {import('./types.js').Hero | null} [input.helper]
 * @param {boolean} [input.goBig]
 * @returns {{ dice: number[], sparks: number, target: number, success: boolean, needed: number, diceCount: number }}
 */
export function rollObstacle({ rng, hero, skill, actOut = false, helper = null, goBig = false }) {
  const diceCount = obstacleDiceCount({ hero, skill, actOut, helper });
  const dice = rollDice(rng, diceCount);
  const resolved = resolveRoll({ dice, readingStyle: hero.readingStyle, goBig });
  return { dice, diceCount, ...resolved };
}

/**
 * Gust roll: best skill only, no act-out, help, or Go big.
 *
 * @param {object} input
 * @param {import('./types.js').Rng} input.rng
 * @param {import('./types.js').Hero} input.hero
 * @param {import('./types.js').SkillName} input.skill
 * @returns {{ dice: number[], sparks: number, target: number }}
 */
export function rollGust({ rng, hero, skill }) {
  const dice = rollDice(rng, hero.skills[skill]);
  const target = sparkTargetFor(hero.readingStyle);
  return {
    dice,
    target,
    sparks: countSparks(dice, target),
  };
}
