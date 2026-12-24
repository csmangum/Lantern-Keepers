import { describe, expect, it } from 'vitest';
import { loadChapter, validateChapter } from '../src/engine/index.js';
import { twoStepChapter } from './fixtures/two-step-chapter.js';

describe('chapter validation', () => {
  it('accepts a well-formed chapter', () => {
    expect(validateChapter(twoStepChapter)).toEqual([]);
    expect(loadChapter(twoStepChapter).id).toBe('sample-two-step');
  });

  it('fails with a message that names the bad step id', () => {
    const broken = {
      id: 'broken',
      start: 'hello',
      steps: [
        { id: 'hello', type: 'say', text: 'Hi', next: 'missing-skill' },
        { id: 'missing-skill', type: 'obstacle', ask: 'Uh oh' },
      ],
    };
    const errors = validateChapter(broken);
    expect(errors.some((error) => error.includes('missing-skill'))).toBe(true);
    expect(() => loadChapter(broken)).toThrow(/missing-skill/);
  });

  it('names a step whose next pointer does not exist', () => {
    const broken = {
      id: 'dangling',
      start: 'hello',
      steps: [{ id: 'hello', type: 'say', text: 'Hi', next: 'nowhere' }],
    };
    expect(() => loadChapter(broken)).toThrow(/hello/);
    expect(() => loadChapter(broken)).toThrow(/nowhere/);
  });
});
