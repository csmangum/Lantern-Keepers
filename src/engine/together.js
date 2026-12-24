import { HERO_COLORS } from './heroes.js';
import { TOGETHER_GRACE_MS, TOGETHER_HOLD_MS } from './constants.js';

export { TOGETHER_GRACE_MS, TOGETHER_HOLD_MS };

/**
 * Fresh together-step state. All four lanterns start dark.
 *
 * @returns {import('./types.js').TogetherPending}
 */
export function createTogetherState() {
  /** @type {Record<import('./types.js').HeroColor, import('./types.js').TogetherLantern>} */
  const lanterns = {
    red: { down: false, liftedAt: null },
    yellow: { down: false, liftedAt: null },
    blue: { down: false, liftedAt: null },
    white: { down: false, liftedAt: null },
  };
  return {
    lanterns,
    allLitSince: null,
    complete: false,
  };
}

/**
 * A lantern stays lit while pressed, and for 3.5s after the finger lifts.
 *
 * @param {import('./types.js').TogetherLantern} lantern
 * @param {number} now
 * @returns {boolean}
 */
export function isLanternLit(lantern, now) {
  if (lantern.down) return true;
  if (lantern.liftedAt == null) return false;
  return now - lantern.liftedAt < TOGETHER_GRACE_MS;
}

/**
 * True when every lantern is lit at `now`.
 *
 * @param {import('./types.js').TogetherPending} together
 * @param {number} now
 * @returns {boolean}
 */
export function allLanternsLit(together, now) {
  return HERO_COLORS.every((color) => isLanternLit(together.lanterns[color], now));
}

/**
 * Apply a finger down/up or a clock tick and update the 1.7s all-four hold.
 *
 * @param {import('./types.js').TogetherPending} together
 * @param {{ lanternId?: import('./types.js').HeroColor, down?: boolean, at: number }} event
 * @returns {import('./types.js').TogetherPending}
 */
export function applyTogetherEvent(together, event) {
  if (together.complete) {
    return together;
  }
  const now = event.at;
  /** @type {import('./types.js').TogetherPending} */
  const next = {
    lanterns: {
      red: { ...together.lanterns.red },
      yellow: { ...together.lanterns.yellow },
      blue: { ...together.lanterns.blue },
      white: { ...together.lanterns.white },
    },
    allLitSince: together.allLitSince,
    complete: together.complete,
  };

  if (event.lanternId) {
    const lantern = next.lanterns[event.lanternId];
    if (!lantern) {
      throw new Error(`Unknown lantern: ${event.lanternId}`);
    }
    if (event.down) {
      lantern.down = true;
    } else {
      lantern.down = false;
      lantern.liftedAt = now;
    }
  }

  if (allLanternsLit(next, now)) {
    if (next.allLitSince == null) {
      next.allLitSince = now;
    }
    if (now - next.allLitSince >= TOGETHER_HOLD_MS) {
      next.complete = true;
    }
  } else {
    next.allLitSince = null;
  }

  return next;
}
