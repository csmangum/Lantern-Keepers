# The Lantern Keepers

A story-driven party RPG for one family. This repository currently contains **Milestone 2: Playable text** — Chapter 1 runs start to finish with plain panels driven by the Milestone 1 engine.

## Run and test

```bash
npm install
npm test
npm run test:e2e
npm run build
```

`npm test` runs Vitest in Node. `npm run test:e2e` builds the game and plays Chapter 1 in Playwright WebKit.

```bash
npm run dev
npm run preview
```

The Vite `base` is `./`, so a production build works under a GitHub Pages subpath such as `/Lantern-Keepers/`.

## Layout

```
src/
  engine/    rules, dice, state, story runner. No DOM access.
  content/   chapter-1/ (story, art), shared/ (heroes, icons, characters)
  ui/        scene renderer, panels, dice tray, HUD, journal, menu
  platform/  saving, audio, speech, wake lock, photos, install, backup
tests/       Vitest rules tests and a tiny two-step sample chapter
e2e/         Playwright Chapter 1 playthroughs
```

## Engine

The engine is plain JavaScript ES modules. Public functions carry JSDoc types. Pass an RNG into `dispatch` so tests can control every die:

```js
import { createGame, dispatch, getView, createFaceRng } from './src/engine/index.js';

const state = createGame({ chapter });
const view = getView(state, chapter);
const next = dispatch(state, { type: 'continue' }, chapter, createFaceRng([4, 5, 6]));
```

Chapters are ordered lists of steps with stable ids. Supported types: `say`, `hub`, `obstacle`, `mix`, `choice`, `runes`, `gust`, `together`, `grow`. `loadChapter` validates on load and throws with the bad step's `id`.

Save state includes `version: 2`. Version 1 saves stored flames as `lanternFlames` and omitted `honeyBuns`; `migrateSave` upgrades them.

Real-table dice can be entered with `{ type: 'roll', dice: [4, 5, 6] }`, `{ type: 'reroll', dice }`, and `{ type: 'gust-roll', dice }`.

## Play Chapter 1

Open the title page, tap **Begin the chapter**, pick reading styles, and light the lanterns. The keepers use their default names until Milestone 4 adds hero creation. Toggle **Real dice** to enter tabletop faces instead of rolling in the browser.

The playable UI is intentionally plain for this milestone: a scene label, story panel, and large buttons. Full SVG scenes, the lantern light circle, sound, photos, and PWA install come later.

## Milestone 1 decisions

- Relative Vite base (`./`) for GitHub Pages subpaths.
- The engine is a pure reducer: `createGame` / `dispatch` / `getView` / `serializeState`.
- Injectable `rng()` returns a float in `[0, 1)`. `createRng(seed)` and `createFaceRng(faces)` are included for play and tests.
- Picture-reader obstacle choices are the hero's two best skills plus the next-best remaining skill, with short labels.
- Rune difficulty follows the hardest reading style in the party, so a puzzle master gets the harder code.
- Gust and growth walk the four heroes in lantern order, each behind a "Pass the lantern to…" phase.
- Mix, runes, together, and party choices are not turn-rotated. A choice step with `whose: 'hero'` is.
- Go big with only one spark is a miss. A special power is a normal success and does not award Go big flames.
- Honey buns can be eaten at any time with `{ type: 'eat-honey-bun' }`. A step may grant buns with `honeyBuns: 2`.
- When flames hit 0 for any reason, including giving Smudge the last flame, the campfire phase restores 4.
- Together is driven by timestamped finger events: 1700ms all-four hold, 3500ms grace after a lift.
- Obstacle phases are `pass-lantern` → `pick-action` → `action-chosen` → `rolled` → `outcome`. Dice are stored at `rolled`, and flames settle when leaving that phase, so resume cannot re-roll or charge twice.
- Choice `set` flags win over the choice id, so Smudge outcomes stay `invited` / `light` / `promised`.
- Conditional `scene` and `after` arrays resolve from flags the same way text does.
- Step grants such as bakery honey buns apply once per step id, even if a hub is re-entered.

## Milestone 2 decisions

- Chapter 1 story text, choices, obstacles, mix prompts, rune prompts, Smudge lines, gust lines, together prompt, campfire, and growth copy are ported from `reference/emberwick-prototype.html`.
- Mix, runes, gust, together, and grow stay data steps; short interstitial prototype pages such as “The runes click…” are their own `say` steps so the engine can resume on them later.
- Default party start uses Ember, Zip, Indigo, and Pearl. The setup page can set one reading style for everyone or a style per lantern, and Playwright uses that to cover picture, word, and puzzle playthroughs.
- Real dice are a UI setting. The engine accepts entered faces so a resume cannot invent a different roll.
- Honey buns cannot be eaten at 0 flames or during campfire, and a bun is not spent when flames are already 8.
- Mixing the same lantern twice is rejected with the prototype line “Choose a different second lantern.”
- A special power may keep the chosen skill so the outcome still uses that option's win text.
- Gust and growth views report the hero whose turn it is, even though those steps keep their own index instead of `turnIndex`.
- Campfire copy matches the prototype, including the case where Smudge is given the last flame.
- Fonts, SVG scenes, sound, IndexedDB, and the install page stay in later milestones. The running game still makes no runtime network requests.

## Prototype

Open `reference/emberwick-prototype.html` in a browser to play Chapter 1, **The Darkening of Emberwick**. It is a standalone creative reference for story text, choices, SVG art, icons, colors, sound effects, and the paper cut-out algorithm. The written rules remain the source of truth; Chapter 1 content follows the prototype's story and choices.
