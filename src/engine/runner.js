import {
  BAKERY_HONEY_BUNS,
  FLAME_MAX,
  GO_BIG_FLAME_REWARD,
  GUST_TARGET_SPARKS,
  MISS_FLAME_COST,
  SAVE_VERSION,
  SMUDGE_GUST_HELP_FULL,
  SMUDGE_GUST_HELP_PROMISED,
  SMUDGE_LIGHT_COST,
} from './constants.js';
import {
  getStep,
  loadChapter,
  resolveNext,
  resolveScene,
  resolveText,
  shouldSkipStep,
  unfinishedLocations,
} from './chapter.js';
import { obstacleDiceCount, rollGust, rollObstacle } from './dice.js';
import {
  applyFlameDelta,
  applyGustPenalty,
  eatHoneyBun as restoreHoneyBun,
  gustFlameLoss,
  needsCampfire,
  restoreFromCampfire,
  startingFlames,
} from './flames.js';
import {
  bestSkill,
  canFreeReroll,
  canGoBig,
  createHeroes,
  growSkill,
  growableSkills,
  helpBonusDice,
  heroById,
  obstacleOptionLabel,
  sparkTargetFor,
  visibleObstacleSkills,
} from './heroes.js';
import { resolveMix } from './mix.js';
import { checkRuneAnswer, puzzleForStep } from './runes.js';
import { applyTogetherEvent, createTogetherState } from './together.js';

/**
 * Start a new game from a validated chapter.
 *
 * @param {object} options
 * @param {import('./types.js').Chapter} options.chapter
 * @param {import('./types.js').HeroInput[]} [options.heroes]
 * @param {Record<string, unknown>} [options.flags]
 * @returns {import('./types.js').GameState}
 */
export function createGame({ chapter, heroes, flags = {} }) {
  const loaded = loadChapter(chapter);
  /** @type {import('./types.js').GameState} */
  const state = {
    version: SAVE_VERSION,
    chapterId: loaded.id,
    stepId: loaded.start,
    phase: 'show',
    heroes: createHeroes(heroes || []),
    flames: startingFlames(),
    honeyBuns: 0,
    turnIndex: 0,
    flags: { ...flags },
    obstacle: null,
    gust: null,
    together: null,
    mix: null,
    runes: null,
    grow: null,
    choiceId: null,
    finished: false,
    campfireReturnPhase: null,
    grantedSteps: [],
  };
  return enterStep(state, loaded, loaded.start);
}

/**
 * Apply one action. RNG is injected so tests can control every die.
 *
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').GameAction} action
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').Rng} rng
 * @returns {import('./types.js').GameState}
 */
