import { describe, expect, it } from 'vitest';
import { getView } from '../src/engine/index.js';
import { obstacleChapter, play, startGame } from './helpers.js';

describe('milestone 2 engine gaps', () => {
  it('uses the chosen skill win text when a special power succeeds', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = play(state, { type: 'choose-action', special: true, skill: 'kind' }, chapter);
    state = play(state, { type: 'continue' }, chapter);
    expect(getView(state, chapter).outcomeText).toBe('Kindness works!');
  });

  it('shows the gust and growth hero whose turn it is', () => {
    const gustChapter = {
      id: 'gust-hero',
      start: 'wind',
      steps: [{ id: 'wind', type: 'gust', text: 'Hold!' }],
    };
    let gust = startGame(gustChapter);
    gust = play(gust, { type: 'pass-lantern' }, gustChapter);
    gust = play(gust, { type: 'gust-roll' }, gustChapter, [6, 6, 6]);
    expect(getView(gust, gustChapter).hero.name).toBe('Zip');
    expect(getView(gust, gustChapter).prompt).toBe('Pass the lantern to Zip.');

    const growChapter = {
      id: 'grow-hero',
      start: 'grow',
      steps: [{ id: 'grow', type: 'grow', text: 'Grow.' }],
    };
    let grow = startGame(growChapter);
    grow = play(grow, { type: 'pass-lantern' }, growChapter);
    grow = play(grow, { type: 'grow', skill: 'kind' }, growChapter);
    expect(getView(grow, growChapter).hero.name).toBe('Zip');
  });
});
