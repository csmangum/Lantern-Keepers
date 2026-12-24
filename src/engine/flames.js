import {
  CAMPFIRE_RESTORE,
  FLAME_MAX,
  FLAME_MIN,
  FLAME_START,
  GUST_MIN_FLAMES,
  GUST_SHORT_FLAME_LOSS,
  HONEY_BUN_RESTORE,
} from './constants.js';

/**
 * Clamp flames into the legal 0..8 range.
 *
 * @param {number} flames
 * @returns {number}
 */
export function clampFlames(flames) {
  if (flames > FLAME_MAX) return FLAME_MAX;
  if (flames < FLAME_MIN) return FLAME_MIN;
  return flames;
}

/**
 * Apply a flame delta and clamp to 0..8.
 *
 * @param {number} flames
 * @param {number} delta
 * @returns {number}
 */
export function applyFlameDelta(flames, delta) {
  return clampFlames(flames + delta);
}

/**
 * Starting flame count for a new game.
 *
 * @returns {number}
 */
export function startingFlames() {
  return FLAME_START;
}

/**
 * Restore flames from one honey bun (+2, max 8).
 *
 * @param {number} flames
 * @returns {number}
 */
export function eatHoneyBun(flames) {
  return applyFlameDelta(flames, HONEY_BUN_RESTORE);
}

/**
 * True when the campfire scene must play.
 *
 * @param {number} flames
 * @returns {boolean}
 */
export function needsCampfire(flames) {
  return flames <= FLAME_MIN;
}

/**
 * Campfire restores the party to 4 flames.
 *
 * @returns {number}
 */
export function restoreFromCampfire() {
  return CAMPFIRE_RESTORE;
}

/**
 * Flames lost after a short gust: up to 2, never the last flame.
 *
 * @param {number} flames
 * @param {boolean} short
 * @returns {number}
 */
export function gustFlameLoss(flames, short) {
  if (!short) return 0;
  if (flames <= GUST_MIN_FLAMES) return 0;
  return Math.min(GUST_SHORT_FLAME_LOSS, flames - GUST_MIN_FLAMES);
}

/**
 * Apply a short-gust penalty without dropping below 1.
 *
 * @param {number} flames
 * @param {boolean} short
 * @returns {number}
 */
export function applyGustPenalty(flames, short) {
  return flames - gustFlameLoss(flames, short);
}
