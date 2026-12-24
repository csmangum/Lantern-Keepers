import { describe, expect, it } from 'vitest';
import { createGame, getView } from '../src/engine/index.js';
import { twoStepChapter } from './fixtures/two-step-chapter.js';
import { play } from './helpers.js';

describe('two-step sample chapter', () => {
  it('runs start to finish through the engine with no engine changes', () => {
    let state = createGame({ chapter: twoStepChapter });
    let view = getView(state, twoStepChapter);
    expect(view.stepId).toBe('hello');
    expect(view.text).toBe('The lanterns are lit.');
    expect(view.phase).toBe('show');

    state = play(state, { type: 'continue' }, twoStepChapter);
    view = getView(state, twoStepChapter);
    expect(view.stepId).toBe('goodbye');
    expect(view.text).toBe('The path is open.');

    state = play(state, { type: 'continue' }, twoStepChapter);
    view = getView(state, twoStepChapter);
    expect(state.finished).toBe(true);
    expect(view.finished).toBe(true);
    expect(view.phase).toBe('complete');
  });
});
