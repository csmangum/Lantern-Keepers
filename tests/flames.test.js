import { describe, expect, it } from 'vitest';
import {
  applyFlameDelta,
  applyGustPenalty,
  clampFlames,
  createFaceRng,
  createGame,
  dispatch,
  eatHoneyBun,
  gustFlameLoss,
} from '../src/engine/index.js';
import { obstacleChapter, play, startGame } from './helpers.js';

describe('flames', () => {
  it('starts at 5 and stays inside 0..8', () => {
    const chapter = obstacleChapter();
    const state = startGame(chapter);
    expect(state.flames).toBe(5);
    expect(clampFlames(-3)).toBe(0);
    expect(clampFlames(12)).toBe(8);
    expect(applyFlameDelta(7, 2)).toBe(8);
    expect(applyFlameDelta(1, -4)).toBe(0);
  });

  it('restores 2 flames per honey bun, and the bakery can give 2 buns', () => {
    expect(eatHoneyBun(5)).toBe(7);
    expect(eatHoneyBun(7)).toBe(8);

    const chapter = {
      id: 'bakery',
      start: 'shop',
      steps: [
        { id: 'shop', type: 'say', text: 'Two honey buns, warm from the oven.', honeyBuns: 2, next: 'road' },
        { id: 'road', type: 'say', text: 'On you go.' },
      ],
    };
    let state = createGame({ chapter });
    expect(state.honeyBuns).toBe(2);
    state = { ...state, flames: 3 };
    state = dispatch(state, { type: 'eat-honey-bun' }, chapter, createFaceRng([1]));
    expect(state.flames).toBe(5);
    expect(state.honeyBuns).toBe(1);
    state = dispatch(state, { type: 'eat-honey-bun' }, chapter, createFaceRng([1]));
    expect(state.flames).toBe(7);
    expect(state.honeyBuns).toBe(0);
  });

  it('charges 1 flame on a miss and still moves forward', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = play(state, { type: 'choose-action', skill: 'kind' }, chapter, [1]);
    expect(state.phase).toBe('action-chosen');
    state = play(state, { type: 'roll' }, chapter, [1]);
    expect(state.phase).toBe('rolled');
    expect(state.flames).toBe(5);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.flames).toBe(4);
    expect(state.phase).toBe('outcome');
    state = play(state, { type: 'continue' }, chapter);
    expect(state.stepId).toBe('done');
  });

  it('does not let honey buns skip campfire or waste a bun at 8 flames', () => {
    const chapter = obstacleChapter();
    let dark = startGame(chapter);
    dark = { ...dark, flames: 0, honeyBuns: 1, phase: 'campfire', campfireReturnPhase: 'outcome' };
    expect(() => play(dark, { type: 'eat-honey-bun' }, chapter)).toThrow(/campfire/);
    dark = play(dark, { type: 'continue' }, chapter);
    expect(dark.flames).toBe(4);
    expect(dark.honeyBuns).toBe(1);

    let full = startGame(chapter);
    full = { ...full, flames: 8, honeyBuns: 1 };
    expect(() => play(full, { type: 'eat-honey-bun' }, chapter)).toThrow(/already full/);
    expect(full.honeyBuns).toBe(1);
    expect(full.flames).toBe(8);
  });

  it('never lets a short gust drop flames below 1', () => {
    expect(gustFlameLoss(5, true)).toBe(2);
    expect(gustFlameLoss(2, true)).toBe(1);
    expect(gustFlameLoss(1, true)).toBe(0);
    expect(applyGustPenalty(1, true)).toBe(1);
    expect(applyGustPenalty(2, true)).toBe(1);
  });
});
