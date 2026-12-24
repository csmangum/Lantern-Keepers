import { describe, expect, it } from 'vitest';
import {
  createGame,
  deserializeState,
  getView,
  serializeState,
} from '../src/engine/index.js';
import { chooseAndRoll, obstacleChapter, play, startGame } from './helpers.js';

describe('story runner', () => {
  it('shows Pass the lantern before each obstacle turn and rotates heroes in order', () => {
    const chapter = {
      id: 'two-obstacles',
      start: 'one',
      steps: [
        {
          id: 'one',
          type: 'obstacle',
          ask: 'First gate',
          options: obstacleChapter().steps[0].options,
          next: 'two',
        },
        {
          id: 'two',
          type: 'obstacle',
          ask: 'Second gate',
          options: obstacleChapter().steps[0].options,
        },
      ],
    };
    let state = startGame(chapter);
    let view = getView(state, chapter);
    expect(state.phase).toBe('pass-lantern');
    expect(view.prompt).toBe('Pass the lantern to Ember.');

    state = play(state, { type: 'pass-lantern' }, chapter);
    state = chooseAndRoll(state, chapter, { skill: 'strong' }, [6, 6, 6]);
    state = play(state, { type: 'continue' }, chapter);
    state = play(state, { type: 'continue' }, chapter);

    expect(state.stepId).toBe('two');
    expect(state.turnIndex).toBe(1);
    view = getView(state, chapter);
    expect(view.prompt).toBe('Pass the lantern to Zip.');
  });

  it('lets a special power succeed without a roll, once per hero per chapter', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = play(state, { type: 'choose-action', special: true }, chapter, [1, 1, 1]);
    expect(state.obstacle.special).toBe(true);
    expect(state.obstacle.dice).toEqual([]);
    expect(state.obstacle.success).toBe(true);
    expect(state.heroes[0].specialUsed).toBe(true);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.flames).toBe(5);

    const again = {
      ...state,
      stepId: 'gate',
      phase: 'pick-action',
      turnIndex: 0,
      obstacle: {
        skill: null,
        actOut: false,
        helperId: null,
        goBig: false,
        special: false,
        dice: [],
        sparks: 0,
        success: false,
        rerollUsed: false,
        settled: false,
        flameDelta: 0,
      },
    };
    expect(() => play(again, { type: 'choose-action', special: true }, chapter)).toThrow(/already used/);
  });

  it('gives picture readers one free re-roll after a miss', () => {
    const chapter = obstacleChapter();
    let state = createGame({
      chapter,
      heroes: [{ readingStyle: 'picture' }, {}, {}, {}],
    });
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = chooseAndRoll(state, chapter, { skill: 'strong' }, [1, 1, 1]);
    expect(state.obstacle.success).toBe(false);
    expect(getView(state, chapter).canReroll).toBe(true);
    state = play(state, { type: 'reroll' }, chapter, [6, 6, 6]);
    expect(state.obstacle.rerollUsed).toBe(true);
    expect(state.obstacle.success).toBe(true);
    expect(state.flames).toBe(5);
    expect(() => play(state, { type: 'reroll' }, chapter, [6, 6, 6])).toThrow(/already been used|successful/);
  });

  it('awards 2 flames when Go big succeeds', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = chooseAndRoll(state, chapter, { skill: 'strong', goBig: true }, [6, 6, 1]);
    expect(state.obstacle.success).toBe(true);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.flames).toBe(7);
  });

  it('does not re-roll or double-charge when resuming mid-obstacle', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = play(state, { type: 'choose-action', skill: 'kind' }, chapter, [1]);
    expect(state.phase).toBe('action-chosen');
    expect(state.obstacle.skill).toBe('kind');
    expect(state.obstacle.dice).toEqual([]);
    state = play(state, { type: 'roll' }, chapter, [1]);
    const rolledDice = [...state.obstacle.dice];
    expect(state.phase).toBe('rolled');
    expect(state.flames).toBe(5);

    let resumed = deserializeState(serializeState(state));
    expect(resumed.obstacle.dice).toEqual(rolledDice);
    expect(resumed.flames).toBe(5);

    resumed = play(resumed, { type: 'continue' }, chapter, [6, 6, 6]);
    expect(resumed.obstacle.dice).toEqual(rolledDice);
    expect(resumed.flames).toBe(4);
    expect(resumed.phase).toBe('outcome');

    const again = deserializeState(serializeState(resumed));
    const after = play(again, { type: 'continue' }, chapter, [6, 6, 6]);
    expect(after.flames).toBe(4);
    expect(after.stepId).toBe('done');
  });

  it('filters picture-reader obstacle choices to short labels', () => {
    const chapter = obstacleChapter();
    const state = createGame({
      chapter,
      heroes: [{ readingStyle: 'picture' }, {}, {}, {}],
    });
    const ready = play(state, { type: 'pass-lantern' }, chapter);
    const view = getView(ready, chapter);
    expect(view.options).toHaveLength(3);
    expect(view.options.map((option) => option.skill)).toEqual(expect.arrayContaining(['strong', 'quick']));
    expect(view.options[0].label).toBe(view.options[0].short);
  });
});