export function dispatch(state, action, chapter, rng) {
  if (!action || typeof action.type !== 'string') {
    throw new Error('Action needs a type');
  }
  const loaded = loadChapter(chapter);
  if (state.finished && action.type !== 'eat-honey-bun') {
    throw new Error('The chapter is already finished');
  }

  let next = cloneState(state);
  if (!next.finished && needsCampfire(next.flames) && next.phase !== 'campfire') {
    next.campfireReturnPhase = next.campfireReturnPhase || next.phase;
    next.phase = 'campfire';
    return next;
  }
  if (next.phase === 'campfire' && action.type !== 'continue') {
    throw new Error('The campfire scene is waiting');
  }

  switch (action.type) {
    case 'continue':
      return continueGame(next, loaded);
    case 'pass-lantern':
      return acknowledgePass(next, loaded);
    case 'choose-action':
      return chooseAction(next, loaded, action, rng);
    case 'roll':
      return rollChosenAction(next, loaded, rng, action);
    case 'reroll':
      return rerollObstacle(next, loaded, rng, action);
    case 'choose-mix':
      return chooseMix(next, loaded, action);
    case 'choose':
      return chooseStory(next, loaded, action);
    case 'choose-location':
      return chooseLocation(next, loaded, action);
    case 'submit-runes':
      return submitRunes(next, loaded, action);
    case 'gust-roll':
      return gustRoll(next, loaded, rng, action);
    case 'together-event':
      return togetherEvent(next, loaded, action);
    case 'together-tick':
      return togetherEvent(next, loaded, { type: 'together-tick', at: action.at });
    case 'grow':
      return growHero(next, loaded, action);
    case 'eat-honey-bun':
      return eatHoneyBun(next);
    case 'grant-honey-buns':
      return grantHoneyBuns(next, action);
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

/**
 * Describe what the UI (or a test) should show for the current state.
 *
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @returns {object}
 */
export function getView(state, chapter) {
  const loaded = loadChapter(chapter);
  if (state.finished || !state.stepId) {
    return {
      finished: true,
      phase: 'complete',
      flames: state.flames,
      honeyBuns: state.honeyBuns,
      heroes: state.heroes,
      flags: state.flags,
    };
  }

  const step = getStep(loaded, state.stepId);
  const hero = actingHero(state, step);
  const view = {
    finished: false,
    chapterId: state.chapterId,
    stepId: step.id,
    type: step.type,
    phase: state.phase,
    flames: state.flames,
    honeyBuns: state.honeyBuns,
    heroes: state.heroes,
    flags: state.flags,
    turnIndex: state.turnIndex,
    hero,
    text: resolveText(step.text, state.flags),
    ask: resolveText(step.ask, state.flags),
    scene: resolveScene(step.scene, state.flags),
    after: state.phase === 'outcome' ? resolveScene(step.after, state.flags) : null,
    gust: state.gust,
  };

  if (state.phase === 'pass-lantern') {
    const passHero = passTarget(state, step);
    return {
      ...view,
      passTo: passHero.name,
      passHero,
      prompt: `Pass the lantern to ${passHero.name}.`,
    };
  }

  if (state.phase === 'campfire') {
    return {
      ...view,
      text: 'The lanterns flicker out. The keepers sit by a campfire, share a story, and the flames come back — four warm lights.',
    };
  }

  switch (step.type) {
    case 'say':
      return view;
    case 'hub':
      return {
        ...view,
        locations: unfinishedLocations(step, state.flags),
      };
    case 'obstacle':
      return obstacleView(view, state, step, hero);
    case 'mix':
      return {
        ...view,
        target: step.target,
        mix: state.mix,
      };
    case 'choice':
      return {
        ...view,
        choices: visibleChoices(step, hero),
        choiceId: state.choiceId,
      };
    case 'runes':
      return {
        ...view,
        runes: state.runes,
      };
    case 'gust': {
      const gustHero = state.gust ? state.heroes[state.gust.heroIndex] : hero;
      const gustSkill = gustHero ? bestSkill(gustHero) : null;
      return {
        ...view,
        gust: state.gust,
        gustSkill,
        diceCount: gustHero && gustSkill ? gustHero.skills[gustSkill] : 0,
        sparkTarget: gustHero ? sparkTargetFor(gustHero.readingStyle) : 4,
        resultText: gustResultText(step, state.gust),
      };
    }
    case 'together':
      return {
        ...view,
        together: state.together,
      };
    case 'grow':
      return {
        ...view,
        skills: growableSkills(passTarget(state, step)),
      };
    default: {
      const exhaustive = /** @type {never} */ (step.type);
      throw new Error(`Unhandled step type: ${exhaustive}`);
    }
  }
}

/**
 * Current hero in the lantern rotation.
 *
 * @param {import('./types.js').GameState} state
 * @returns {import('./types.js').Hero}
 */
export function currentHero(state) {
  return state.heroes[state.turnIndex % state.heroes.length];
}

/**
 * Advance the lantern to the next hero.
 *
 * @param {import('./types.js').GameState} state
 * @returns {import('./types.js').GameState}
 */
export function advanceTurn(state) {
  return {
    ...state,
    turnIndex: (state.turnIndex + 1) % state.heroes.length,
  };
}

/**
 * Smudge's gust bonus from the saved choice flag.
 *
 * @param {Record<string, unknown>} flags
 * @returns {number}
 */
export function smudgeGustBonus(flags) {
  const outcome = flags.smudge;
  if (outcome === 'invited' || outcome === 'invite' || outcome === 'light') return SMUDGE_GUST_HELP_FULL;
  if (outcome === 'promised' || outcome === 'promise') return SMUDGE_GUST_HELP_PROMISED;
  return 0;
}

/**
 * @param {import('./types.js').GameState} state
 * @returns {import('./types.js').GameState}
 */
function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {string} stepId
 * @returns {import('./types.js').GameState}
 */
function enterStep(state, chapter, stepId) {
  let nextId = stepId;
  let guard = 0;
  while (nextId && guard < 100) {
    guard += 1;
    const step = getStep(chapter, nextId);
    if (shouldSkipStep(step, state.flags)) {
      nextId = resolveNext(step, state.flags);
      continue;
    }
    state.stepId = step.id;
    state.obstacle = null;
    state.gust = null;
    state.together = null;
    state.mix = null;
    state.runes = null;
    state.grow = null;
    state.choiceId = null;
    state.campfireReturnPhase = null;
    if (!Array.isArray(state.grantedSteps)) state.grantedSteps = [];
    if (!state.grantedSteps.includes(step.id)) {
      applyStepGrants(state, step);
      state.grantedSteps.push(step.id);
    }
    return beginStep(state, chapter, step);
  }
  state.stepId = null;
  state.phase = 'complete';
  state.finished = true;
  return state;
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').ChapterStep} step
 */
function applyStepGrants(state, step) {
  if (typeof step.honeyBuns === 'number') {
    state.honeyBuns += step.honeyBuns;
  }
  if (step.set && typeof step.set === 'object') {
    state.flags = { ...state.flags, ...step.set };
  }
  if (typeof step.doneFlag === 'string') {
    state.flags[step.doneFlag] = true;
  }
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').ChapterStep} step
 * @returns {import('./types.js').GameState}
 */
function beginStep(state, chapter, step) {
  switch (step.type) {
    case 'say':
      state.phase = 'show';
      return state;
    case 'hub': {
      const open = unfinishedLocations(step, state.flags);
      if (open.length === 0) {
        const next = resolveNext(step, state.flags);
        if (!next) {
          state.phase = 'complete';
          state.finished = true;
          state.stepId = null;
          return state;
        }
        return enterStep(state, chapter, next);
      }
      state.phase = 'pick-location';
      return state;
    }
    case 'obstacle':
      state.phase = 'pass-lantern';
      state.obstacle = emptyObstacle();
      return state;
    case 'mix':
      state.phase = 'pick-mix';
      return state;
    case 'choice':
      state.phase = step.whose === 'hero' ? 'pass-lantern' : 'pick-choice';
      return state;
    case 'runes': {
      const picked = puzzleForStep(step, state.heroes);
      state.phase = 'runes';
      state.runes = {
        difficulty: picked.difficulty,
        puzzle: picked.puzzle,
        submitted: null,
        solved: false,
      };
      return state;
    }
    case 'gust':
      state.phase = 'pass-lantern';
      state.gust = {
        heroIndex: 0,
        rolls: [],
        smudgeBonus: 0,
        total: 0,
        success: false,
        flameLoss: 0,
        settled: false,
      };
      return state;
    case 'together':
      state.phase = 'together';
      state.together = createTogetherState();
      return state;
    case 'grow':
      state.grow = { heroIndex: 0 };
      state.phase = 'pass-lantern';
      if (growableSkills(state.heroes[0]).length === 0) {
        return beginGrowPick(state, chapter);
      }
      return state;
    default: {
      const exhaustive = /** @type {never} */ (step.type);
      throw new Error(`Unhandled step type: ${exhaustive}`);
    }
  }
}

/**
 * @returns {import('./types.js').ObstaclePending}
 */
function emptyObstacle() {
  return {
    skill: null,
    actOut: false,
    helperId: null,
    goBig: false,
    special: false,
    dice: [],
    sparks: 0,
    success: false,
    rerollUsed: false,
    settled: false,
    flameDelta: 0,
  };
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @returns {import('./types.js').GameState}
 */
function continueGame(state, chapter) {
  if (state.phase === 'campfire') {
    return leaveCampfire(state, chapter);
  }
  const step = getStep(chapter, state.stepId);
  switch (step.type) {
    case 'say':
      if (state.phase !== 'show') throw new Error(`Cannot continue say during ${state.phase}`);
      return leaveStep(state, chapter, step);
    case 'obstacle':
      if (state.phase === 'rolled') return settleObstacle(state, chapter, step);
      if (state.phase === 'outcome') return finishHeroTurn(state, chapter, step);
      throw new Error(`Cannot continue obstacle during ${state.phase}`);
    case 'mix':
      if (state.phase === 'mix-result' && state.mix && state.mix.correct) {
        return leaveStep(state, chapter, step);
      }
      if (state.phase === 'mix-result') {
        state.phase = 'pick-mix';
        state.mix = null;
        return state;
      }
      throw new Error(`Cannot continue mix during ${state.phase}`);
    case 'choice':
      if (state.phase === 'outcome') {
        if (step.whose === 'hero') return finishHeroTurn(state, chapter, step);
        return leaveStep(state, chapter, step);
      }
      throw new Error(`Cannot continue choice during ${state.phase}`);
    case 'runes':
      if (state.phase === 'runes-result' && state.runes && state.runes.solved) {
        return leaveStep(state, chapter, step);
      }
      throw new Error(`Cannot continue runes during ${state.phase}`);
    case 'gust':
      if (state.phase === 'gust-result') return leaveStep(state, chapter, step);
      throw new Error(`Cannot continue gust during ${state.phase}`);
    case 'together':
      if (state.together && state.together.complete) return leaveStep(state, chapter, step);
      throw new Error('Together is not complete yet');
    case 'hub':
    case 'grow':
      throw new Error(`Cannot continue ${step.type} during ${state.phase}`);
    default: {
      const exhaustive = /** @type {never} */ (step.type);
      throw new Error(`Unhandled step type: ${exhaustive}`);
    }
  }
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @returns {import('./types.js').GameState}
 */
function acknowledgePass(state, chapter) {
  if (state.phase !== 'pass-lantern') {
    throw new Error('The lantern is not waiting to be passed');
  }
  const step = getStep(chapter, state.stepId);
  if (step.type === 'obstacle') {
    state.phase = 'pick-action';
    return state;
  }
  if (step.type === 'choice') {
    state.phase = 'pick-choice';
    return state;
  }
  if (step.type === 'gust') {
    state.phase = 'pick-action';
    return state;
  }
  if (step.type === 'grow') {
    return beginGrowPick(state, chapter);
  }
  throw new Error(`Pass-lantern is not used on ${step.type} steps`);
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').GameAction} action
 * @param {import('./types.js').Rng} rng
 * @returns {import('./types.js').GameState}
 */
function chooseAction(state, chapter, action, _rng) {
  const step = getStep(chapter, state.stepId);
  if (step.type !== 'obstacle' || state.phase !== 'pick-action') {
    throw new Error('No obstacle action is waiting');
  }
  const hero = currentHero(state);
  const pending = state.obstacle || emptyObstacle();

  if (action.special) {
    if (hero.specialUsed) {
      throw new Error(`${hero.name} already used a special power this chapter`);
    }
    hero.specialUsed = true;
    pending.special = true;
    pending.success = true;
    pending.sparks = 1;
    pending.dice = [];
    pending.settled = false;
    pending.flameDelta = 0;
    if (action.skill && step.options && step.options[action.skill]) {
      pending.skill = action.skill;
    }
    state.obstacle = pending;
    state.phase = 'rolled';
    return state;
  }

  const skill = action.skill;
  if (!skill || !step.options || !step.options[skill]) {
    throw new Error('Choose a skill for this obstacle');
  }
  const visible = visibleObstacleSkills(hero, Object.keys(step.options));
  if (!visible.includes(skill)) {
    throw new Error(`${hero.name} cannot pick ${skill} with the ${hero.readingStyle} reading style`);
  }
  if (action.goBig && !canGoBig(hero)) {
    throw new Error('Picture readers cannot Go big');
  }

  let helper = null;
  if (action.helperId) {
    if (action.helperId === hero.id) {
      throw new Error('A hero cannot help themselves');
    }
    helper = heroById(state.heroes, action.helperId);
  }

  pending.skill = skill;
  pending.actOut = Boolean(action.actOut);
  pending.helperId = helper ? helper.id : null;
  pending.goBig = Boolean(action.goBig);
  pending.special = false;
  pending.dice = [];
  pending.sparks = 0;
  pending.success = false;
  pending.settled = false;
  pending.flameDelta = 0;
  state.obstacle = pending;
  state.phase = 'action-chosen';
  return state;
}

/**
 * Roll the previously chosen obstacle action. Resume at action-chosen rolls once.
 *
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').Rng} rng
 * @returns {import('./types.js').GameState}
 */
function rollChosenAction(state, chapter, rng, action) {
  const step = getStep(chapter, state.stepId);
  if (step.type !== 'obstacle' || state.phase !== 'action-chosen' || !state.obstacle) {
    throw new Error('No chosen obstacle action is waiting to be rolled');
  }
  const pending = state.obstacle;
  if (!pending.skill) {
    throw new Error('The chosen skill is missing');
  }
  const hero = currentHero(state);
  const helper = pending.helperId ? heroById(state.heroes, pending.helperId) : null;
  const rolled = rollObstacle({
    rng,
    hero,
    skill: pending.skill,
    actOut: pending.actOut,
    helper,
    goBig: pending.goBig,
    dice: action && action.dice,
  });
  pending.dice = rolled.dice;
  pending.sparks = rolled.sparks;
  pending.success = rolled.success;
  pending.settled = false;
  state.obstacle = pending;
  state.phase = 'rolled';
  return state;
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').Rng} rng
 * @returns {import('./types.js').GameState}
 */
function rerollObstacle(state, chapter, rng, action) {
  const step = getStep(chapter, state.stepId);
  if (step.type !== 'obstacle' || state.phase !== 'rolled' || !state.obstacle) {
    throw new Error('There is no roll to redo');
  }
  const hero = currentHero(state);
  const pending = state.obstacle;
  if (!canFreeReroll(hero)) {
    throw new Error('Only picture readers get a free re-roll');
  }
  if (pending.success) {
    throw new Error('A successful roll cannot be re-rolled');
  }
  if (pending.rerollUsed) {
    throw new Error('The free re-roll has already been used');
  }
  if (pending.special) {
    throw new Error('A special power does not roll dice');
  }
  if (!pending.skill) {
    throw new Error('The original skill is missing');
  }

  const helper = pending.helperId ? heroById(state.heroes, pending.helperId) : null;
  const rolled = rollObstacle({
    rng,
    hero,
    skill: pending.skill,
    actOut: pending.actOut,
    helper,
    goBig: pending.goBig,
    dice: action && action.dice,
  });
  pending.dice = rolled.dice;
  pending.sparks = rolled.sparks;
  pending.success = rolled.success;
  pending.rerollUsed = true;
  pending.settled = false;
  state.obstacle = pending;
  return state;
}

/**
 * Apply flame costs/rewards once, then show the outcome or campfire.
 *
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').ChapterStep} step
 * @returns {import('./types.js').GameState}
 */
function settleObstacle(state, chapter, step) {
  const pending = state.obstacle;
  if (!pending) throw new Error('Obstacle state is missing');
  if (!pending.settled) {
    let delta = 0;
    if (pending.success && pending.goBig) delta += GO_BIG_FLAME_REWARD;
    if (!pending.success) delta -= MISS_FLAME_COST;
    pending.flameDelta = delta;
    pending.settled = true;
    state.obstacle = pending;
    state.flames = applyFlameDelta(state.flames, delta);
    if (needsCampfire(state.flames)) {
      state.campfireReturnPhase = 'outcome';
      state.phase = 'campfire';
      return state;
    }
  }
  state.phase = 'outcome';
  return state;
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @returns {import('./types.js').GameState}
 */
function leaveCampfire(state, chapter) {
  state.flames = restoreFromCampfire();
  const returnPhase = state.campfireReturnPhase;
  state.campfireReturnPhase = null;
  if (returnPhase === 'outcome') {
    state.phase = 'outcome';
    return state;
  }
  if (returnPhase === 'after-choice') {
    const step = getStep(chapter, state.stepId);
    if (step.whose === 'hero') return finishHeroTurn(state, chapter, step);
    return leaveStep(state, chapter, step);
  }
  state.phase = returnPhase || 'outcome';
  return state;
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').GameAction} action
 * @returns {import('./types.js').GameState}
 */
function chooseMix(state, chapter, action) {
  const step = getStep(chapter, state.stepId);
  if (step.type !== 'mix' || (state.phase !== 'pick-mix' && state.phase !== 'mix-result')) {
    throw new Error('No mix is waiting');
  }
  const colors = action.colors || (action.a && action.b ? [action.a, action.b] : null);
  if (!colors || colors.length !== 2) {
    throw new Error('Choose two lanterns to mix');
  }
  const [a, b] = colors;
  if (a === b) {
    throw new Error('Choose a different second lantern.');
  }
  const result = resolveMix(a, b, step.target);
  state.mix = { a, b, made: result.made, correct: result.correct, explanation: result.explanation };
  state.phase = 'mix-result';
  return state;
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').GameAction} action
 * @returns {import('./types.js').GameState}
 */
function chooseStory(state, chapter, action) {
  const step = getStep(chapter, state.stepId);
  if (step.type !== 'choice' || state.phase !== 'pick-choice') {
    throw new Error('No story choice is waiting');
  }
  const choice = (step.choices || []).find((entry) => entry.id === action.choiceId);
  if (!choice) {
    throw new Error(`Unknown choice: ${action.choiceId}`);
  }
  state.choiceId = choice.id;
  if (step.flag) {
    state.flags[step.flag] = choice.id;
  }
  if (choice.set) {
    state.flags = { ...state.flags, ...choice.set };
  }
  if (typeof choice.honeyBuns === 'number') {
    state.honeyBuns += choice.honeyBuns;
  }
  const cost = typeof choice.costFlames === 'number' ? choice.costFlames : 0;
  if (cost > 0) {
    state.flames = applyFlameDelta(state.flames, -cost);
  }
  if (choice.id === 'light' && cost === 0 && step.flag === 'smudge') {
    state.flames = applyFlameDelta(state.flames, -SMUDGE_LIGHT_COST);
    state.flags.smudge = 'light';
  }
  if (needsCampfire(state.flames)) {
    state.campfireReturnPhase = 'after-choice';
    state.phase = 'campfire';
    return state;
  }
  if (choice.next) {
    return enterStep(state, chapter, choice.next);
  }
  state.phase = 'outcome';
  return state;
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').GameAction} action
 * @returns {import('./types.js').GameState}
 */
function chooseLocation(state, chapter, action) {
  const step = getStep(chapter, state.stepId);
  if (step.type !== 'hub' || state.phase !== 'pick-location') {
    throw new Error('No hub location is waiting');
  }
  const open = unfinishedLocations(step, state.flags);
  const location = open.find((entry) => entry.id === action.locationId);
  if (!location) {
    throw new Error(`Location "${action.locationId}" is not available`);
  }
  return enterStep(state, chapter, location.start);
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').GameAction} action
 * @returns {import('./types.js').GameState}
 */
function submitRunes(state, chapter, action) {
  const step = getStep(chapter, state.stepId);
  if (step.type !== 'runes' || state.phase !== 'runes' || !state.runes) {
    throw new Error('No rune puzzle is waiting');
  }
  const answer = action.answer || '';
  state.runes.submitted = answer;
  state.runes.solved = checkRuneAnswer(state.runes.puzzle, answer);
  if (state.runes.solved) {
    state.phase = 'runes-result';
  }
  return state;
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').Rng} rng
 * @returns {import('./types.js').GameState}
 */
function gustRoll(state, chapter, rng, action) {
  const step = getStep(chapter, state.stepId);
  if (step.type !== 'gust' || !state.gust) {
    throw new Error('No gust is waiting');
  }
  if (state.phase !== 'pick-action') {
    throw new Error('Pass the lantern before rolling the gust');
  }
  const hero = state.heroes[state.gust.heroIndex];
  const skill = bestSkill(hero);
  const rolled = rollGust({ rng, hero, skill, dice: action && action.dice });
  state.gust.rolls.push({
    heroId: hero.id,
    skill,
    dice: rolled.dice,
    sparks: rolled.sparks,
  });
  state.gust.heroIndex += 1;
  if (state.gust.heroIndex < state.heroes.length) {
    state.phase = 'pass-lantern';
    return state;
  }
  return settleGust(state);
}

/**
 * @param {import('./types.js').GameState} state
 * @returns {import('./types.js').GameState}
 */
function settleGust(state) {
  const gust = state.gust;
  if (!gust) throw new Error('Gust state is missing');
  if (!gust.settled) {
    const sparkSum = gust.rolls.reduce((sum, roll) => sum + roll.sparks, 0);
    gust.smudgeBonus = smudgeGustBonus(state.flags);
    gust.total = sparkSum + gust.smudgeBonus;
    gust.success = gust.total >= GUST_TARGET_SPARKS;
    gust.flameLoss = gustFlameLoss(state.flames, !gust.success);
    gust.settled = true;
    state.flames = applyGustPenalty(state.flames, !gust.success);
    state.gust = gust;
  }
  state.phase = 'gust-result';
  return state;
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').GameAction} action
 * @returns {import('./types.js').GameState}
 */
function togetherEvent(state, chapter, action) {
  const step = getStep(chapter, state.stepId);
  if (step.type !== 'together' || state.phase !== 'together' || !state.together) {
    throw new Error('No together moment is waiting');
  }
  if (typeof action.at !== 'number') {
    throw new Error('Together events need a timestamp');
  }
  state.together = applyTogetherEvent(state.together, {
    lanternId: action.lanternId,
    down: action.down,
    at: action.at,
  });
  return state;
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').GameAction} action
 * @returns {import('./types.js').GameState}
 */
function growHero(state, chapter, action) {
  const step = getStep(chapter, state.stepId);
  if (step.type !== 'grow' || state.phase !== 'grow-pick' || !state.grow) {
    throw new Error('No growth choice is waiting');
  }
  const skill = action.skill;
  if (!skill) throw new Error('Choose a skill to grow');
  const index = state.grow.heroIndex;
  state.heroes[index] = growSkill(state.heroes[index], skill);
  state.grow.heroIndex += 1;
  if (state.grow.heroIndex < state.heroes.length) {
    state.phase = 'pass-lantern';
    return state;
  }
  return leaveStep(state, chapter, step);
}

/**
 * Enter grow-pick, skipping heroes who already have every skill at 4.
 *
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @returns {import('./types.js').GameState}
 */
function beginGrowPick(state, chapter) {
  const step = getStep(chapter, state.stepId);
  while (state.grow && state.grow.heroIndex < state.heroes.length) {
    if (growableSkills(state.heroes[state.grow.heroIndex]).length > 0) {
      state.phase = 'grow-pick';
      return state;
    }
    state.grow.heroIndex += 1;
  }
  return leaveStep(state, chapter, step);
}

/**
 * @param {import('./types.js').GameState} state
 * @returns {import('./types.js').GameState}
 */
function eatHoneyBun(state) {
  if (state.honeyBuns <= 0) {
    throw new Error('There are no honey buns left');
  }
  if (needsCampfire(state.flames) || state.phase === 'campfire') {
    throw new Error('Honey buns cannot skip the campfire');
  }
  if (state.flames >= FLAME_MAX) {
    throw new Error('The lanterns are already full');
  }
  state.honeyBuns -= 1;
  state.flames = restoreHoneyBun(state.flames);
  return state;
}

/**
 * Test/content helper: add honey buns (bakery gives 2).
 *
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').GameAction} action
 * @returns {import('./types.js').GameState}
 */
function grantHoneyBuns(state, action) {
  const count = typeof action.count === 'number' ? action.count : BAKERY_HONEY_BUNS;
  state.honeyBuns += count;
  return state;
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').ChapterStep} step
 * @returns {import('./types.js').GameState}
 */
function finishHeroTurn(state, chapter, step) {
  const advanced = advanceTurn(state);
  return leaveStep(advanced, chapter, step);
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').Chapter} chapter
 * @param {import('./types.js').ChapterStep} step
 * @returns {import('./types.js').GameState}
 */
function leaveStep(state, chapter, step) {
  const next = resolveNext(step, state.flags);
  if (!next) {
    state.phase = 'complete';
    state.finished = true;
    state.stepId = null;
    state.obstacle = null;
    state.gust = null;
    state.together = null;
    state.mix = null;
    state.runes = null;
    state.grow = null;
    return state;
  }
  return enterStep(state, chapter, next);
}

/**
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').ChapterStep} step
 * @returns {import('./types.js').Hero}
 */
function passTarget(state, step) {
  if (step.type === 'gust' && state.gust) {
    const index = Math.min(state.gust.heroIndex, state.heroes.length - 1);
    return state.heroes[index];
  }
  if (step.type === 'grow' && state.grow) {
    const index = Math.min(state.grow.heroIndex, state.heroes.length - 1);
    return state.heroes[index];
  }
  return currentHero(state);
}

/**
 * Hero whose turn it is for the current step, including gust and growth.
 *
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').ChapterStep} step
 * @returns {import('./types.js').Hero}
 */
function actingHero(state, step) {
  return passTarget(state, step);
}

/**
 * Gust result line from chapter templates, filled with the settled totals.
 *
 * @param {import('./types.js').ChapterStep} step
 * @param {import('./types.js').GustPending | null} gust
 * @returns {string}
 */
function gustResultText(step, gust) {
  if (!gust || !gust.settled) return '';
  const template = gust.success
    ? (typeof step.win === 'string' ? step.win : 'Together you gather {total} sparks! The Great Gust whooshes past, and the lanterns stay lit.')
    : (typeof step.miss === 'string' ? step.miss : 'The gust is strong. You gathered {total} sparks, short of 6. The lanterns dip, but the last flame stays. You lose {loss} flame{plural}.');
  return template
    .replaceAll('{total}', String(gust.total))
    .replaceAll('{loss}', String(gust.flameLoss))
    .replaceAll('{plural}', gust.flameLoss === 1 ? '' : 's');
}

/**
 * @param {object} view
 * @param {import('./types.js').GameState} state
 * @param {import('./types.js').ChapterStep} step
 * @param {import('./types.js').Hero} hero
 * @returns {object}
 */
function obstacleView(view, state, step, hero) {
  const optionKeys = Object.keys(step.options || {});
  const visible = visibleObstacleSkills(hero, optionKeys);
  const options = visible.map((skill) => {
    const option = step.options[skill];
    return {
      skill,
      label: obstacleOptionLabel(hero, option),
      short: option.short,
      long: option.long,
      icon: option.icon || null,
    };
  });
  const pending = state.obstacle;
  let outcomeText = '';
  if (pending && pending.skill && step.options[pending.skill]) {
    const option = step.options[pending.skill];
    outcomeText = resolveText(pending.success ? option.win : option.miss, state.flags);
  } else if (pending && pending.special) {
    outcomeText = pending.success ? 'The special power works!' : '';
  }
  const helper = pending && pending.helperId ? heroById(state.heroes, pending.helperId) : null;
  const diceCount = pending && pending.skill
    ? obstacleDiceCount({
      hero,
      skill: pending.skill,
      actOut: pending.actOut,
      helper,
    })
    : 0;
  return {
    ...view,
    options,
    canGoBig: canGoBig(hero),
    canSpecial: !hero.specialUsed,
    canReroll: Boolean(
      pending &&
        state.phase === 'rolled' &&
        !pending.success &&
        canFreeReroll(hero) &&
        !pending.rerollUsed &&
        !pending.special,
    ),
    obstacle: pending,
    outcomeText,
    helpBonus: helpBonusDice,
    diceCount,
    sparkTarget: sparkTargetFor(hero.readingStyle),
  };
}

/**
 * @param {import('./types.js').ChapterStep} step
 * @param {import('./types.js').Hero} hero
 * @returns {object[]}
 */
function visibleChoices(step, hero) {
  return (step.choices || []).map((choice) => ({
    id: choice.id,
    label: hero.readingStyle === 'picture'
      ? (choice.short || choice.label || choice.long || choice.id)
      : (choice.long || choice.label || choice.short || choice.id),
    costFlames: choice.costFlames || 0,
  }));
}
