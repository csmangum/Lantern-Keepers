/** Current save-state schema version. */
export const SAVE_VERSION = 2;

/** Oldest save version the engine can migrate from. */
export const MIN_SAVE_VERSION = 1;

export const FLAME_START = 5;
export const FLAME_MAX = 8;
export const FLAME_MIN = 0;
export const HONEY_BUN_RESTORE = 2;
export const BAKERY_HONEY_BUNS = 2;
export const CAMPFIRE_RESTORE = 4;
export const SMUDGE_LIGHT_COST = 1;
export const MISS_FLAME_COST = 1;
export const GO_BIG_FLAME_REWARD = 2;
export const GO_BIG_SPARKS_NEEDED = 2;
export const GUST_TARGET_SPARKS = 6;
export const GUST_SHORT_FLAME_LOSS = 2;
export const GUST_MIN_FLAMES = 1;
export const SMUDGE_GUST_HELP_FULL = 3;
export const SMUDGE_GUST_HELP_PROMISED = 2;
export const SKILL_MAX = 4;
export const DIE_SIDES = 6;
export const SPARK_TARGET_DEFAULT = 4;
export const SPARK_TARGET_PUZZLE = 5;
export const TOGETHER_HOLD_MS = 1700;
export const TOGETHER_GRACE_MS = 3500;
export const HERO_COUNT = 4;

export const STEP_TYPES = /** @type {const} */ ([
  'say',
  'hub',
  'obstacle',
  'mix',
  'choice',
  'runes',
  'gust',
  'together',
  'grow',
]);

export const PHASES = /** @type {const} */ ([
  'show',
  'pick-location',
  'pass-lantern',
  'pick-action',
  'action-chosen',
  'rolled',
  'outcome',
  'campfire',
  'pick-mix',
  'mix-result',
  'pick-choice',
  'runes',
  'runes-result',
  'gust-result',
  'together',
  'grow-pick',
  'complete',
]);
