import { createFaceRng, createGame, dispatch, getView } from '../src/engine/index.js';

export const SKILL_OPTIONS = {
  strong: {
    icon: 'muscle',
    short: 'Push it',
    long: 'Push the heavy thing out of the way',
    win: 'It moves!',
    miss: 'It wobbles, then you squeeze past.',
  },
  quick: {
    icon: 'boot',
    short: 'Dash',
    long: 'Dash around it before anyone notices',
    win: 'You zip through!',
    miss: 'You trip, laugh, and keep going.',
  },
  clever: {
    icon: 'star',
    short: 'Think',
    long: 'Look for a clever way around',
    win: 'You spot the gap!',
    miss: 'The idea fizzles, but the path is still there.',
  },
  kind: {
    icon: 'heart',
    short: 'Ask nicely',
    long: 'Ask nicely and offer to help',
    win: 'Kindness works!',
    miss: 'They shrug, then let you by anyway.',
  },
};

/**
 * @param {Partial<import('../src/engine/types.js').Chapter> & { steps: import('../src/engine/types.js').ChapterStep[] }} chapter
 */
export function chapterWith(chapter) {
  return {
    id: chapter.id || 'test-chapter',
    start: chapter.start || chapter.steps[0].id,
    steps: chapter.steps,
  };
}

export function obstacleChapter(overrides = {}) {
  return chapterWith({
    id: 'obstacle-chapter',
    start: 'gate',
    steps: [
      {
        id: 'gate',
        type: 'obstacle',
        ask: 'A sleepy goat blocks the gate.',
        options: SKILL_OPTIONS,
        next: 'done',
        ...overrides,
      },
      { id: 'done', type: 'say', text: 'The gate is open.' },
    ],
  });
}

export function startGame(chapter, heroes) {
  return createGame({ chapter, heroes });
}

export function play(state, action, chapter, faces = [6, 6, 6, 6, 6, 6, 6, 6]) {
  return dispatch(state, action, chapter, createFaceRng(faces));
}

export function viewOf(state, chapter) {
  return getView(state, chapter);
}

export function passAndPick(state, chapter, action, faces) {
  let next = play(state, { type: 'pass-lantern' }, chapter, faces);
  next = play(next, { type: 'choose-action', ...action }, chapter, faces);
  if (next.phase === 'action-chosen') {
    next = play(next, { type: 'roll' }, chapter, faces);
  }
  return next;
}

export function chooseAndRoll(state, chapter, action, faces) {
  let next = play(state, { type: 'choose-action', ...action }, chapter, faces);
  if (next.phase === 'action-chosen') {
    next = play(next, { type: 'roll' }, chapter, faces);
  }
  return next;
}
