import { describe, expect, it } from 'vitest';
import {
  HERO_DEFAULTS,
  canGoBig,
  canFreeReroll,
  createHero,
  createHeroes,
  growSkill,
  resolveHeroName,
  sparkTargetFor,
  visibleObstacleSkills,
} from '../src/engine/index.js';

describe('heroes', () => {
  it('uses the four default names, colors, and skills', () => {
    const heroes = createHeroes();
    expect(heroes).toHaveLength(4);
    expect(heroes.map((hero) => hero.color)).toEqual(['red', 'yellow', 'blue', 'white']);
    expect(heroes.map((hero) => hero.name)).toEqual(['Ember', 'Zip', 'Indigo', 'Pearl']);
    expect(heroes[0].skills).toEqual(HERO_DEFAULTS.red.skills);
    expect(heroes[1].skills).toEqual(HERO_DEFAULTS.yellow.skills);
    expect(heroes[2].skills).toEqual(HERO_DEFAULTS.blue.skills);
    expect(heroes[3].skills).toEqual(HERO_DEFAULTS.white.skills);
  });

  it('falls back to the default name when a name is blank', () => {
    expect(resolveHeroName('red', '')).toBe('Ember');
    expect(resolveHeroName('yellow', '   ')).toBe('Zip');
    expect(resolveHeroName('blue', null)).toBe('Indigo');
    const heroes = createHeroes([
      { name: '' },
      { name: '  ' },
      { name: 'Nova' },
      { name: 'Pearl' },
    ]);
    expect(heroes.map((hero) => hero.name)).toEqual(['Ember', 'Zip', 'Nova', 'Pearl']);
  });

  it('sets spark targets and extras from reading style', () => {
    expect(sparkTargetFor('picture')).toBe(4);
    expect(sparkTargetFor('word')).toBe(4);
    expect(sparkTargetFor('puzzle')).toBe(5);

    const [picture, word, puzzle] = createHeroes([
      { readingStyle: 'picture' },
      { readingStyle: 'word' },
      { readingStyle: 'puzzle' },
      { readingStyle: 'word' },
    ]);
    expect(canGoBig(picture)).toBe(false);
    expect(canGoBig(word)).toBe(true);
    expect(canGoBig(puzzle)).toBe(true);
    expect(canFreeReroll(picture)).toBe(true);
    expect(canFreeReroll(word)).toBe(false);
  });

  it('shows picture readers three obstacle choices that include their two best skills', () => {
    const ember = createHero('red', { readingStyle: 'picture' });
    const visible = visibleObstacleSkills(ember, ['strong', 'quick', 'clever', 'kind']);
    expect(visible).toHaveLength(3);
    expect(visible).toContain('strong');
    expect(visible).toContain('quick');
  });

  it('grows a skill by 1 and never past 4', () => {
    const ember = createHero('red');
    const grown = growSkill(ember, 'kind');
    expect(grown.skills.kind).toBe(2);
    const maxed = { ...ember, skills: { ...ember.skills, strong: 4 } };
    expect(() => growSkill(maxed, 'strong')).toThrow(/maximum of 4/);
  });
});
