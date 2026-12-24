import { describe, expect, it } from 'vitest';
import { enteredDice } from '../src/engine/index.js';
import { chooseAndRoll, obstacleChapter, play, startGame } from './helpers.js';

describe('real dice entry', () => {
  it('accepts entered faces for an obstacle roll and a gust roll', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = play(state, { type: 'choose-action', skill: 'strong' }, chapter);
    state = play(state, { type: 'roll', dice: [6, 2, 4] }, chapter, [1, 1, 1]);
    expect(state.obstacle.dice).toEqual([6, 2, 4]);
    expect(state.obstacle.success).toBe(true);

    const gustChapter = {
      id: 'gust-real',
      start: 'wind',
      steps: [{ id: 'wind', type: 'gust', text: 'Hold!', next: 'after' }, { id: 'after', type: 'say', text: 'Safe.' }],
    };
    let gust = startGame(gustChapter);
    gust = play(gust, { type: 'pass-lantern' }, gustChapter);
    gust = play(gust, { type: 'gust-roll', dice: [5, 5, 1] }, gustChapter, [1, 1, 1]);
    expect(gust.gust.rolls[0].dice).toEqual([5, 5, 1]);
    expect(gust.gust.rolls[0].sparks).toBe(2);
  });

  it('lets a picture reader re-roll with entered faces', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter, [{ readingStyle: 'picture' }, {}, {}, {}]);
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = chooseAndRoll(state, chapter, { skill: 'strong' }, [1, 1, 1]);
    expect(state.obstacle.success).toBe(false);
    state = play(state, { type: 'reroll', dice: [6, 6, 6] }, chapter, [1, 1, 1]);
    expect(state.obstacle.dice).toEqual([6, 6, 6]);
    expect(state.obstacle.success).toBe(true);
    expect(state.obstacle.rerollUsed).toBe(true);
  });

  it('rejects the wrong number of real dice', () => {
    expect(() => enteredDice([1, 2], 3)).toThrow(/Enter 3 real dice/);
    expect(() => enteredDice([1, 2, 7], 3)).toThrow(/1 to 6/);
  });
});
