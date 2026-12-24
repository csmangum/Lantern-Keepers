import { describe, expect, it } from 'vitest';
import { loadChapter, validateChapter } from '../src/engine/index.js';
import { chapter1 } from '../src/content/chapter-1/index.js';
import { playChapter1 } from './chapter1-playthrough.js';

describe('chapter 1 content', () => {
  it('passes the engine validator with zero errors', () => {
    expect(validateChapter(chapter1)).toEqual([]);
    expect(loadChapter(chapter1).id).toBe('chapter-1');
    expect(chapter1.steps.length).toBeGreaterThan(20);
  });

  it('keeps the prototype bakery ask and hub prompt', () => {
    const baker = chapter1.steps.find((step) => step.id === 'bakery.baker');
    const hub = chapter1.steps.find((step) => step.id === 'square.hub');
    expect(baker.ask).toBe('"What IS this thing?" The baker pokes her bread.');
    expect(hub.text).toBe('Emberwick Square is quiet and gray. Where should the keepers go?');
    expect(baker.options.kind.short).toBe('Let her smell it');
  });
});

describe('chapter 1 engine playthroughs', () => {
  it('plays start to finish in bakery → tower → workshop order', () => {
    const result = playChapter1({ hubOrder: ['bakery', 'tower', 'workshop'], smudge: 'invited' });
    expect(result.state.finished).toBe(true);
    expect(result.state.flags.smudge).toBe('invited');
    expect(result.state.flags.bakeryDone).toBe(true);
    expect(result.state.honeyBuns).toBe(2);
    expect(result.state.heroes[0].skills.strong + result.state.heroes[0].skills.quick
      + result.state.heroes[0].skills.clever + result.state.heroes[0].skills.kind).toBe(8);
  });

  it('plays the three locations in other orders', () => {
    for (const hubOrder of [
      ['workshop', 'bakery', 'tower'],
      ['tower', 'workshop', 'bakery'],
    ]) {
      const result = playChapter1({ hubOrder, smudge: 'promised' });
      expect(result.state.finished).toBe(true);
      expect(result.state.flags.towerDone).toBe(true);
      expect(result.state.flags.workshopDone).toBe(true);
    }
  });

  it('records all 3 Smudge outcomes', () => {
    for (const smudge of ['invited', 'light', 'promised']) {
      const result = playChapter1({ smudge });
      expect(result.state.flags.smudge).toBe(smudge);
      expect(result.state.finished).toBe(true);
    }
  });

  it('recovers at the campfire when Smudge is given the last flame', () => {
    const result = playChapter1({ smudge: 'light', campfire: true, faces: [1, 1, 1, 1, 1, 1] });
    expect(result.campfireSeen).toBe(true);
    expect(result.state.finished).toBe(true);
    expect(result.state.flames).toBeGreaterThanOrEqual(1);
  });

  it('plays with picture, word, and puzzle reading styles', () => {
    for (const readingStyle of ['picture', 'word', 'puzzle']) {
      const result = playChapter1({
        readingStyle,
        missFirst: readingStyle === 'picture',
        faces: readingStyle === 'picture' ? [1, 1, 1, 6, 6, 6] : [6, 6, 6, 6],
      });
      expect(result.state.finished).toBe(true);
      expect(result.state.heroes.every((hero) => hero.readingStyle === readingStyle)).toBe(true);
      if (readingStyle === 'picture') {
        expect(result.rerollUsed).toBe(true);
      }
      if (readingStyle === 'puzzle') {
        expect(result.seen.some((entry) => entry.startsWith('workshop.runes:'))).toBe(true);
      }
    }
  });
});
