import { describe, expect, it } from 'vitest';
import { getView, resolveText, smudgeGustBonus } from '../src/engine/index.js';
import { play, startGame } from './helpers.js';

const gustChapter = {
  id: 'gust-smudge',
  start: 'wind',
  steps: [
    { id: 'wind', type: 'gust', text: 'A cold gust!', next: 'after' },
    { id: 'after', type: 'say', text: 'You made it.' },
  ],
};

function rollGustAll(state, chapter, faces) {
  let next = state;
  for (let i = 0; i < 4; i += 1) {
    next = play(next, { type: 'pass-lantern' }, chapter, faces);
    next = play(next, { type: 'gust-roll' }, chapter, faces);
  }
  return next;
}

describe('Smudge outcomes', () => {
  it('records invited, light, and promised as flags', () => {
    const chapter = {
      id: 'smudge-choice',
      start: 'ask',
      steps: [
        {
          id: 'ask',
          type: 'choice',
          flag: 'smudge',
          text: [
            { when: { flag: 'metSmudge', eq: true }, text: 'Smudge is waiting.' },
            { default: true, text: 'Someone small is hiding.' },
          ],
          choices: [
            { id: 'invited', short: 'Come', long: 'Invite Smudge along', set: { smudge: 'invited' } },
            { id: 'light', short: 'Light', long: 'Give Smudge a light', costFlames: 1, set: { smudge: 'light' } },
            { id: 'promised', short: 'Promise', long: 'Promise to come back', set: { smudge: 'promised' } },
          ],
          next: 'after',
        },
        {
          id: 'after',
          type: 'say',
          text: [
            { when: { flag: 'smudge', eq: 'invited' }, text: 'Smudge trots beside you.' },
            { when: { flag: 'smudge', eq: 'light' }, text: 'Smudge glows and waves.' },
            { when: { flag: 'smudge', eq: 'promised' }, text: 'Smudge nods and waits.' },
            { default: true, text: 'The road is quiet.' },
          ],
        },
      ],
    };

    for (const outcome of ['invited', 'light', 'promised']) {
      let state = startGame(chapter);
      state = play(state, { type: 'choose', choiceId: outcome }, chapter);
      expect(state.flags.smudge).toBe(outcome);
      if (outcome === 'light') {
        expect(state.flames).toBe(4);
        state = play(state, { type: 'continue' }, chapter);
      } else {
        state = play(state, { type: 'continue' }, chapter);
      }
      const view = getView(state, chapter);
      expect(view.text).toBe(resolveText(chapter.steps[1].text, { smudge: outcome }));
    }
  });

  it('adds 3 sparks if Smudge was invited or given light, or 2 if promised a return', () => {
    expect(smudgeGustBonus({ smudge: 'invited' })).toBe(3);
    expect(smudgeGustBonus({ smudge: 'light' })).toBe(3);
    expect(smudgeGustBonus({ smudge: 'promised' })).toBe(2);
    expect(smudgeGustBonus({})).toBe(0);

    for (const [flag, bonus] of [
      ['invited', 3],
      ['light', 3],
      ['promised', 2],
    ]) {
      let state = startGame(gustChapter);
      state = { ...state, flags: { smudge: flag } };
      state = rollGustAll(state, gustChapter, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
      expect(state.gust.smudgeBonus).toBe(bonus);
      expect(state.gust.total).toBe(bonus);
    }
  });
});
