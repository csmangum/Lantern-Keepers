import { describe, expect, it } from 'vitest';
import {
  TOGETHER_GRACE_MS,
  TOGETHER_HOLD_MS,
  applyTogetherEvent,
  createTogetherState,
} from '../src/engine/index.js';
import { play, startGame } from './helpers.js';

describe('together', () => {
  it('exposes the 1.7s hold and 3.5s grace constants', () => {
    expect(TOGETHER_HOLD_MS).toBe(1700);
    expect(TOGETHER_GRACE_MS).toBe(3500);
  });

  it('succeeds when all four lanterns stay lit for about 1.7 seconds', () => {
    let together = createTogetherState();
    for (const lanternId of ['red', 'yellow', 'blue', 'white']) {
      together = applyTogetherEvent(together, { lanternId, down: true, at: 0 });
    }
    together = applyTogetherEvent(together, { at: 1699 });
    expect(together.complete).toBe(false);
    together = applyTogetherEvent(together, { at: 1700 });
    expect(together.complete).toBe(true);
  });

  it('keeps a lantern lit 3.5 seconds after a finger lifts so quick taps work', () => {
    let together = createTogetherState();
    together = applyTogetherEvent(together, { lanternId: 'red', down: true, at: 0 });
    together = applyTogetherEvent(together, { lanternId: 'red', down: false, at: 10 });
    together = applyTogetherEvent(together, { lanternId: 'yellow', down: true, at: 20 });
    together = applyTogetherEvent(together, { lanternId: 'yellow', down: false, at: 30 });
    together = applyTogetherEvent(together, { lanternId: 'blue', down: true, at: 40 });
    together = applyTogetherEvent(together, { lanternId: 'blue', down: false, at: 50 });
    together = applyTogetherEvent(together, { lanternId: 'white', down: true, at: 60 });
    together = applyTogetherEvent(together, { lanternId: 'white', down: false, at: 70 });
    together = applyTogetherEvent(together, { at: 70 + 1700 });
    expect(together.complete).toBe(true);

    together = createTogetherState();
    together = applyTogetherEvent(together, { lanternId: 'red', down: true, at: 0 });
    together = applyTogetherEvent(together, { lanternId: 'red', down: false, at: 0 });
    together = applyTogetherEvent(together, { lanternId: 'yellow', down: true, at: 0 });
    together = applyTogetherEvent(together, { lanternId: 'blue', down: true, at: 0 });
    together = applyTogetherEvent(together, { lanternId: 'white', down: true, at: 0 });
    together = applyTogetherEvent(together, { at: 3500 });
    expect(together.complete).toBe(false);
  });

  it('advances the story after a completed together step', () => {
    const chapter = {
      id: 'together-chapter',
      start: 'hold',
      steps: [
        { id: 'hold', type: 'together', text: 'All four lanterns!', next: 'after' },
        { id: 'after', type: 'say', text: 'The glass sings.' },
      ],
    };
    let state = startGame(chapter);
    for (const lanternId of ['red', 'yellow', 'blue', 'white']) {
      state = play(state, { type: 'together-event', lanternId, down: true, at: 0 }, chapter);
    }
    state = play(state, { type: 'together-tick', at: 1700 }, chapter);
    expect(state.together.complete).toBe(true);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.stepId).toBe('after');
  });
});
