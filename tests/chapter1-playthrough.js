import { createFaceRng, createGame, dispatch, getView } from '../src/engine/index.js';
import { chapter1 } from '../src/content/chapter-1/index.js';

const MIX_FOR = {
  green: ['blue', 'yellow'],
  purple: ['blue', 'red'],
  orange: ['red', 'yellow'],
};

/**
 * Play Chapter 1 through the engine with deterministic dice.
 *
 * @param {object} [options]
 * @param {string[]} [options.hubOrder]
 * @param {'invited' | 'light' | 'promised'} [options.smudge]
 * @param {import('../src/engine/types.js').ReadingStyle} [options.readingStyle]
 * @param {boolean} [options.missFirst]
 * @param {boolean} [options.campfire]
 * @param {number[]} [options.faces]
 */
export function playChapter1(options = {}) {
  const hubOrder = options.hubOrder || ['bakery', 'tower', 'workshop'];
  const smudge = options.smudge || 'invited';
  const readingStyle = options.readingStyle || 'word';
  const faces = options.faces || (options.missFirst || options.campfire ? [1, 1, 1, 1, 1, 1] : [6, 6, 6, 6, 6, 6]);
  const rng = createFaceRng(faces);
  const heroes = [
    { readingStyle },
    { readingStyle },
    { readingStyle },
    { readingStyle },
  ];
  let state = createGame({ chapter: chapter1, heroes });
  const seen = [];
  let campfireSeen = false;
  let rerollUsed = false;
  let firstObstacle = true;

  const step = (action) => {
    state = dispatch(state, action, chapter1, rng);
  };

  let guard = 0;
  while (!state.finished && guard < 400) {
    guard += 1;
    const view = getView(state, chapter1);
    seen.push(`${view.stepId}:${view.phase}`);

    if (view.phase === 'campfire') {
      campfireSeen = true;
      step({ type: 'continue' });
      continue;
    }
    if (view.phase === 'pass-lantern') {
      step({ type: 'pass-lantern' });
      continue;
    }
    if (view.type === 'say' && view.phase === 'show') {
      step({ type: 'continue' });
      continue;
    }
    if (view.type === 'hub' && view.phase === 'pick-location') {
      const next = hubOrder.find((id) => view.locations.some((location) => location.id === id));
      if (!next) throw new Error(`No hub location left for order ${hubOrder.join(',')}`);
      step({ type: 'choose-location', locationId: next });
      continue;
    }
    if (view.type === 'obstacle') {
      if (view.phase === 'pick-action') {
        if (options.campfire && state.flames > 1) {
          step({ type: 'choose-action', skill: view.options[0].skill });
          step({ type: 'roll' });
          continue;
        }
        if (options.missFirst && firstObstacle) {
          step({ type: 'choose-action', skill: view.options[0].skill });
          step({ type: 'roll' });
          continue;
        }
        step({ type: 'choose-action', special: true, skill: view.options[0].skill });
        continue;
      }
      if (view.phase === 'rolled') {
        if (view.canReroll && !rerollUsed) {
          rerollUsed = true;
          step({ type: 'reroll' });
          continue;
        }
        step({ type: 'continue' });
        continue;
      }
      if (view.phase === 'outcome') {
        firstObstacle = false;
        step({ type: 'continue' });
        continue;
      }
    }
    if (view.type === 'mix') {
      if (view.phase === 'pick-mix') {
        const pair = MIX_FOR[view.target];
        step({ type: 'choose-mix', colors: pair });
        continue;
      }
      if (view.phase === 'mix-result') {
        step({ type: 'continue' });
        continue;
      }
    }
    if (view.type === 'runes') {
      if (view.phase === 'runes') {
        step({ type: 'submit-runes', answer: view.runes.puzzle.answer });
        continue;
      }
      if (view.phase === 'runes-result') {
        step({ type: 'continue' });
        continue;
      }
    }
    if (view.type === 'choice' && view.phase === 'pick-choice') {
      if (options.campfire) {
        state = { ...state, flames: 1 };
      }
      step({ type: 'choose', choiceId: smudge });
      continue;
    }
    if (view.type === 'choice' && view.phase === 'outcome') {
      step({ type: 'continue' });
      continue;
    }
    if (view.type === 'gust') {
      if (view.phase === 'pick-action') {
        step({ type: 'gust-roll' });
        continue;
      }
      if (view.phase === 'gust-result') {
        step({ type: 'continue' });
        continue;
      }
    }
    if (view.type === 'together' && view.phase === 'together') {
      for (const lanternId of ['red', 'yellow', 'blue', 'white']) {
        step({ type: 'together-event', lanternId, down: true, at: 0 });
      }
      step({ type: 'together-tick', at: 1700 });
      step({ type: 'continue' });
      continue;
    }
    if (view.type === 'grow' && view.phase === 'grow-pick') {
      step({ type: 'grow', skill: view.skills[0] });
      continue;
    }
    throw new Error(`Stuck at ${view.stepId} / ${view.phase}`);
  }

  if (!state.finished) {
    throw new Error('Chapter 1 did not finish');
  }

  return { state, seen, campfireSeen, rerollUsed };
}
