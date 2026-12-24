import { MIN_SAVE_VERSION, SAVE_VERSION } from './constants.js';
import { createHeroes } from './heroes.js';
import { startingFlames } from './flames.js';

/**
 * Serialize game state to a plain JSON-safe object.
 *
 * @param {import('./types.js').GameState} state
 * @returns {import('./types.js').GameState}
 */
export function serializeState(state) {
  return JSON.parse(JSON.stringify(state));
}

/**
 * Migrate a parsed save object up to the current schema version.
 *
 * Version 1 stored flames as `lanternFlames` and omitted `honeyBuns`.
 *
 * @param {Record<string, unknown>} raw
 * @returns {import('./types.js').GameState}
 */
export function migrateSave(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Save data is missing');
  }
  const version = typeof raw.version === 'number' ? raw.version : 0;
  if (version < MIN_SAVE_VERSION) {
    throw new Error(`Save version ${version} is too old to migrate`);
  }
  if (version > SAVE_VERSION) {
    throw new Error(`Save version ${version} is newer than this game`);
  }

  /** @type {Record<string, unknown>} */
  let data = { ...raw };

  if (data.version === 1) {
    data = migrateV1ToV2(data);
  }

  return normalizeState(data);
}

/**
 * Parse and migrate a save from a JSON string or object.
 *
 * @param {string | Record<string, unknown>} input
 * @returns {import('./types.js').GameState}
 */
export function deserializeState(input) {
  const raw = typeof input === 'string' ? JSON.parse(input) : input;
  return migrateSave(/** @type {Record<string, unknown>} */ (raw));
}

/**
 * @param {Record<string, unknown>} data
 * @returns {Record<string, unknown>}
 */
function migrateV1ToV2(data) {
  const flames = typeof data.lanternFlames === 'number'
    ? data.lanternFlames
    : typeof data.flames === 'number'
      ? data.flames
      : startingFlames();
  const next = { ...data };
  delete next.lanternFlames;
  next.flames = flames;
  next.honeyBuns = typeof data.honeyBuns === 'number' ? data.honeyBuns : 0;
  next.version = 2;
  return next;
}

/**
 * Fill defaults so a migrated save is a complete GameState.
 *
 * @param {Record<string, unknown>} data
 * @returns {import('./types.js').GameState}
 */
function normalizeState(data) {
  const heroes = Array.isArray(data.heroes) ? data.heroes : createHeroes();
  return {
    version: SAVE_VERSION,
    chapterId: typeof data.chapterId === 'string' ? data.chapterId : '',
    stepId: typeof data.stepId === 'string' ? data.stepId : null,
    phase: typeof data.phase === 'string' ? data.phase : 'show',
    heroes: /** @type {import('./types.js').Hero[]} */ (heroes),
    flames: typeof data.flames === 'number' ? data.flames : startingFlames(),
    honeyBuns: typeof data.honeyBuns === 'number' ? data.honeyBuns : 0,
    turnIndex: typeof data.turnIndex === 'number' ? data.turnIndex : 0,
    flags: data.flags && typeof data.flags === 'object' ? { .../** @type {Record<string, unknown>} */ (data.flags) } : {},
    obstacle: data.obstacle ? /** @type {import('./types.js').ObstaclePending} */ (data.obstacle) : null,
    gust: data.gust ? /** @type {import('./types.js').GustPending} */ (data.gust) : null,
    together: data.together ? /** @type {import('./types.js').TogetherPending} */ (data.together) : null,
    mix: data.mix ? /** @type {import('./types.js').MixPending} */ (data.mix) : null,
    runes: data.runes ? /** @type {import('./types.js').RunesPending} */ (data.runes) : null,
    grow: data.grow ? /** @type {import('./types.js').GrowPending} */ (data.grow) : null,
    choiceId: typeof data.choiceId === 'string' ? data.choiceId : null,
    finished: Boolean(data.finished),
    campfireReturnPhase: typeof data.campfireReturnPhase === 'string' ? data.campfireReturnPhase : null,
    grantedSteps: Array.isArray(data.grantedSteps) ? [...data.grantedSteps] : [],
  };
}
