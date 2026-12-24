import { describe, expect, it } from 'vitest';
import { mixLights, resolveMix } from '../src/engine/index.js';
import { play, startGame } from './helpers.js';

describe('light mixing', () => {
  it('makes orange, green, and purple from the matching pairs', () => {
    expect(mixLights('red', 'yellow').made).toBe('orange');
    expect(mixLights('yellow', 'red').made).toBe('orange');
    expect(mixLights('blue', 'yellow').made).toBe('green');
    expect(mixLights('blue', 'red').made).toBe('purple');
  });

  it('explains a wrong mix and costs nothing', () => {
    const wrong = resolveMix('red', 'blue', 'orange');
    expect(wrong.correct).toBe(false);
    expect(wrong.made).toBe('purple');
    expect(wrong.explanation).toMatch(/purple/);

    const chapter = {
      id: 'mix-chapter',
      start: 'paint',
      steps: [
        { id: 'paint', type: 'mix', target: 'orange', text: 'Make orange.', next: 'done' },
        { id: 'done', type: 'say', text: 'The glass glows orange.' },
      ],
    };
    let state = startGame(chapter);
    const flames = state.flames;
    state = play(state, { type: 'choose-mix', colors: ['red', 'blue'] }, chapter);
    expect(state.phase).toBe('mix-result');
    expect(state.mix.correct).toBe(false);
    expect(state.mix.explanation).toMatch(/purple/);
    expect(state.flames).toBe(flames);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.phase).toBe('pick-mix');
    state = play(state, { type: 'choose-mix', a: 'red', b: 'yellow' }, chapter);
    expect(state.mix.correct).toBe(true);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.stepId).toBe('done');
  });

  it('rejects mixing the same lantern twice', () => {
    const chapter = {
      id: 'mix-same',
      start: 'paint',
      steps: [{ id: 'paint', type: 'mix', target: 'green', text: 'Make green.' }],
    };
    const state = startGame(chapter);
    expect(() => play(state, { type: 'choose-mix', colors: ['blue', 'blue'] }, chapter)).toThrow(/different second lantern/);
  });
});
