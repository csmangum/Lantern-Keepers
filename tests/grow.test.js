import { describe, expect, it } from 'vitest';
import { play, startGame } from './helpers.js';

describe('growth', () => {
  it('lets each hero raise one skill at the end, up to 4', () => {
    const chapter = {
      id: 'grow-chapter',
      start: 'grow',
      steps: [{ id: 'grow', type: 'grow', text: 'You all grew a little.' }],
    };
    let state = startGame(chapter);
    expect(state.phase).toBe('pass-lantern');
    const picks = ['kind', 'strong', 'quick', 'clever'];
    for (const skill of picks) {
      state = play(state, { type: 'pass-lantern' }, chapter);
      state = play(state, { type: 'grow', skill }, chapter);
    }
    expect(state.heroes[0].skills.kind).toBe(2);
    expect(state.heroes[1].skills.strong).toBe(2);
    expect(state.heroes[2].skills.quick).toBe(2);
    expect(state.heroes[3].skills.clever).toBe(2);
    expect(state.finished).toBe(true);
  });
});
