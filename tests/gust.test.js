import { describe, expect, it } from 'vitest';
import { play, startGame } from './helpers.js';

const chapter = {
  id: 'gust-chapter',
  start: 'wind',
  steps: [
    { id: 'wind', type: 'gust', text: 'Hold the lanterns!', next: 'after' },
    { id: 'after', type: 'say', text: 'The gust passes.' },
  ],
};

function rollAll(state, faces) {
  let next = state;
  for (let i = 0; i < 4; i += 1) {
    next = play(next, { type: 'pass-lantern' }, chapter, faces);
    next = play(next, { type: 'gust-roll' }, chapter, faces);
  }
  return next;
}

describe('gust', () => {
  it('has each hero roll their best skill once with no add-ons', () => {
    let state = startGame(chapter);
    state = rollAll(state, [6, 6, 6, 6]);
    expect(state.gust.rolls).toHaveLength(4);
    expect(state.gust.rolls[0].skill).toBe('strong');
    expect(state.gust.rolls[0].dice).toHaveLength(3);
    expect(state.gust.rolls[1].skill).toBe('quick');
    expect(state.gust.rolls[1].dice).toHaveLength(3);
    expect(state.gust.rolls[2].skill).toBe('clever');
    expect(state.gust.rolls[3].skill).toBe('kind');
    expect(state.gust.success).toBe(true);
    expect(state.flames).toBe(5);
  });

  it('loses up to 2 flames on a short gust and never the last one', () => {
    let state = startGame(chapter);
    state = { ...state, flames: 5 };
    state = rollAll(state, [1, 1, 1, 1]);
    expect(state.gust.success).toBe(false);
    expect(state.gust.flameLoss).toBe(2);
    expect(state.flames).toBe(3);

    state = startGame(chapter);
    state = { ...state, flames: 1 };
    state = rollAll(state, [1, 1, 1, 1]);
    expect(state.flames).toBe(1);
    expect(state.phase).toBe('gust-result');
  });
});
