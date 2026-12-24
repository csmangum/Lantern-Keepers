import { describe, expect, it } from 'vitest';
import { obstacleChapter, play, startGame } from './helpers.js';

describe('campfire', () => {
  it('triggers when a miss spends the last flame, then restores 4', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);
    state = { ...state, flames: 1 };
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = play(state, { type: 'choose-action', skill: 'kind' }, chapter, [1]);
    state = play(state, { type: 'roll' }, chapter, [1]);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.flames).toBe(0);
    expect(state.phase).toBe('campfire');
    state = play(state, { type: 'continue' }, chapter);
    expect(state.flames).toBe(4);
    expect(state.phase).toBe('outcome');
  });

  it('triggers when giving Smudge the last flame, then restores 4', () => {
    const chapter = {
      id: 'smudge-light',
      start: 'smudge',
      steps: [
        {
          id: 'smudge',
          type: 'choice',
          flag: 'smudge',
          text: 'Smudge wants a light.',
          choices: [
            { id: 'invite', label: 'Come along', set: { smudge: 'invited' } },
            { id: 'light', label: 'Give a light', costFlames: 1, set: { smudge: 'light' } },
            { id: 'promise', label: 'Promise to come back', set: { smudge: 'promised' } },
          ],
          next: 'after',
        },
        { id: 'after', type: 'say', text: 'The path continues.' },
      ],
    };
    let state = startGame(chapter);
    state = { ...state, flames: 1 };
    state = play(state, { type: 'choose', choiceId: 'light' }, chapter);
    expect(state.flags.smudge).toBe('light');
    expect(state.flames).toBe(0);
    expect(state.phase).toBe('campfire');
    state = play(state, { type: 'continue' }, chapter);
    expect(state.flames).toBe(4);
    expect(state.stepId).toBe('after');
  });
});
