# The Lantern Keepers

A story-driven party RPG for one family. This repository currently contains **Milestone 1: Engine** — rules, dice, state, the story runner, chapter validation, and unit tests. The playable UI comes later.

## Run and test

```bash
npm install
npm test
```

`npm test` runs Vitest in Node. No browser is required for the engine.

```bash
npm run dev
npm run build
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

## Prototype

Open `reference/emberwick-prototype.html` in a browser to play Chapter 1, **The Darkening of Emberwick**. It is a standalone creative reference for story text, choices, SVG art, icons, colors, sound effects, and the paper cut-out algorithm. Milestone 1 implements the written rules as the source of truth; later milestones should carry the prototype's story and look into the engine.
