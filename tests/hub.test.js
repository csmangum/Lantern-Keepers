import { describe, expect, it } from 'vitest';
import { getView } from '../src/engine/index.js';
import { play, startGame } from './helpers.js';

describe('hub', () => {
  it('lets the party visit unfinished locations in any order', () => {
    const chapter = {
      id: 'hub-chapter',
      start: 'village',
      steps: [
        {
          id: 'village',
          type: 'hub',
          text: 'Where next?',
          locations: [
            { id: 'bakery', label: 'Bakery', start: 'bakery', doneFlag: 'bakeryDone' },
            { id: 'mill', label: 'Mill', start: 'mill', doneFlag: 'millDone' },
          ],
          next: 'done',
        },
        { id: 'bakery', type: 'say', text: 'Bread!', doneFlag: 'bakeryDone', next: 'village' },
        { id: 'mill', type: 'say', text: 'Flour!', doneFlag: 'millDone', next: 'village' },
        { id: 'done', type: 'say', text: 'All three glasses... wait, two stops.' },
      ],
    };
    let state = startGame(chapter);
    expect(getView(state, chapter).locations.map((location) => location.id)).toEqual(['bakery', 'mill']);
    state = play(state, { type: 'choose-location', locationId: 'mill' }, chapter);
    expect(state.stepId).toBe('mill');
    state = play(state, { type: 'continue' }, chapter);
    expect(state.stepId).toBe('village');
    expect(getView(state, chapter).locations.map((location) => location.id)).toEqual(['bakery']);
    state = play(state, { type: 'choose-location', locationId: 'bakery' }, chapter);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.stepId).toBe('done');
  });
});
