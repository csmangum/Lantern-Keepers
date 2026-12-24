import { HERO_COUNT, SKILL_MAX, SPARK_TARGET_DEFAULT, SPARK_TARGET_PUZZLE } from './constants.js';

/** @type {import('./types.js').SkillName[]} */
export const SKILLS = ['strong', 'quick', 'clever', 'kind'];

/** @type {import('./types.js').HeroColor[]} */
export const HERO_COLORS = ['red', 'yellow', 'blue', 'white'];

/** @type {import('./types.js').ReadingStyle[]} */
export const READING_STYLES = ['picture', 'word', 'puzzle'];

/**
 * @typedef {object} HeroDefault
 * @property {import('./types.js').HeroColor} id
 * @property {import('./types.js').HeroColor} color
 * @property {string} name
 * @property {import('./types.js').Skills} skills
 */

/** @type {Record<import('./types.js').HeroColor, HeroDefault>} */
export const HERO_DEFAULTS = {
  red: {
    id: 'red',
    color: 'red',
    name: 'Ember',
    skills: { strong: 3, quick: 2, clever: 1, kind: 1 },
  },
  yellow: {
    id: 'yellow',
    color: 'yellow',
    name: 'Zip',
    skills: { strong: 1, quick: 3, clever: 2, kind: 1 },
  },
  blue: {
    id: 'blue',
    color: 'blue',
    name: 'Indigo',
    skills: { strong: 1, quick: 1, clever: 3, kind: 2 },
  },
  white: {
    id: 'white',
    color: 'white',
    name: 'Pearl',
    skills: { strong: 2, quick: 1, clever: 1, kind: 3 },
  },
};

/**
 * Resolve a hero name, falling back to the color's default when blank.
 *
 * @param {import('./types.js').HeroColor} color
 * @param {string | undefined | null} name
 * @returns {string}
 */
export function resolveHeroName(color, name) {
  const defaults = HERO_DEFAULTS[color];
  if (!defaults) {
    throw new Error(`Unknown hero color: ${color}`);
  }
  if (typeof name !== 'string' || name.trim() === '') {
    return defaults.name;
  }
  return name.trim();
}

/**
 * @param {unknown} style
 * @returns {style is import('./types.js').ReadingStyle}
 */
export function isReadingStyle(style) {
  return style === 'picture' || style === 'word' || style === 'puzzle';
}

/**
 * Spark target for a reading style. Puzzle masters need 5+; everyone else 4+.
 *
 * @param {import('./types.js').ReadingStyle} readingStyle
 * @returns {number}
 */
export function sparkTargetFor(readingStyle) {
  return readingStyle === 'puzzle' ? SPARK_TARGET_PUZZLE : SPARK_TARGET_DEFAULT;
}

/**
 * Picture readers cannot Go big. Word readers and puzzle masters can.
 *
 * @param {import('./types.js').Hero} hero
 * @returns {boolean}
 */
export function canGoBig(hero) {
  return hero.readingStyle !== 'picture';
}

/**
 * Picture readers get one free re-roll after a miss.
 *
 * @param {import('./types.js').Hero} hero
 * @returns {boolean}
 */
export function canFreeReroll(hero) {
  return hero.readingStyle === 'picture';
}

/**
 * How many obstacle choices a reading style is shown.
 *
 * @param {import('./types.js').ReadingStyle} readingStyle
 * @returns {number}
 */
export function choiceCountFor(readingStyle) {
  return readingStyle === 'picture' ? 3 : 4;
}

/**
 * Rank skills from best to worst. Ties keep the canonical skill order.
 *
 * @param {import('./types.js').Skills} skills
 * @returns {import('./types.js').SkillName[]}
 */
export function rankedSkills(skills) {
  return [...SKILLS].sort((a, b) => {
    const delta = skills[b] - skills[a];
    if (delta !== 0) return delta;
    return SKILLS.indexOf(a) - SKILLS.indexOf(b);
  });
}

/**
 * The hero's single best skill (gust rolls). Ties keep canonical order.
 *
 * @param {import('./types.js').Hero} hero
 * @returns {import('./types.js').SkillName}
 */
export function bestSkill(hero) {
  return rankedSkills(hero.skills)[0];
}

/**
 * Filter obstacle skill keys for a hero's reading style.
 * Picture readers see 3 choices that always include their two best skills.
 *
 * @param {import('./types.js').Hero} hero
 * @param {string[]} optionKeys
 * @returns {string[]}
 */
