import {
  BAKERY_OBSTACLE,
  CHAPTER1_RUNES,
  TOWER_OBSTACLE,
  WORKSHOP_OBSTACLE,
} from './obstacles.js';

/**
 * Chapter 1: The Darkening of Emberwick.
 * Story text and choices are carried over from reference/emberwick-prototype.html.
 *
 * @type {import('../../engine/types.js').Chapter}
 */
export const chapter1 = {
  id: 'chapter-1',
  title: 'The Darkening of Emberwick',
  start: 'intro.lantern',
  steps: [
    {
      id: 'intro.lantern',
      type: 'say',
      scene: { bg: 'square' },
      text: 'Once, the Great Lantern of Emberwick kept every color, every recipe, and every song.',
      next: 'intro.dark',
    },
    {
      id: 'intro.dark',
      type: 'say',
      scene: { bg: 'square' },
      text: 'Last night the lantern went out. The village turned gray, and people forgot the things they loved.',
      next: 'intro.keepers',
    },
    {
      id: 'intro.keepers',
      type: 'say',
      scene: { bg: 'square' },
      text: 'Four keepers still hold small lanterns. Gather three pieces of colored glass, and the Great Lantern can shine again.',
      next: 'square.hub',
    },
    {
      id: 'square.hub',
      type: 'hub',
      scene: { bg: 'square' },
      text: 'Emberwick Square is quiet and gray. Where should the keepers go?',
      locations: [
        { id: 'bakery', label: 'The Bakery', start: 'bakery.arrive', doneFlag: 'bakeryDone' },
        { id: 'tower', label: 'The Bell Tower', start: 'tower.arrive', doneFlag: 'towerDone' },
        { id: 'workshop', label: "The Lanternmaker's Workshop", start: 'workshop.arrive', doneFlag: 'workshopDone' },
      ],
      next: 'smudge.ask',
    },

    {
      id: 'bakery.arrive',
      type: 'say',
      scene: { bg: 'bakery' },
      text: 'The bakery door is open. The oven is cold. A baker stares at a gray lump on the counter.',
      next: 'bakery.baker',
    },
    {
      id: 'bakery.baker',
      type: 'obstacle',
      scene: { bg: 'bakery', cast: [{ who: 'baker' }] },
      ask: '"What IS this thing?" The baker pokes her bread.',
      options: BAKERY_OBSTACLE,
      after: { bg: 'bakery', cast: [{ who: 'baker', helped: true }] },
      next: 'bakery.buns',
    },
    {
      id: 'bakery.buns',
      type: 'say',
      scene: { bg: 'bakery', cast: [{ who: 'baker', helped: true }] },
      text: 'The baker presses two honey buns into your hands. "For the road," she says, "and for the light."',
      honeyBuns: 2,
      set: { bakerHelped: true },
      next: 'bakery.shard',
    },
    {
      id: 'bakery.shard',
      type: 'say',
      scene: { bg: 'bakery', cast: [{ who: 'baker', helped: true }] },
      text: 'Behind the oven she finds a warm orange piece of glass. The first shard is yours!',
      doneFlag: 'bakeryDone',
      set: { shardOrange: true },
      next: 'square.hub',
    },

    {
      id: 'tower.arrive',
      type: 'say',
      scene: { bg: 'tower' },
      text: 'The Bell Tower stands beside a sleeping windmill. The tower window wants green light.',
      next: 'tower.mix',
    },
    {
      id: 'tower.mix',
      type: 'mix',
      scene: { bg: 'tower' },
      target: 'green',
      text: 'The mossy window will only open for green light.',
      next: 'tower.wheel',
    },
    {
      id: 'tower.wheel',
      type: 'obstacle',
      scene: { bg: 'tower' },
      ask: 'The mill wheel is stuck, and the silent bell will not wake.',
      options: TOWER_OBSTACLE,
      next: 'tower.shard',
    },
    {
      id: 'tower.shard',
      type: 'say',
      scene: { bg: 'tower' },
      text: 'The bell rings once, and a green piece of glass drops into your lantern light. The second shard!',
      doneFlag: 'towerDone',
      set: { shardGreen: true },
      next: 'square.hub',
    },

    {
      id: 'workshop.arrive',
      type: 'say',
      scene: { bg: 'workshop' },
      text: "The Lanternmaker's Workshop is full of quiet glass. A cabinet lock is covered in old runes, and the forge wants purple light.",
      next: 'workshop.mix',
    },
    {
      id: 'workshop.mix',
      type: 'mix',
      scene: { bg: 'workshop' },
      target: 'purple',
      text: 'The cold forge will wake only for purple light.',
      next: 'workshop.runes',
    },
    {
      id: 'workshop.runes',
      type: 'runes',
      scene: { bg: 'workshop' },
      text: 'Copy the three glowing runes.',
      puzzles: CHAPTER1_RUNES,
      next: 'workshop.crate',
    },
    {
      id: 'workshop.crate',
      type: 'obstacle',
      scene: { bg: 'workshop' },
      ask: 'A crate of colored glass has cracked, and the lanternmaker cannot remember the pattern.',
      options: WORKSHOP_OBSTACLE,
      next: 'workshop.shard',
    },
    {
      id: 'workshop.shard',
      type: 'say',
      scene: { bg: 'workshop' },
      text: 'The cabinet opens. Inside waits a purple piece of glass — the third shard!',
      doneFlag: 'workshopDone',
      set: { shardPurple: true },
      next: 'square.hub',
    },

    {
      id: 'smudge.ask',
      type: 'choice',
      whose: 'hero',
      flag: 'smudge',
      scene: { bg: 'alley', cast: [{ who: 'smudge' }] },
      text: 'In a gray alley, a soot-sprite named Smudge hugs a cold hearth. "May I come with you?"',
      choices: [
        {
          id: 'invited',
          short: 'Invite Smudge along',
          long: 'Invite Smudge along',
          label: 'Invite Smudge along',
          set: { smudge: 'invited' },
        },
        {
          id: 'light',
          short: 'Give Smudge a light (−1 flame)',
          long: 'Give Smudge a light (−1 flame)',
          label: 'Give Smudge a light (−1 flame)',
          costFlames: 1,
          set: { smudge: 'light' },
        },
        {
          id: 'promised',
          short: 'Promise to come back',
          long: 'Promise to come back',
          label: 'Promise to come back',
          set: { smudge: 'promised' },
        },
      ],
      next: 'smudge.result',
    },
    {
      id: 'smudge.result',
      type: 'say',
      scene: [
        { when: { flag: 'smudge', eq: 'invited' }, scene: { bg: 'alley', cast: [{ who: 'smudge' }] } },
        { when: { flag: 'smudge', eq: 'light' }, scene: { bg: 'alley', cast: [{ who: 'smudge' }] } },
        { default: true, scene: { bg: 'alley', cast: [{ who: 'smudge' }] } },
      ],
      text: [
        { when: { flag: 'smudge', eq: 'invited' }, text: 'Smudge trots beside the keepers, leaving tiny warm footprints.' },
        { when: { flag: 'smudge', eq: 'light' }, text: 'Smudge cups the little light and glows like a coal. "I will help when the wind comes."' },
        { when: { flag: 'smudge', eq: 'promised' }, text: 'Smudge nods and waits by the hearth.' },
        { default: true, text: 'Smudge nods and waits by the hearth.' },
      ],
      next: 'gust.intro',
    },
    {
      id: 'gust.intro',
      type: 'say',
      scene: { bg: 'square' },
      text: 'A Great Gust races down the street and tries to blow the lanterns out!',
      next: 'gust.help',
    },
    {
      id: 'gust.help',
      type: 'say',
      scene: { bg: 'square' },
      text: [
        { when: { flag: 'smudge', eq: 'invited' }, text: 'Smudge hangs on and cheers. That help is worth 3 sparks.' },
        { when: { flag: 'smudge', eq: 'light' }, text: 'Smudge’s gifted light leans into the wind. That help is worth 3 sparks.' },
        { default: true, text: 'Smudge promised to help from the alley. That help is worth 2 sparks.' },
      ],
      next: 'gust.wind',
    },
    {
      id: 'gust.wind',
      type: 'gust',
      scene: { bg: 'square' },
      text: 'Hold tight! Roll your best skill. No add-ons in the gust.',
      win: 'Together you gather {total} sparks! The Great Gust whooshes past, and the lanterns stay lit.',
      miss: 'The gust is strong. You gathered {total} sparks, short of 6. The lanterns dip, but the last flame stays. You lose {loss} flame{plural}.',
      set: { gustDone: true },
      next: 'together.hold',
    },
    {
      id: 'together.hold',
      type: 'together',
      scene: { bg: 'finale' },
      text: 'At the Great Lantern, all four keepers must hold their lights together. Tap or hold each colored pad. A pad stays lit for a moment after a finger lifts.',
      next: 'finale.relit',
    },
    {
      id: 'finale.relit',
      type: 'say',
      scene: { bg: 'finale' },
      text: [
        {
          when: { flag: 'smudge', eq: 'invited' },
          text: 'The three pieces of glass click into the Great Lantern. Color floods Emberwick — bread, bells, songs, and names. Smudge dances in the new gold light.',
        },
        {
          when: { flag: 'smudge', eq: 'light' },
          text: 'The three pieces of glass click into the Great Lantern. Color floods Emberwick — bread, bells, songs, and names. Smudge’s little coal shines like a star.',
        },
        {
          default: true,
          text: 'The three pieces of glass click into the Great Lantern. Color floods Emberwick — bread, bells, songs, and names. In the alley, Smudge sees the glow and smiles.',
        },
      ],
      next: 'finale.grow',
    },
    {
      id: 'finale.grow',
      type: 'say',
      scene: { bg: 'finale' },
      text: 'The keepers grew braver tonight. Each one may raise a skill.',
      next: 'finale.skills',
    },
    {
      id: 'finale.skills',
      type: 'grow',
      scene: { bg: 'finale' },
      text: 'Raise one skill by 1. Skills stop at 4.',
      next: 'finale.rest',
    },
    {
      id: 'finale.rest',
      type: 'say',
      scene: { bg: 'finale' },
      text: 'Emberwick remembers. The Lantern Keepers rest, ready for whatever chapter comes next.',
    },
  ],
};

export { BAKERY_OBSTACLE, CHAPTER1_RUNES, TOWER_OBSTACLE, WORKSHOP_OBSTACLE };
