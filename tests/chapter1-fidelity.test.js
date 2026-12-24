import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { chapter1 } from '../src/content/chapter-1/index.js';
import { createGame, getView } from '../src/engine/index.js';
import { play } from './helpers.js';

const prototype = readFileSync(new URL('../reference/emberwick-prototype.html', import.meta.url), 'utf8');
const chapterText = [
  readFileSync(new URL('../src/content/chapter-1/index.js', import.meta.url), 'utf8'),
  readFileSync(new URL('../src/content/chapter-1/obstacles.js', import.meta.url), 'utf8'),
].join('\n');
const uiText = readFileSync(new URL('../src/ui/index.js', import.meta.url), 'utf8');
const engineText = readFileSync(new URL('../src/engine/runner.js', import.meta.url), 'utf8');

const STORY = [
  'Once, the Great Lantern of Emberwick kept every color, every recipe, and every song.',
  'Last night the lantern went out. The village turned gray, and people forgot the things they loved.',
  'Four keepers still hold small lanterns. Gather three pieces of colored glass, and the Great Lantern can shine again.',
  'Emberwick Square is quiet and gray. Where should the keepers go?',
  'The bakery door is open. The oven is cold. A baker stares at a gray lump on the counter.',
  '"What IS this thing?" The baker pokes her bread.',
  'The baker presses two honey buns into your hands. "For the road," she says, "and for the light."',
  'Behind the oven she finds a warm orange piece of glass. The first shard is yours!',
  'The Bell Tower stands beside a sleeping windmill. The tower window wants green light.',
  'The mossy window will only open for green light.',
  'The mill wheel is stuck, and the silent bell will not wake.',
  'The bell rings once, and a green piece of glass drops into your lantern light. The second shard!',
  "The Lanternmaker's Workshop is full of quiet glass. A cabinet lock is covered in old runes, and the forge wants purple light.",
  'The cold forge will wake only for purple light.',
  'The runes click. The cabinet lock sighs open.',
  'A crate of colored glass has cracked, and the lanternmaker cannot remember the pattern.',
  'The cabinet opens. Inside waits a purple piece of glass — the third shard!',
  'In a gray alley, a soot-sprite named Smudge hugs a cold hearth. "May I come with you?"',
  'Invite Smudge along',
  'Give Smudge a light (−1 flame)',
  'Promise to come back',
  'Smudge trots beside the keepers, leaving tiny warm footprints.',
  'Smudge cups the little light and glows like a coal. "I will help when the wind comes."',
  'Smudge nods and waits by the hearth.',
  'A Great Gust races down the street and tries to blow the lanterns out!',
  'Smudge hangs on and cheers. That help is worth 3 sparks.',
  'Smudge’s gifted light leans into the wind. That help is worth 3 sparks.',
  'Smudge promised to help from the alley. That help is worth 2 sparks.',
  'At the Great Lantern, all four keepers must hold their lights together. Tap or hold each colored pad. A pad stays lit for a moment after a finger lifts.',
  'The three pieces of glass click into the Great Lantern. Color floods Emberwick — bread, bells, songs, and names.',
  'The keepers grew braver tonight. Each one may raise a skill.',
  'Raise one skill by 1. Skills stop at 4.',
  'Emberwick remembers. The Lantern Keepers rest, ready for whatever chapter comes next.',
  'Chapter 1 complete. Play again from the title whenever you like.',
  'The lanterns flicker out. The keepers sit by a campfire, share a story, and the flames come back — four warm lights.',
];

describe('chapter 1 story fidelity', () => {
  it('keeps prototype Chapter 1 story lines in content, UI, or engine copy', () => {
    for (const line of STORY) {
      expect(prototype, line).toContain(line);
      const haystack = `${chapterText}\n${uiText}\n${engineText}`;
      expect(haystack, line).toContain(line);
    }
  });

  it('shows picture readers 3 short bakery choices including their two best skills', () => {
    const state = createGame({
      chapter: chapter1,
      heroes: [{ readingStyle: 'picture' }, {}, {}, {}],
    });
    let next = state;
    while (getView(next, chapter1).stepId !== 'bakery.baker' || getView(next, chapter1).phase === 'show') {
      const view = getView(next, chapter1);
      if (view.phase === 'show') next = play(next, { type: 'continue' }, chapter1);
      else if (view.phase === 'pick-location') next = play(next, { type: 'choose-location', locationId: 'bakery' }, chapter1);
      else break;
    }
    next = play(next, { type: 'pass-lantern' }, chapter1);
    const view = getView(next, chapter1);
    expect(view.options).toHaveLength(3);
    expect(view.options.map((option) => option.skill)).toEqual(expect.arrayContaining(['strong', 'quick']));
    expect(view.options.every((option) => option.label === option.short)).toBe(true);
    expect(view.canGoBig).toBe(false);
  });
});
