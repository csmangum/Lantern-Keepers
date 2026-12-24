import { describe, expect, it } from 'vitest';
import { createGame, DEFAULT_RUNE_PUZZLES, puzzleForStep } from '../src/engine/index.js';
import { play, startGame } from './helpers.js';

const chapter = {
  id: 'runes-chapter',
  start: 'door',
  steps: [
    { id: 'door', type: 'runes', text: 'The door is locked.', next: 'after' },
    { id: 'after', type: 'say', text: 'The door opens.' },
  ],
};

describe('runes', () => {
  it('uses three difficulties, with a harder puzzle for puzzle masters', () => {
    expect(DEFAULT_RUNE_PUZZLES.picture.glyphs).toHaveLength(3);
    expect(DEFAULT_RUNE_PUZZLES.word.glyphs).toHaveLength(4);
    expect(DEFAULT_RUNE_PUZZLES.puzzle.glyphs).toHaveLength(5);
    expect(DEFAULT_RUNE_PUZZLES.puzzle.answer).not.toBe(DEFAULT_RUNE_PUZZLES.word.answer);

    const pictureParty = createGame({
      chapter,
      heroes: [
        { readingStyle: 'picture' },
        { readingStyle: 'picture' },
        { readingStyle: 'picture' },
        { readingStyle: 'picture' },
      ],
    });
    expect(pictureParty.runes.difficulty).toBe('picture');

    const wordParty = startGame(chapter);
    expect(wordParty.runes.difficulty).toBe('word');

    const puzzleParty = createGame({
      chapter,
      heroes: [{ readingStyle: 'puzzle' }, {}, {}, {}],
    });
    expect(puzzleParty.runes.difficulty).toBe('puzzle');
    expect(puzzleForStep(chapter.steps[0], puzzleParty.heroes).puzzle.glyphs).toHaveLength(5);
  });

  it('accepts the matching answer and then continues', () => {
    let state = startGame(chapter);
    state = play(state, { type: 'submit-runes', answer: 'nope' }, chapter);
    expect(state.phase).toBe('runes');
    expect(state.runes.solved).toBe(false);
    state = play(state, { type: 'submit-runes', answer: DEFAULT_RUNE_PUZZLES.word.answer }, chapter);
    expect(state.runes.solved).toBe(true);
    state = play(state, { type: 'continue' }, chapter);
    expect(state.stepId).toBe('after');
  });
});