export function visibleObstacleSkills(hero, optionKeys) {
  const available = SKILLS.filter((skill) => optionKeys.includes(skill));
  if (hero.readingStyle !== 'picture') {
    return available;
  }
  const ranked = rankedSkills(hero.skills).filter((skill) => available.includes(skill));
  const twoBest = ranked.slice(0, 2);
  const rest = ranked.filter((skill) => !twoBest.includes(skill));
  return [...twoBest, ...rest].slice(0, 3);
}

/**
 * Label an obstacle option for the hero's reading style.
 *
 * @param {import('./types.js').Hero} hero
 * @param {import('./types.js').ObstacleOption} option
 * @returns {string}
 */
export function obstacleOptionLabel(hero, option) {
  if (hero.readingStyle === 'picture') {
    return option.short;
  }
  return option.long;
}

/**
 * Build one hero from optional player input plus color defaults.
 *
 * @param {import('./types.js').HeroColor} color
 * @param {import('./types.js').HeroInput} [input]
 * @returns {import('./types.js').Hero}
 */
export function createHero(color, input = {}) {
  const defaults = HERO_DEFAULTS[color];
  if (!defaults) {
    throw new Error(`Unknown hero color: ${color}`);
  }
  const readingStyle = isReadingStyle(input.readingStyle) ? input.readingStyle : 'word';
  /** @type {import('./types.js').Skills} */
  const skills = { ...defaults.skills };
  if (input.skills) {
    for (const skill of SKILLS) {
      const value = input.skills[skill];
      if (typeof value === 'number') {
        skills[skill] = Math.max(0, Math.min(SKILL_MAX, value));
      }
    }
  }
  return {
    id: color,
    color,
    name: resolveHeroName(color, input.name),
    skills,
    readingStyle,
    specialUsed: false,
  };
}

/**
 * Create the four heroes in lantern-pass order: Red, Yellow, Blue, White.
 *
 * @param {import('./types.js').HeroInput[]} [inputs]
 * @returns {import('./types.js').Hero[]}
 */
export function createHeroes(inputs = []) {
  if (inputs.length > 0 && inputs.length !== HERO_COUNT) {
    throw new Error(`There are always four heroes, got ${inputs.length}`);
  }
  return HERO_COLORS.map((color, index) => {
    const input = inputs[index] || {};
    const chosen = input.color || input.id || color;
    if (chosen !== color) {
      throw new Error(`Hero ${index} must be ${color}, got ${chosen}`);
    }
    return createHero(color, input);
  });
}

/**
 * Raise one skill by 1, capped at 4.
 *
 * @param {import('./types.js').Hero} hero
 * @param {import('./types.js').SkillName} skill
 * @returns {import('./types.js').Hero}
 */
export function growSkill(hero, skill) {
  if (!SKILLS.includes(skill)) {
    throw new Error(`Unknown skill: ${skill}`);
  }
  const current = hero.skills[skill];
  if (current >= SKILL_MAX) {
    throw new Error(`${hero.name}'s ${skill} is already at the maximum of ${SKILL_MAX}`);
  }
  return {
    ...hero,
    skills: {
      ...hero.skills,
      [skill]: current + 1,
    },
  };
}

/**
 * Skills a hero may still raise at the end of a chapter.
 *
 * @param {import('./types.js').Hero} hero
 * @returns {import('./types.js').SkillName[]}
 */
export function growableSkills(hero) {
  return SKILLS.filter((skill) => hero.skills[skill] < SKILL_MAX);
}

/**
 * @param {import('./types.js').Hero[]} heroes
 * @param {import('./types.js').HeroColor} id
 * @returns {import('./types.js').Hero}
 */
export function heroById(heroes, id) {
  const hero = heroes.find((entry) => entry.id === id);
  if (!hero) {
    throw new Error(`Unknown hero: ${id}`);
  }
  return hero;
}

/**
 * Extra dice when a friend helps. White's lantern gives +2; anyone else +1.
 *
 * @param {import('./types.js').Hero} helper
 * @returns {number}
 */
export function helpBonusDice(helper) {
  return helper.color === 'white' ? 2 : 1;
}

/**
 * Hardest reading style in the party, used to pick rune difficulty.
 *
 * @param {import('./types.js').Hero[]} heroes
 * @returns {import('./types.js').ReadingStyle}
 */
export function partyRuneDifficulty(heroes) {
  if (heroes.some((hero) => hero.readingStyle === 'puzzle')) return 'puzzle';
  if (heroes.some((hero) => hero.readingStyle === 'word')) return 'word';
  return 'picture';
}
