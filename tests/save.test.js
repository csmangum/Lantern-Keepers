import { describe, expect, it } from 'vitest';
import { SAVE_VERSION, deserializeState, migrateSave, serializeState } from '../src/engine/index.js';
import { obstacleChapter, play, startGame } from './helpers.js';

describe('save migration', () => {
  it('writes a version field on current saves', () => {
    const chapter = obstacleChapter();
    const state = startGame(chapter);
    const saved = serializeState(state);
    expect(saved.version).toBe(SAVE_VERSION);
    expect(saved.version).toBe(2);
  });

  it('migrates a version 1 save that stored lanternFlames and omitted honeyBuns', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = play(state, { type: 'choose-action', skill: 'strong' }, chapter, [6, 6, 6]);
    state = play(state, { type: 'roll' }, chapter, [6, 6, 6]);

    const v1 = {
      version: 1,
      chapterId: state.chapterId,
      stepId: state.stepId,
      phase: state.phase,
      heroes: state.heroes,
      lanternFlames: 6,
      turnIndex: state.turnIndex,
      flags: state.flags,
      obstacle: state.obstacle,
      finished: false,
    };

    const migrated = migrateSave(v1);
    expect(migrated.version).toBe(2);
    expect(migrated.flames).toBe(6);
    expect(migrated.honeyBuns).toBe(0);
    expect(migrated.lanternFlames).toBeUndefined();
    expect(migrated.obstacle.dice).toEqual(state.obstacle.dice);
    expect(migrated.phase).toBe('rolled');

    const loaded = deserializeState(JSON.stringify(v1));
    expect(loaded.flames).toBe(6);
    const continued = play(loaded, { type: 'continue' }, chapter, [1, 1, 1]);
    expect(continued.obstacle.dice).toEqual(state.obstacle.dice);
    expect(continued.flames).toBe(6);
  });
});
