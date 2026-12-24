import { chapter1 } from '../content/chapter-1/index.js';
import { keeperSvg } from '../content/shared/characters.js';
import {
  COLOR_HEX,
  HERO_COLORS,
  HERO_DEFAULTS,
  HERO_POWERS,
  READING_STYLE_LABELS,
  READING_STYLES,
} from '../content/shared/heroes.js';
import { icon } from '../content/shared/icons.js';
import { sceneDefsSvg, sceneSvg, stageHtml } from '../content/shared/scenes.js';
import {
  createGame,
  createRng,
  dispatch,
  getView,
  isLanternLit,
} from '../engine/index.js';
import {
  ensureAudio,
  isMuted,
  isReadToMe,
  lastSpoken,
  sfx,
  speak,
  speechAvailable,
  toggleMuted,
  toggleReadToMe,
} from '../platform/index.js';
import { isRelit, lightRadius } from './light.js';

const TAP_GUARD_MS = 330;
const SKILL_LABELS = { strong: 'Strong', quick: 'Quick', clever: 'Clever', kind: 'Kind' };

/**
 * Mount the Milestone 3 illustrated player.
 *
 * @param {HTMLElement} root
 */
export function mountApp(root) {
  const ui = {
    screen: 'title',
    realDice: false,
    readingStyles: {
      red: 'word',
      yellow: 'picture',
      blue: 'puzzle',
      white: 'word',
    },
    chapter: chapter1,
    state: null,
    rng: createRng(Date.now() >>> 0),
    tapLockUntil: 0,
    draftSkill: null,
    actOut: false,
    helperId: null,
    goBig: false,
    mixPick: null,
    mixHint: '',
    runeEntered: [],
    realFaces: [],
    enteringReal: false,
    togetherTimer: 0,
    lastSceneKey: '',
    heardCampfire: false,
    heardGust: false,
    heardFinale: false,
  };

  function guardTap() {
    ui.tapLockUntil = Date.now() + TAP_GUARD_MS;
  }

  function tapOk() {
    return Date.now() >= ui.tapLockUntil;
  }

  function view() {
    return getView(ui.state, ui.chapter);
  }

  function act(action) {
    const before = ui.state ? view() : null;
    ui.state = dispatch(ui.state, action, ui.chapter, ui.rng);
    playActionSounds(before, view(), action);
    resetDraftsForPhase();
    render();
  }

  function playActionSounds(before, after, action) {
    if (action.type === 'roll' || action.type === 'reroll' || action.type === 'gust-roll') {
      sfx.dice();
      if (after.phase === 'rolled' && after.obstacle) {
        if (after.obstacle.success) sfx.spark();
        else sfx.miss();
      }
      if (action.type === 'gust-roll' && after.gust && after.gust.rolls.length) {
        const last = after.gust.rolls[after.gust.rolls.length - 1];
        if (last.sparks > 0) sfx.spark();
        else sfx.miss();
      }
    }
    if (action.type === 'choose-action' && action.special) sfx.spark();
    if (action.type === 'choose-mix') sfx.mix();
    if (action.type === 'submit-runes') {
      if (after.phase === 'runes-result') sfx.spark();
      else sfx.miss();
    }
    if (action.type === 'eat-honey-bun') sfx.chime();
    if (action.type === 'continue' || action.type === 'pass-lantern' || action.type === 'choose-location') {
      sfx.chime();
    }
    if (after.phase === 'campfire' && (!before || before.phase !== 'campfire')) sfx.fire();
    if (after.stepId === 'gust.intro' && (!before || before.stepId !== 'gust.intro')) sfx.gust();
    if (isRelit(after) && (!before || !isRelit(before))) sfx.fanfare();
  }

  function resetDraftsForPhase() {
    const current = view();
    if (current.phase !== 'pick-action') {
      ui.draftSkill = null;
      ui.actOut = false;
      ui.helperId = null;
      ui.goBig = false;
    }
    if (current.phase !== 'pick-mix') {
      ui.mixPick = null;
      ui.mixHint = '';
    }
    if (current.phase !== 'runes') ui.runeEntered = [];
    if (current.phase !== 'action-chosen' && current.phase !== 'rolled' && current.type !== 'gust') {
      ui.enteringReal = false;
      ui.realFaces = [];
    }
    if (current.phase === 'rolled' && current.canReroll) {
      ui.enteringReal = false;
    }
  }

  function startGame() {
    const heroes = HERO_COLORS.map((color) => ({
      color,
      readingStyle: ui.readingStyles[color],
    }));
    ui.rng = createRng((Date.now() ^ 0x9e3779b9) >>> 0);
    ui.state = createGame({ chapter: ui.chapter, heroes });
    ui.screen = 'play';
    ui.heardCampfire = false;
    ui.heardGust = false;
    ui.heardFinale = false;
    resetDraftsForPhase();
    sfx.chime();
    render();
  }

  function sceneContext(current) {
    const afterCast = current && current.after && current.after.cast;
    const bakerHelped = Boolean(
      (current && current.flags && current.flags.bakerHelped)
      || (afterCast && afterCast.some((entry) => entry.who === 'baker' && entry.helped)),
    );
    return {
      heroes: (current && current.heroes) || HERO_COLORS.map((color) => ({ color })),
      flags: (current && current.flags) || {},
      relit: isRelit(current),
      bakerHelped,
    };
  }

  function sceneNameFor(current) {
    if (!current || current.finished) return 'finale';
    if (current.phase === 'campfire') return 'campfire';
    if (current.after && current.after.bg) return current.after.bg;
    if (current.scene && current.scene.bg) return current.scene.bg;
    return 'square';
  }

  function render() {
    stopTogetherLoop();
    if (ui.screen === 'title') {
      root.innerHTML = titleHtml();
    } else if (ui.screen === 'setup') {
      root.innerHTML = setupHtml();
    } else if (!ui.state || view().finished) {
      root.innerHTML = completeHtml();
    } else {
      root.innerHTML = playHtml(view());
    }
    bind();
    guardTap();
    speakCurrent();
    if (ui.screen === 'play' && ui.state && !view().finished && view().type === 'together' && view().phase === 'together') {
      startTogetherLoop();
    }
  }

  function speakCurrent() {
    if (ui.screen === 'title') {
      speak('The Lantern Keepers. Chapter 1, The Darkening of Emberwick.');
      return;
    }
    if (ui.screen !== 'play' || !ui.state) return;
    const current = view();
    if (current.finished) {
      speak('Chapter 1 complete. Play again from the title whenever you like.');
      return;
    }
    if (current.phase === 'pass-lantern') {
      speak(current.prompt);
      return;
    }
    const story = root.querySelector('[data-testid="story"]');
    speak(story ? story.textContent : (current.text || current.ask || ''));
  }

  function titleHtml() {
    const markup = sceneSvg('title', { heroes: HERO_COLORS.map((color) => ({ color })), flags: {}, relit: false });
    const readBtn = speechAvailable()
      ? `<button class="toggle${isReadToMe() ? ' on' : ''}" data-testid="read-to-me" id="readToggle" type="button">Read to me: ${isReadToMe() ? 'on' : 'off'}</button>`
      : '';
    return `
      ${sceneDefsSvg()}
      <section id="titleScreen" class="screen">
        <div class="title-stage" id="titleArt">
          <div class="scene-layer gray">${markup}</div>
          <div class="scene-layer color" style="--light-r:30%;--light-x:50%;--light-y:62%">${markup}</div>
          <div class="lantern-glow" style="--light-r:30%;--light-x:50%;--light-y:62%"></div>
        </div>
        <div class="title-card">
          <h1 class="title-font">The Lantern Keepers</h1>
          <p>Chapter 1 · The Darkening of Emberwick</p>
          <div class="tip">TV tip: on the iPad, open Control Center, tap Screen Mirroring, and choose your TV or AirPlay display. Everyone watches the same story.</div>
          <div class="row">
            <button class="btn" data-testid="begin" id="beginBtn">Begin the chapter</button>
            ${readBtn}
            <button class="toggle${ui.realDice ? ' on' : ''}" data-testid="real-dice" id="diceToggle" type="button">Real dice: ${ui.realDice ? 'on' : 'off'}</button>
            <button class="toggle" data-testid="mute" id="muteToggle" type="button">Sound: ${isMuted() ? 'off' : 'on'}</button>
          </div>
        </div>
      </section>
    `;
  }

  function setupHtml() {
    const cards = HERO_COLORS.map((color) => {
      const def = HERO_DEFAULTS[color];
      const buttons = READING_STYLES.map((style) => (
        `<button type="button" class="toggle${ui.readingStyles[color] === style ? ' on' : ''}" data-style="${style}" data-color="${color}" data-testid="style-${color}-${style}">${READING_STYLE_LABELS[style]}</button>`
      )).join('');
      const titleColor = color === 'white' ? '#8a5a28' : COLOR_HEX[color];
      return `<article class="hero-card">
        <h3 class="title-font" style="color:${titleColor}">${color.toUpperCase()} lantern</h3>
        <div class="portrait-wrap">${keeperSvg(color)}</div>
        <p class="who" style="text-align:center">${def.name}</p>
        <div class="skills"><span>Strong ${def.skills.strong}</span><span>Quick ${def.skills.quick}</span><span>Clever ${def.skills.clever}</span><span>Kind ${def.skills.kind}</span></div>
        <div class="style-row">${buttons}</div>
      </article>`;
    }).join('');
    return `
      ${sceneDefsSvg()}
      <section id="setupScreen" class="screen">
        <div class="hero-head">
          <h2 class="title-font">Choose reading styles</h2>
          <p>Hero creation comes later. For now the keepers use their lantern names.</p>
        </div>
        <div class="row setup-all">
          <button class="toggle" data-all-style="picture" data-testid="style-all-picture">All picture readers</button>
          <button class="toggle" data-all-style="word" data-testid="style-all-word">All word readers</button>
          <button class="toggle" data-all-style="puzzle" data-testid="style-all-puzzle">All puzzle masters</button>
        </div>
        <div class="hero-grid">${cards}</div>
        <div class="row hero-actions">
          <button class="btn secondary" data-testid="setup-back" id="setupBack">Back</button>
          <button class="toggle${ui.realDice ? ' on' : ''}" data-testid="setup-real-dice" id="setupDice">Real dice: ${ui.realDice ? 'on' : 'off'}</button>
          <button class="btn" data-testid="start-party" id="startParty">Light the lanterns</button>
        </div>
      </section>
    `;
  }

  function completeHtml() {
    const current = ui.state ? view() : { finished: true, heroes: [], flags: {}, flames: 5 };
    const markup = sceneSvg('finale', sceneContext({ ...current, finished: true, stepId: 'finale.rest' }));
    return `
      ${sceneDefsSvg()}
      <section id="playScreen" class="screen" data-phase="complete">
        ${hudHtml({ ...current, flames: current.flames ?? 5, honeyBuns: current.honeyBuns ?? 0, hero: null, flags: current.flags || {} })}
        <div class="stage-wrap">
          ${stageHtml(markup, { lightR: '120%', relit: true })}
        </div>
        <div class="panel" id="panel">
          <h2 class="title-font">Chapter 1 complete</h2>
          <p class="story" data-testid="story">Chapter 1 complete. Play again from the title whenever you like.</p>
          <div class="row">
            <button class="btn" data-testid="again" id="againBtn">Back to title</button>
          </div>
        </div>
      </section>
    `;
  }

  function playHtml(current) {
    const sceneName = sceneNameFor(current);
    const relit = isRelit(current);
    const markup = sceneSvg(sceneName, sceneContext(current));
    return `
      ${sceneDefsSvg()}
      <section id="playScreen" class="screen" data-step="${escapeHtml(current.stepId || '')}" data-phase="${escapeHtml(current.phase)}">
        ${hudHtml(current)}
        <div class="stage-wrap">
          ${stageHtml(markup, { lightR: lightRadius(current.flames, relit), relit })}
          ${current.phase === 'pass-lantern' ? passHtml(current) : ''}
        </div>
        <div class="panel" id="panel">${panelHtml(current)}</div>
      </section>
    `;
  }

  function hudHtml(current) {
    const eatDisabled = current.honeyBuns <= 0 || current.flames >= 8 || current.flames <= 0 || current.phase === 'campfire';
    const flags = current.flags || {};
    const readBtn = speechAvailable()
      ? `<button class="toggle${isReadToMe() ? ' on' : ''}" data-testid="hud-read" id="hudRead" type="button">Read</button>`
      : '';
    const heroName = current.hero ? current.hero.name : '';
    return `
      <div class="hud">
        <div class="chip" data-testid="flames">Flames ${current.flames}/8</div>
        <div class="chip" data-testid="buns">Honey buns ${current.honeyBuns}</div>
        <button class="toggle" data-testid="eat-bun" id="eatBun" ${eatDisabled ? 'disabled' : ''}>Eat a bun</button>
        <div class="chip" data-testid="shards" title="Glass shards">
          <span class="shard${flags.shardOrange ? ' on' : ''}" style="background:${COLOR_HEX.orange}"></span>
          <span class="shard${flags.shardGreen ? ' on' : ''}" style="background:${COLOR_HEX.green}"></span>
          <span class="shard${flags.shardPurple ? ' on' : ''}" style="background:${COLOR_HEX.purple}"></span>
        </div>
        <div class="spacer"></div>
        <div class="chip" data-testid="active-hero">${escapeHtml(heroName)}</div>
        ${readBtn}
        <button class="toggle" data-testid="hud-mute" id="hudMute" type="button">${isMuted() ? 'Muted' : 'Sound'}</button>
        <button class="toggle${ui.realDice ? ' on' : ''}" data-testid="hud-real-dice" id="hudDice" type="button">Real dice</button>
      </div>
    `;
  }

  function passHtml(current) {
    const hero = current.passHero;
    const last = current.gust && current.gust.rolls.length ? current.gust.rolls[current.gust.rolls.length - 1] : null;
    const lastHero = last ? current.heroes.find((entry) => entry.id === last.heroId) : null;
    const lastLine = last
      ? `<p class="story">${escapeHtml(lastHero ? lastHero.name : last.heroId)} made ${last.sparks} spark${last.sparks === 1 ? '' : 's'}.</p>`
      : '';
    return `
      <div class="pass-card" data-testid="pass-card">
        <div class="pass-inner">
          <div class="portrait-wrap" style="height:140px;margin:0 auto;width:140px">${keeperSvg(hero.color)}</div>
          ${lastLine}
          <h2 class="title-font">${escapeHtml(current.prompt)}</h2>
          <p class="story">${escapeHtml(hero.name)} holds the ${escapeHtml(hero.color)} lantern. It is their turn.</p>
          <button class="btn" data-testid="pass" id="passBtn">I have the lantern</button>
        </div>
      </div>
    `;
  }

  function panelHtml(current) {
    if (current.phase === 'campfire') {
      return `
        <p class="who">Campfire</p>
        <p class="story" data-testid="story">${escapeHtml(current.text)}</p>
        <div class="row"><button class="btn" data-testid="campfire" id="campNext">Warm up</button></div>
      `;
    }
    if (ui.enteringReal) return realDiceHtml(current);

    switch (current.type) {
      case 'say':
        return sayHtml(current);
      case 'hub':
        return hubHtml(current);
      case 'obstacle':
        return obstacleHtml(current);
      case 'mix':
        return mixHtml(current);
      case 'choice':
        return choiceHtml(current);
      case 'runes':
        return runesHtml(current);
      case 'gust':
        return gustHtml(current);
      case 'together':
        return togetherHtml(current);
      case 'grow':
        return growHtml(current);
      default:
        return `<p class="story">Unknown step.</p>`;
    }
  }

  function sayHtml(current) {
    return `
      <p class="story" data-testid="story">${escapeHtml(current.text)}</p>
      <div class="row"><button class="btn" data-testid="next" id="nextBtn">Next</button></div>
    `;
  }

  function hubHtml(current) {
    const buttons = (current.locations || []).map((location) => (
      `<button class="choice" data-location="${location.id}" data-testid="location-${location.id}">${escapeHtml(location.label)}</button>`
    )).join('');
    return `
      <p class="story" data-testid="story">${escapeHtml(current.text)}</p>
      <div class="choices one">${buttons}</div>
    `;
  }

  function obstacleHtml(current) {
    const hero = current.hero;
    if (current.phase === 'pick-action' && !ui.draftSkill) {
      const buttons = current.options.map((option) => (
        `<button class="choice" data-skill="${option.skill}" data-testid="skill-${option.skill}">${icon(option.icon || option.skill)}<span>${escapeHtml(option.label)}</span></button>`
      )).join('');
      return `
        <p class="who">${escapeHtml(hero.name)}</p>
        <p class="story" data-testid="story">${escapeHtml(current.ask)}</p>
        <div class="choices">${buttons}</div>
      `;
    }
    if (current.phase === 'pick-action' && ui.draftSkill) {
      const option = current.options.find((entry) => entry.skill === ui.draftSkill);
      const helpers = current.heroes.filter((entry) => entry.id !== hero.id).map((entry) => {
        const bonus = entry.color === 'white' ? 2 : 1;
        return `<button class="toggle${ui.helperId === entry.id ? ' on' : ''}" data-help="${entry.id}" data-testid="help-${entry.id}">Help: ${escapeHtml(entry.name)} (+${bonus})</button>`;
      }).join('');
      return `
        <p class="who">${escapeHtml(hero.name)} · ${escapeHtml(ui.draftSkill)}</p>
        <p class="story">${escapeHtml(option ? option.label : ui.draftSkill)}</p>
        <div class="addons">
          <button class="toggle${ui.actOut ? ' on' : ''}" data-testid="act-out" id="actOut">Act it out (+1 die)</button>
          ${helpers}
          ${current.canGoBig ? `<button class="toggle${ui.goBig ? ' on' : ''}" data-testid="go-big" id="goBig">Go big (need 2 sparks, +2 flames)</button>` : ''}
          ${current.canSpecial ? `<button class="toggle" data-testid="special" id="specialBtn">Special: ${escapeHtml(HERO_POWERS[hero.color])}</button>` : ''}
        </div>
        <div class="row"><button class="btn" data-testid="roll" id="rollBtn">${ui.realDice ? 'Enter real dice' : 'Roll'}</button></div>
      `;
    }
    if (current.phase === 'action-chosen') {
      return `
        <p class="who">${escapeHtml(hero.name)}</p>
        <p class="story">Ready to roll ${current.diceCount} dice. Sparks are ${current.sparkTarget}+.</p>
        <div class="row"><button class="btn" data-testid="roll" id="rollBtn">${ui.realDice ? 'Enter real dice' : 'Roll'}</button></div>
      `;
    }
    if (current.phase === 'rolled') {
      const pending = current.obstacle;
      const dice = (pending.dice || []).map((face) => (
        `<div class="die${face >= current.sparkTarget ? ' spark' : ''}">${face}</div>`
      )).join('');
      if (pending.special) {
        return `
          <p class="story" data-testid="story">${escapeHtml(current.outcomeText)}</p>
          <div class="row"><button class="btn" data-testid="see-outcome" id="seeOutcome">See what happens</button></div>
        `;
      }
      if (current.canReroll) {
        return `
          <p class="story">A miss! Picture readers get one free try again.</p>
          <div class="dice-tray">${dice}</div>
          <div class="row"><button class="btn" data-testid="reroll" id="rerollBtn">Try again</button></div>
        `;
      }
      return `
        <p class="story">Sparks are ${current.sparkTarget}+. You made ${pending.sparks} spark${pending.sparks === 1 ? '' : 's'}.</p>
        <div class="dice-tray">${dice}</div>
        <div class="row"><button class="btn" data-testid="see-outcome" id="seeOutcome">See what happens</button></div>
      `;
    }
    if (current.phase === 'outcome') {
      return `
        <p class="story" data-testid="story">${escapeHtml(current.outcomeText)}</p>
        <div class="row"><button class="btn" data-testid="next" id="nextBtn">Next</button></div>
      `;
    }
    return `<p class="story">${escapeHtml(current.ask || current.text)}</p>`;
  }

  function mixHtml(current) {
    if (current.phase === 'mix-result' && current.mix) {
      const left = current.heroes.find((hero) => hero.color === current.mix.a);
      const right = current.heroes.find((hero) => hero.color === current.mix.b);
      const text = current.mix.correct
        ? `Yes! ${left.name} and ${right.name} make ${current.mix.made}.`
        : `${left.name} and ${right.name} make ${current.mix.made}, not ${current.target}. Try another pair. It costs nothing.`;
      return `
        <p class="story" data-testid="story">${escapeHtml(text)}</p>
        <div class="row"><button class="btn" data-testid="next" id="nextBtn">Next</button></div>
      `;
    }
    const prompt = ui.mixHint || (ui.mixPick ? 'Now choose a second lantern.' : current.text);
    const swatches = current.heroes.map((hero) => (
      `<button class="swatch" data-mix="${hero.color}" data-testid="mix-${hero.color}" style="background:${COLOR_HEX[hero.color]}">${escapeHtml(hero.name)}</button>`
    )).join('');
    return `
      <p class="story" data-testid="story">${escapeHtml(prompt)}</p>
      <div class="mix-picks">${swatches}</div>
    `;
  }

  function choiceHtml(current) {
    if (current.phase === 'outcome') {
      return `
        <p class="story" data-testid="story">${escapeHtml(current.text)}</p>
        <div class="row"><button class="btn" data-testid="next" id="nextBtn">Next</button></div>
      `;
    }
    const buttons = (current.choices || []).map((choice) => (
      `<button class="choice" data-choice="${choice.id}" data-testid="choice-${choice.id}">${escapeHtml(choice.label)}</button>`
    )).join('');
    return `
      <p class="who">${escapeHtml(current.hero.name)}</p>
      <p class="story" data-testid="story">${escapeHtml(current.text)}</p>
      <div class="choices one">${buttons}</div>
    `;
  }

  function runesHtml(current) {
    const puzzle = current.runes.puzzle;
    if (current.phase === 'runes-result') {
      return `
        <p class="story" data-testid="story">The runes click. The cabinet lock sighs open.</p>
        <div class="row"><button class="btn" data-testid="next" id="nextBtn">Next</button></div>
      `;
    }
    const show = puzzle.glyphs.map((glyph) => `<div class="rune">${icon(glyph)}</div>`).join('');
    const buttons = puzzle.glyphs.map((glyph) => (
      `<button class="rune" data-rune="${glyph}" data-testid="rune-${glyph}" aria-label="${escapeHtml(glyph)}">${icon(glyph)}</button>`
    )).join('');
    const failed = current.runes.submitted && !current.runes.solved;
    const prompt = failed
      ? 'The runes blink and reset. Look again — nobody gets stuck.'
      : (puzzle.prompt || current.text);
    return `
      <p class="story" data-testid="story">${escapeHtml(prompt)}</p>
      <div class="rune-row">${show}</div>
      <p class="story">Your code: ${escapeHtml(ui.runeEntered.join(' · ') || '…')}</p>
      <div class="rune-row">${buttons}</div>
    `;
  }

  function gustHtml(current) {
    if (current.phase === 'gust-result') {
      return `
        <p class="story" data-testid="story">${escapeHtml(current.resultText)}</p>
        <div class="row"><button class="btn" data-testid="next" id="nextBtn">Next</button></div>
      `;
    }
    const hero = current.hero;
    const skill = current.gustSkill;
    const last = current.gust && current.gust.rolls.length ? current.gust.rolls[current.gust.rolls.length - 1] : null;
    const lastHero = last ? current.heroes.find((entry) => entry.id === last.heroId) : null;
    const lastDice = last
      ? last.dice.map((face) => `<div class="die${face >= (lastHero && lastHero.readingStyle === 'puzzle' ? 5 : 4) ? ' spark' : ''}">${face}</div>`).join('')
      : '';
    return `
      ${last ? `<p class="story">${escapeHtml(lastHero ? lastHero.name : last.heroId)} made ${last.sparks} spark${last.sparks === 1 ? '' : 's'}.</p><div class="dice-tray">${lastDice}</div>` : ''}
      <p class="who">${escapeHtml(hero.name)}</p>
      <p class="story" data-testid="story">Hold tight! Roll your best skill: ${escapeHtml(skill)} (${current.diceCount} dice). No add-ons in the gust.</p>
      <div class="row"><button class="btn" data-testid="gust-roll" id="gustRoll">${ui.realDice ? 'Enter real dice' : 'Roll'}</button></div>
    `;
  }

  function togetherHtml(current) {
    const now = Date.now();
    const pads = current.heroes.map((hero) => {
      const lit = current.together ? isLanternLit(current.together.lanterns[hero.color], now) : false;
      return `<button class="pad${lit ? ' lit' : ''}" data-pad="${hero.color}" data-testid="pad-${hero.color}" style="background:${COLOR_HEX[hero.color]}">${escapeHtml(hero.name)}</button>`;
    }).join('');
    const status = current.together && current.together.complete
      ? 'The lanterns hold together!'
      : current.together && current.together.allLitSince
        ? 'Hold together…'
        : 'Waiting for four lights…';
    return `
      <p class="story" data-testid="story">${escapeHtml(current.text)}</p>
      <div class="together-pads">${pads}</div>
      <p class="story" data-testid="together-status">${status}</p>
      ${current.together && current.together.complete ? '<div class="row"><button class="btn" data-testid="next" id="nextBtn">Next</button></div>' : ''}
    `;
  }

  function growHtml(current) {
    const hero = current.hero;
    const buttons = ['strong', 'quick', 'clever', 'kind'].map((skill) => {
      const value = hero.skills[skill];
      const maxed = value >= 4;
      return `<button class="choice" data-grow="${skill}" data-testid="grow-${skill}" ${maxed ? 'disabled' : ''}>${SKILL_LABELS[skill]} ${value}${maxed ? ' (max)' : ` → ${value + 1}`}</button>`;
    }).join('');
    return `
      <p class="who">${escapeHtml(hero.name)}</p>
      <p class="story" data-testid="story">${escapeHtml(current.text)}</p>
      <div class="grow-grid">${buttons}</div>
    `;
  }

  function realDiceHtml(current) {
    const count = neededDice(current);
    const faces = Array.from({ length: count }, (_, index) => ui.realFaces[index] || 0);
    const tray = faces.map((face) => `<div class="die">${face || '?'}</div>`).join('');
    const buttons = [1, 2, 3, 4, 5, 6].map((face) => (
      `<button class="btn secondary face" data-face="${face}" data-testid="face-${face}">${face}</button>`
    )).join('');
    const prompt = current.type === 'gust'
      ? `Enter ${count} real dice.`
      : `Roll ${count} real dice, then tap each result.`;
    return `
      <p class="story">${prompt}</p>
      <div class="dice-tray">${tray}</div>
      <div class="real-dice">${buttons}</div>
    `;
  }

  function neededDice(current) {
    if (current.type === 'gust') return current.diceCount;
    return current.diceCount;
  }

  function bind() {
    root.querySelector('#beginBtn')?.addEventListener('click', guarded(() => {
      ensureAudio();
      sfx.chime();
      ui.screen = 'setup';
      render();
    }));
    root.querySelector('#diceToggle')?.addEventListener('click', () => {
      ui.realDice = !ui.realDice;
      render();
    });
    root.querySelector('#setupDice')?.addEventListener('click', () => {
      ui.realDice = !ui.realDice;
      render();
    });
    root.querySelector('#hudDice')?.addEventListener('click', () => {
      ui.realDice = !ui.realDice;
      render();
    });
    root.querySelector('#muteToggle')?.addEventListener('click', () => {
      ensureAudio();
      toggleMuted();
      render();
    });
    root.querySelector('#hudMute')?.addEventListener('click', () => {
      ensureAudio();
      toggleMuted();
      render();
    });
    root.querySelector('#readToggle')?.addEventListener('click', () => {
      const on = toggleReadToMe();
      render();
      if (on) speak(lastSpoken() || 'Read to me is on.');
    });
    root.querySelector('#hudRead')?.addEventListener('click', () => {
      const on = toggleReadToMe();
      render();
      if (on) speak(lastSpoken());
    });
    root.querySelector('#setupBack')?.addEventListener('click', guarded(() => {
      ui.screen = 'title';
      render();
    }));
    root.querySelector('#startParty')?.addEventListener('click', guarded(() => {
      ensureAudio();
      startGame();
    }));
    root.querySelector('#againBtn')?.addEventListener('click', guarded(() => {
      ui.screen = 'title';
      ui.state = null;
      render();
    }));
    root.querySelectorAll('[data-all-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        for (const color of HERO_COLORS) ui.readingStyles[color] = btn.dataset.allStyle;
        render();
      });
    });
    root.querySelectorAll('[data-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.readingStyles[btn.dataset.color] = btn.dataset.style;
        render();
      });
    });

    if (ui.screen !== 'play' || !ui.state) return;
    const current = view();

    root.querySelector('#eatBun')?.addEventListener('click', guarded(() => act({ type: 'eat-honey-bun' })));
    root.querySelector('#passBtn')?.addEventListener('click', guarded(() => act({ type: 'pass-lantern' })));
    root.querySelector('#nextBtn')?.addEventListener('click', guarded(() => act({ type: 'continue' })));
    root.querySelector('#campNext')?.addEventListener('click', guarded(() => act({ type: 'continue' })));
    root.querySelector('#seeOutcome')?.addEventListener('click', guarded(() => act({ type: 'continue' })));
    root.querySelector('#rerollBtn')?.addEventListener('click', guarded(() => beginRoll(true)));
    root.querySelector('#rollBtn')?.addEventListener('click', guarded(() => beginRoll(false)));
    root.querySelector('#gustRoll')?.addEventListener('click', guarded(() => beginGustRoll()));
    root.querySelector('#actOut')?.addEventListener('click', () => {
      ui.actOut = !ui.actOut;
      render();
    });
    root.querySelector('#goBig')?.addEventListener('click', () => {
      ui.goBig = !ui.goBig;
      render();
    });
    root.querySelector('#specialBtn')?.addEventListener('click', guarded(() => {
      act({ type: 'choose-action', special: true, skill: ui.draftSkill });
    }));

    root.querySelectorAll('[data-location]').forEach((btn) => {
      btn.addEventListener('click', guarded(() => act({ type: 'choose-location', locationId: btn.dataset.location })));
    });
    root.querySelectorAll('[data-skill]').forEach((btn) => {
      btn.addEventListener('click', guarded(() => {
        ui.draftSkill = btn.dataset.skill;
        render();
      }));
    });
    root.querySelectorAll('[data-help]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.helperId = ui.helperId === btn.dataset.help ? null : btn.dataset.help;
        render();
      });
    });
    root.querySelectorAll('[data-choice]').forEach((btn) => {
      btn.addEventListener('click', guarded(() => {
        act({ type: 'choose', choiceId: btn.dataset.choice });
        const after = view();
        if (after.type === 'choice' && after.phase === 'outcome') {
          act({ type: 'continue' });
        }
      }));
    });
    root.querySelectorAll('[data-mix]').forEach((btn) => {
      btn.addEventListener('click', guarded(() => pickMix(btn.dataset.mix)));
    });
    root.querySelectorAll('[data-rune]').forEach((btn) => {
      btn.addEventListener('click', guarded(() => pickRune(btn.dataset.rune, current)));
    });
    root.querySelectorAll('[data-grow]').forEach((btn) => {
      btn.addEventListener('click', guarded(() => act({ type: 'grow', skill: btn.dataset.grow })));
    });
    root.querySelectorAll('[data-face]').forEach((btn) => {
      btn.addEventListener('click', guarded(() => enterFace(Number(btn.dataset.face), current)));
    });
    bindTogether(current);
  }

  function pickMix(color) {
    if (!ui.mixPick) {
      ui.mixPick = color;
      render();
      return;
    }
    if (ui.mixPick === color) {
      ui.mixHint = 'Choose a different second lantern.';
      render();
      return;
    }
    ui.mixHint = '';
    const first = ui.mixPick;
    ui.mixPick = null;
    act({ type: 'choose-mix', a: first, b: color });
  }

  function pickRune(glyph, current) {
    ui.runeEntered = [...ui.runeEntered, glyph];
    const needed = current.runes.puzzle.answer.split('-').length;
    if (ui.runeEntered.length < needed) {
      render();
      return;
    }
    const answer = ui.runeEntered.join('-');
    ui.runeEntered = [];
    act({ type: 'submit-runes', answer });
  }

  function beginRoll(reroll) {
    const current = view();
    if (ui.realDice) {
      if (!reroll && current.phase === 'pick-action') {
        commitAction();
      }
      ui.enteringReal = true;
      ui.realFaces = [];
      ui.pendingReroll = reroll;
      render();
      return;
    }
    if (reroll) {
      act({ type: 'reroll' });
      return;
    }
    if (current.phase === 'pick-action') commitAction();
    act({ type: 'roll' });
  }

  function beginGustRoll() {
    if (ui.realDice) {
      ui.enteringReal = true;
      ui.realFaces = [];
      ui.pendingGust = true;
      render();
      return;
    }
    act({ type: 'gust-roll' });
  }

  function commitAction() {
    act({
      type: 'choose-action',
      skill: ui.draftSkill,
      actOut: ui.actOut,
      helperId: ui.helperId,
      goBig: ui.goBig,
    });
  }

  function enterFace(face, current) {
    const count = neededDice(current);
    if (ui.realFaces.length >= count) return;
    ui.realFaces = [...ui.realFaces, face];
    if (ui.realFaces.length < count) {
      render();
      return;
    }
    const dice = ui.realFaces.slice();
    ui.enteringReal = false;
    ui.realFaces = [];
    if (ui.pendingGust) {
      ui.pendingGust = false;
      act({ type: 'gust-roll', dice });
      return;
    }
    if (ui.pendingReroll) {
      ui.pendingReroll = false;
      act({ type: 'reroll', dice });
      return;
    }
    act({ type: 'roll', dice });
  }

  function bindTogether(current) {
    if (current.type !== 'together' || current.phase !== 'together') return;
    root.querySelectorAll('[data-pad]').forEach((pad) => {
      const lanternId = pad.dataset.pad;
      const down = (event) => {
        event.preventDefault();
        if (!tapOk()) return;
        ui.state = dispatch(ui.state, { type: 'together-event', lanternId, down: true, at: Date.now() }, ui.chapter, ui.rng);
        pad.classList.add('lit');
      };
      const up = (event) => {
        event.preventDefault();
        ui.state = dispatch(ui.state, { type: 'together-event', lanternId, down: false, at: Date.now() }, ui.chapter, ui.rng);
      };
      pad.addEventListener('pointerdown', down);
      pad.addEventListener('pointerup', up);
      pad.addEventListener('pointerleave', up);
      pad.addEventListener('pointercancel', up);
    });
  }

  function startTogetherLoop() {
    const tick = () => {
      if (!ui.state || ui.screen !== 'play') return;
      const current = view();
      if (current.type !== 'together' || current.phase !== 'together') return;
      ui.state = dispatch(ui.state, { type: 'together-tick', at: Date.now() }, ui.chapter, ui.rng);
      const next = view();
      root.querySelectorAll('[data-pad]').forEach((pad) => {
        const lit = isLanternLit(next.together.lanterns[pad.dataset.pad], Date.now());
        pad.classList.toggle('lit', lit);
      });
      const status = root.querySelector('[data-testid="together-status"]');
      if (status) {
        status.textContent = next.together.complete
          ? 'The lanterns hold together!'
          : next.together.allLitSince
            ? 'Hold together…'
            : 'Waiting for four lights…';
      }
      if (next.together.complete && !root.querySelector('[data-testid="next"]')) {
        render();
        return;
      }
      ui.togetherTimer = requestAnimationFrame(tick);
    };
    ui.togetherTimer = requestAnimationFrame(tick);
  }

  function stopTogetherLoop() {
    if (ui.togetherTimer) cancelAnimationFrame(ui.togetherTimer);
    ui.togetherTimer = 0;
  }

  function guarded(fn) {
    return function onClick(event) {
      if (!tapOk()) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      fn(event);
    };
  }

  render();
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}
