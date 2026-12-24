import { STEP_TYPES } from './constants.js';
import { SKILLS } from './heroes.js';

/**
 * @param {unknown} condition
 * @param {Record<string, unknown>} flags
 * @returns {boolean}
 */
export function matchesCondition(condition, flags) {
  if (!condition) return true;
  if (Array.isArray(condition)) {
    return condition.every((entry) => matchesCondition(entry, flags));
  }
  if (typeof condition !== 'object') return false;
  const { flag, eq, neq, in: inList } = /** @type {import('./types.js').FlagCondition} */ (condition);
  if (typeof flag !== 'string') return false;
  const value = flags[flag];
  if (eq !== undefined && value !== eq) return false;
  if (neq !== undefined && value === neq) return false;
  if (Array.isArray(inList) && !inList.includes(value)) return false;
  if (eq === undefined && neq === undefined && inList === undefined) {
    return Boolean(value);
  }
  return true;
}

/**
 * Resolve conditional text or a plain string against flags.
 *
 * @param {import('./types.js').ConditionalText | undefined} value
 * @param {Record<string, unknown>} flags
 * @returns {string}
 */
export function resolveText(value, flags) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (!Array.isArray(value)) return '';
  const match = value.find((variant) => variant && !variant.default && matchesCondition(variant.when, flags));
  if (match && typeof match.text === 'string') return match.text;
  const fallback = value.find((variant) => variant && variant.default);
  if (fallback && typeof fallback.text === 'string') return fallback.text;
  const first = value.find((variant) => variant && typeof variant.text === 'string');
  return first ? first.text : '';
}

/**
 * Resolve a step's next pointer, including flag variants.
 *
 * @param {import('./types.js').ChapterStep} step
 * @param {Record<string, unknown>} flags
 * @returns {string | null}
 */
export function resolveNext(step, flags) {
  if (step.next == null) return null;
  if (typeof step.next === 'string') return step.next;
  if (!Array.isArray(step.next)) return null;
  const match = step.next.find((variant) => variant && !variant.default && matchesCondition(variant.when, flags));
  if (match && typeof match.goto === 'string') return match.goto;
  const fallback = step.next.find((variant) => variant && variant.default);
  if (fallback && typeof fallback.goto === 'string') return fallback.goto;
  return null;
}

/**
 * Resolve a conditional scene (or after-scene) against flags.
 *
 * @param {unknown} value
 * @param {Record<string, unknown>} flags
 * @returns {object | null}
 */
export function resolveScene(value, flags) {
  if (value == null) return null;
  if (!Array.isArray(value)) {
    return typeof value === 'object' ? /** @type {object} */ (value) : null;
  }
  const match = value.find((variant) => variant && !variant.default && matchesCondition(variant.when, flags));
  if (match && match.scene && typeof match.scene === 'object') return match.scene;
  const fallback = value.find((variant) => variant && variant.default);
  if (fallback && fallback.scene && typeof fallback.scene === 'object') return fallback.scene;
  return null;
}

/**
 * Find a step by id.
 *
 * @param {import('./types.js').Chapter} chapter
 * @param {string} id
 * @returns {import('./types.js').ChapterStep}
 */
export function getStep(chapter, id) {
  const step = chapter.steps.find((entry) => entry.id === id);
  if (!step) {
    throw new Error(`Chapter step "${id}" was not found`);
  }
  return step;
}

/**
 * Index steps by id.
 *
 * @param {import('./types.js').Chapter} chapter
 * @returns {Map<string, import('./types.js').ChapterStep>}
 */
export function indexSteps(chapter) {
  /** @type {Map<string, import('./types.js').ChapterStep>} */
  const map = new Map();
  for (const step of chapter.steps) {
    map.set(step.id, step);
  }
  return map;
}

/**
 * Validate a chapter. Each error names the bad step's id when one exists.
 *
 * @param {unknown} chapter
 * @returns {string[]}
 */
export function validateChapter(chapter) {
  /** @type {string[]} */
  const errors = [];
  if (!chapter || typeof chapter !== 'object') {
    return ['Chapter is missing'];
  }
  const data = /** @type {import('./types.js').Chapter} */ (chapter);
  if (typeof data.id !== 'string' || data.id.trim() === '') {
    errors.push('Chapter is missing an id');
  }
  if (!Array.isArray(data.steps) || data.steps.length === 0) {
    errors.push('Chapter has no steps');
    return errors;
  }
  if (typeof data.start !== 'string' || data.start.trim() === '') {
    errors.push('Chapter is missing a start step id');
  }

  /** @type {Set<string>} */
  const ids = new Set();
  data.steps.forEach((step, index) => {
    if (!step || typeof step !== 'object') {
      errors.push(`Chapter step at index ${index}: step is not an object`);
      return;
    }
    if (typeof step.id !== 'string' || step.id.trim() === '') {
      errors.push(`Chapter step at index ${index}: missing id`);
      return;
    }
    if (ids.has(step.id)) {
      errors.push(`Chapter step "${step.id}": duplicate id`);
    }
    ids.add(step.id);
    if (!STEP_TYPES.includes(step.type)) {
      errors.push(`Chapter step "${step.id}": unknown type "${step.type}"`);
      return;
    }
    validateStepShape(step, errors);
  });

  if (typeof data.start === 'string' && data.start && !ids.has(data.start)) {
    errors.push(`Chapter start step "${data.start}" was not found`);
  }

  for (const step of data.steps) {
    if (!step || typeof step.id !== 'string') continue;
    collectNextRefs(step).forEach((ref) => {
      if (!ids.has(ref)) {
        errors.push(`Chapter step "${step.id}": next step "${ref}" was not found`);
      }
    });
    if (step.type === 'hub' && Array.isArray(step.locations)) {
      for (const location of step.locations) {
        if (location && typeof location.start === 'string' && !ids.has(location.start)) {
          errors.push(`Chapter step "${step.id}": location "${location.id}" starts at missing step "${location.start}"`);
        }
      }
    }
  }

  return errors;
}

