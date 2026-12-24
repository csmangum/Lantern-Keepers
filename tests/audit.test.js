import { describe, expect, it } from 'vitest';
import {
  createGame,
  deserializeState,
  getView,
  serializeState,
} from '../src/engine/index.js';
import { chooseAndRoll, obstacleChapter, play, startGame } from './helpers.js';

describe('milestone 1 audit', () => {
  it('shows word and puzzle readers four full-sentence obstacle choices', () => {
    const chapter = obstacleChapter();
    for (const readingStyle of ['word', 'puzzle']) {
      const state = createGame({
        chapter,
        heroes: [{ readingStyle }, { readingStyle }, { readingStyle }, { readingStyle }],
      });
      const ready = play(state, { type: 'pass-lantern' }, chapter);
      const view = getView(ready, chapter);
      expect(view.options).toHaveLength(4);
      expect(view.options.every((option) => option.label === option.long)).toBe(true);
      expect(view.canGoBig).toBe(true);
    }
  });

  it('rejects Go big for a picture reader and rejects a hero helping themselves', () => {
    const chapter = obstacleChapter();
    let picture = createGame({
      chapter,
      heroes: [{ readingStyle: 'picture' }, {}, {}, {}],
    });
    picture = play(picture, { type: 'pass-lantern' }, chapter);
    expect(() => play(picture, { type: 'choose-action', skill: 'strong', goBig: true }, chapter)).toThrow(/cannot Go big/);

    let state = startGame(chapter);
    state = play(state, { type: 'pass-lantern' }, chapter);
    expect(() => play(state, { type: 'choose-action', skill: 'kind', helperId: 'red' }, chapter)).toThrow(/cannot help themselves/);
  });

  it('rolls extra dice for act-out, a friend, and White helping', () => {
    const chapter = obstacleChapter();
    let actOut = startGame(chapter);
    actOut = play(actOut, { type: 'pass-lantern' }, chapter);
    actOut = chooseAndRoll(actOut, chapter, { skill: 'strong', actOut: true }, [1, 1, 1, 6]);
    expect(actOut.obstacle.dice).toHaveLength(4);

    let friend = startGame(chapter);
    friend = play(friend, { type: 'pass-lantern' }, chapter);
    friend = chooseAndRoll(friend, chapter, { skill: 'kind', helperId: 'yellow' }, [1, 6]);
    expect(friend.obstacle.dice).toHaveLength(2);

    let white = startGame(chapter);
    white = play(white, { type: 'pass-lantern' }, chapter);
    white = chooseAndRoll(white, chapter, { skill: 'kind', helperId: 'white' }, [1, 1, 6]);
    expect(white.obstacle.dice).toHaveLength(3);
  });

  it('caps Go big rewards and honey buns at 8 flames', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);
    state = { ...state, flames: 7 };
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = chooseAndRoll(state, chapter, { skill: 'strong', goBig: true }, [6, 6, 6]);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.flames).toBe(8);

    state = { ...state, flames: 8, honeyBuns: 1 };
    expect(() => play(state, { type: 'eat-honey-bun' }, chapter)).toThrow(/already full/);
    expect(state.honeyBuns).toBe(1);
    expect(state.flames).toBe(8);
  });

  it('keeps Smudge set-flags even when the choice id differs', () => {
    const chapter = {
      id: 'smudge-ids',
      start: 'ask',
      steps: [
        {
          id: 'ask',
          type: 'choice',
          flag: 'smudge',
          text: 'Smudge waits.',
          choices: [
            { id: 'invite', label: 'Come along', set: { smudge: 'invited' } },
            { id: 'promise', label: 'Come back', set: { smudge: 'promised' } },
          ],
          next: 'after',
        },
        { id: 'after', type: 'say', text: 'Onward.' },
      ],
    };
    let state = startGame(chapter);
    state = play(state, { type: 'choose', choiceId: 'invite' }, chapter);
    expect(state.flags.smudge).toBe('invited');
  });

  it('resolves conditional scenes from flags', () => {
    const chapter = {
      id: 'scene-flags',
      start: 'after',
      steps: [
        {
          id: 'after',
          type: 'say',
          text: 'Look.',
          scene: [
            { when: { flag: 'smudge', eq: 'invited' }, scene: { bg: 'road', cast: [{ who: 'smudge' }] } },
            { default: true, scene: { bg: 'road', cast: [] } },
          ],
        },
      ],
    };
    const alone = getView(startGame(chapter), chapter);
    expect(alone.scene.cast).toEqual([]);
    const invited = getView(createGame({ chapter, flags: { smudge: 'invited' } }), chapter);
    expect(invited.scene.cast).toEqual([{ who: 'smudge' }]);
  });

  it('rotates the lantern through hero-owned story decisions', () => {
    const chapter = {
      id: 'hero-choice',
      start: 'ask',
      steps: [
        {
          id: 'ask',
          type: 'choice',
          whose: 'hero',
          text: 'What do you say?',
          choices: [{ id: 'hello', label: 'Hello' }],
          next: 'done',
        },
        { id: 'done', type: 'say', text: 'They smile.' },
      ],
    };
    let state = startGame(chapter);
    expect(state.phase).toBe('pass-lantern');
    expect(getView(state, chapter).prompt).toBe('Pass the lantern to Ember.');
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = play(state, { type: 'choose', choiceId: 'hello' }, chapter);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.turnIndex).toBe(1);
    expect(state.stepId).toBe('done');
  });

  it('resumes every obstacle phase without re-rolling or charging twice', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);

    let resumed = deserializeState(serializeState(state));
    expect(resumed.phase).toBe('pass-lantern');

    state = play(state, { type: 'pass-lantern' }, chapter);
    resumed = deserializeState(serializeState(state));
    expect(resumed.phase).toBe('pick-action');

    state = play(state, { type: 'choose-action', skill: 'kind' }, chapter);
    resumed = deserializeState(serializeState(state));
    expect(resumed.phase).toBe('action-chosen');
    expect(resumed.obstacle.skill).toBe('kind');
    expect(resumed.obstacle.dice).toEqual([]);

    state = play(resumed, { type: 'roll' }, chapter, [1]);
    const dice = [...state.obstacle.dice];
    resumed = deserializeState(serializeState(state));
    expect(resumed.phase).toBe('rolled');
    expect(resumed.obstacle.dice).toEqual(dice);
    expect(resumed.flames).toBe(5);

    state = play(resumed, { type: 'continue' }, chapter, [6]);
    expect(state.flames).toBe(4);
    resumed = deserializeState(serializeState(state));
    expect(resumed.phase).toBe('outcome');
    expect(resumed.flames).toBe(4);
    expect(resumed.obstacle.dice).toEqual(dice);

    const after = play(resumed, { type: 'continue' }, chapter, [6]);
    expect(after.flames).toBe(4);
    expect(after.stepId).toBe('done');
  });

  it('resumes a campfire save and restores 4 only once', () => {
    const chapter = obstacleChapter();
    let state = startGame(chapter);
    state = { ...state, flames: 1 };
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = chooseAndRoll(state, chapter, { skill: 'kind' }, [1]);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.phase).toBe('campfire');
    expect(state.flames).toBe(0);

    let resumed = deserializeState(serializeState(state));
    resumed = play(resumed, { type: 'continue' }, chapter);
    expect(resumed.flames).toBe(4);
    expect(resumed.phase).toBe('outcome');
    resumed = play(resumed, { type: 'continue' }, chapter);
    expect(resumed.flames).toBe(4);
  });

  it('does not re-roll gust dice after a mid-gust resume', () => {
    const chapter = {
      id: 'gust-resume',
      start: 'wind',
      steps: [
        { id: 'wind', type: 'gust', text: 'Hold!', next: 'after' },
        { id: 'after', type: 'say', text: 'Safe.' },
      ],
    };
    let state = startGame(chapter);
    state = play(state, { type: 'pass-lantern' }, chapter);
    state = play(state, { type: 'gust-roll' }, chapter, [6, 6, 6]);
    const firstDice = [...state.gust.rolls[0].dice];
    let resumed = deserializeState(serializeState(state));
    expect(resumed.gust.rolls[0].dice).toEqual(firstDice);
    resumed = play(resumed, { type: 'pass-lantern' }, chapter, [1, 1, 1]);
    resumed = play(resumed, { type: 'gust-roll' }, chapter, [1, 1, 1]);
    expect(resumed.gust.rolls[0].dice).toEqual(firstDice);
  });

  it('does not grant bakery buns twice if the hub step is re-entered', () => {
    const chapter = {
      id: 'bakery-once',
      start: 'village',
      steps: [
        {
          id: 'village',
          type: 'hub',
          text: 'Where?',
          locations: [{ id: 'bakery', label: 'Bakery', start: 'shop', doneFlag: 'bakeryDone' }],
          next: 'done',
        },
        { id: 'shop', type: 'say', text: 'Two buns.', honeyBuns: 2, doneFlag: 'bakeryDone', next: 'village' },
        { id: 'done', type: 'say', text: 'Done.' },
      ],
    };
    let state = startGame(chapter);
    state = play(state, { type: 'choose-location', locationId: 'bakery' }, chapter);
    expect(state.honeyBuns).toBe(2);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.stepId).toBe('done');
    expect(state.honeyBuns).toBe(2);
  });
});
