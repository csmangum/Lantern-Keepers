import { describe, expect, it } from 'vitest';
import {
  createFaceRng,
  createHero,
  createHeroes,
  createRng,
  helpBonusDice,
  obstacleDiceCount,
  rollDie,
  rollObstacle,
} from '../src/engine/index.js';

describe('dice', () => {
  it('rolls deterministic faces from an injected RNG', () => {
    const rng = createFaceRng([1, 4, 6]);
    expect(rollDie(rng)).toBe(1);
    expect(rollDie(rng)).toBe(4);
    expect(rollDie(rng)).toBe(6);
  });

  it('repeats the same sequence for the same seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('adds one die for acting it out', () => {
    const ember = createHero('red');
    expect(obstacleDiceCount({ hero: ember, skill: 'strong' })).toBe(3);
    expect(obstacleDiceCount({ hero: ember, skill: 'strong', actOut: true })).toBe(4);
  });

  it("adds one die for a friend, or two if the friend is White", () => {
    const heroes = createHeroes();
    const ember = heroes[0];
    const zip = heroes[1];
    const pearl = heroes[3];
    expect(helpBonusDice(zip)).toBe(1);
    expect(helpBonusDice(pearl)).toBe(2);
    expect(obstacleDiceCount({ hero: ember, skill: 'kind', helper: zip })).toBe(2);
    expect(obstacleDiceCount({ hero: ember, skill: 'kind', helper: pearl })).toBe(3);
  });

  it('succeeds on one spark, and Go big needs two', () => {
    const ember = createHero('red');
    const oneSpark = rollObstacle({
      rng: createFaceRng([4, 1, 1]),
      hero: ember,
      skill: 'strong',
    });
    expect(oneSpark.sparks).toBe(1);
    expect(oneSpark.success).toBe(true);

    const goBigShort = rollObstacle({
      rng: createFaceRng([4, 1, 1]),
      hero: ember,
      skill: 'strong',
      goBig: true,
    });
    expect(goBigShort.success).toBe(false);

    const goBigHit = rollObstacle({
      rng: createFaceRng([4, 5, 1]),
      hero: ember,
      skill: 'strong',
      goBig: true,
    });
    expect(goBigHit.sparks).toBe(2);
    expect(goBigHit.success).toBe(true);
  });

  it('requires 5+ for a puzzle master spark', () => {
    const ember = createHero('red', { readingStyle: 'puzzle' });
    const rolled = rollObstacle({
      rng: createFaceRng([4, 4, 4]),
      hero: ember,
      skill: 'strong',
    });
    expect(rolled.target).toBe(5);
    expect(rolled.sparks).toBe(0);
    expect(rolled.success).toBe(false);
  });
});