/**
 * Load a chapter after validation. Throws with the first error, which names the bad step.
 *
 * @param {unknown} chapter
 * @returns {import('./types.js').Chapter}
 */
export function loadChapter(chapter) {
  const errors = validateChapter(chapter);
  if (errors.length > 0) {
    throw new Error(errors[0]);
  }
  return /** @type {import('./types.js').Chapter} */ (chapter);
}

/**
 * @param {import('./types.js').ChapterStep} step
 * @param {string[]} errors
 */
function validateStepShape(step, errors) {
  const id = step.id;
  switch (step.type) {
    case 'say':
      if (step.text == null) {
        errors.push(`Chapter step "${id}": say steps need text`);
      }
      break;
    case 'hub':
      if (!Array.isArray(step.locations) || step.locations.length === 0) {
        errors.push(`Chapter step "${id}": hub steps need locations`);
      } else {
        for (const location of step.locations) {
          if (!location || typeof location.id !== 'string' || typeof location.start !== 'string') {
            errors.push(`Chapter step "${id}": each hub location needs id and start`);
          }
        }
      }
      break;
    case 'obstacle':
      if (step.ask == null) {
        errors.push(`Chapter step "${id}": obstacle steps need ask`);
      }
      if (!step.options || typeof step.options !== 'object') {
        errors.push(`Chapter step "${id}": obstacle steps need options`);
      } else {
        const keys = Object.keys(step.options);
        if (keys.length < 4) {
          errors.push(`Chapter step "${id}": obstacle steps need 4 skill options`);
        }
        for (const key of keys) {
          if (!SKILLS.includes(/** @type {import('./types.js').SkillName} */ (key))) {
            errors.push(`Chapter step "${id}": unknown obstacle skill "${key}"`);
          }
          const option = step.options[key];
          if (!option || typeof option.short !== 'string' || typeof option.long !== 'string') {
            errors.push(`Chapter step "${id}": obstacle option "${key}" needs short and long labels`);
          }
          if (!option || option.win == null || option.miss == null) {
            errors.push(`Chapter step "${id}": obstacle option "${key}" needs win and miss text`);
          }
        }
      }
      break;
    case 'mix':
      if (typeof step.target !== 'string' || step.target.trim() === '') {
        errors.push(`Chapter step "${id}": mix steps need a target color`);
      }
      break;
    case 'choice':
      if (!Array.isArray(step.choices) || step.choices.length === 0) {
        errors.push(`Chapter step "${id}": choice steps need choices`);
      } else {
        for (const choice of step.choices) {
          if (!choice || typeof choice.id !== 'string') {
            errors.push(`Chapter step "${id}": each choice needs an id`);
          }
        }
      }
      break;
    case 'runes':
      break;
    case 'gust':
      break;
    case 'together':
      break;
    case 'grow':
      break;
    default: {
      const exhaustive = /** @type {never} */ (step.type);
      errors.push(`Chapter step "${id}": unhandled type "${exhaustive}"`);
    }
  }
}

/**
 * @param {import('./types.js').ChapterStep} step
 * @returns {string[]}
 */
function collectNextRefs(step) {
  /** @type {string[]} */
  const refs = [];
  if (typeof step.next === 'string') {
    refs.push(step.next);
  } else if (Array.isArray(step.next)) {
    for (const variant of step.next) {
      if (variant && typeof variant.goto === 'string') refs.push(variant.goto);
    }
  }
  if (Array.isArray(step.choices)) {
    for (const choice of step.choices) {
      if (choice && typeof choice.next === 'string') refs.push(choice.next);
    }
  }
  return refs;
}

/**
 * Whether a step should be skipped because its `when` clause fails.
 *
 * @param {import('./types.js').ChapterStep} step
 * @param {Record<string, unknown>} flags
 * @returns {boolean}
 */
export function shouldSkipStep(step, flags) {
  if (!step.when) return false;
  return !matchesCondition(step.when, flags);
}

/**
 * Unfinished hub locations for the current flags.
 *
 * @param {import('./types.js').ChapterStep} step
 * @param {Record<string, unknown>} flags
 * @returns {import('./types.js').HubLocation[]}
 */
export function unfinishedLocations(step, flags) {
  if (!Array.isArray(step.locations)) return [];
  return step.locations.filter((location) => {
    const doneFlag = location.doneFlag || `${location.id}Done`;
    return !flags[doneFlag];
  });
}
