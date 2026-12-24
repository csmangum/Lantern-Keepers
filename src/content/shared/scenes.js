import {
  bakerSvg,
  cottage,
  makerSvg,
  partyCast,
  smudgeCompanion,
  smudgeSvg,
  villagerSvg,
  wrapScene,
} from './characters.js';

/**
 * Shared gradient defs used by every scene SVG.
 *
 * @returns {string}
 */
export function sceneDefsSvg() {
  return `
    <svg id="svgDefs" width="0" height="0" style="position:absolute" aria-hidden="true">
      <defs>
        <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2a3550"/><stop offset="1" stop-color="#6a5a78"/>
        </linearGradient>
        <linearGradient id="skyWarm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f2b36a"/><stop offset="1" stop-color="#f6d7a2"/>
        </linearGradient>
        <radialGradient id="lanternCore" cx="50%" cy="40%" r="60%">
          <stop offset="0" stop-color="#fff6c8"/><stop offset="0.45" stop-color="#f0b429"/><stop offset="1" stop-color="#c45c12"/>
        </radialGradient>
        <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#6d8a4a"/><stop offset="1" stop-color="#3f5a32"/>
        </linearGradient>
      </defs>
    </svg>
  `;
}

/**
 * @typedef {object} SceneContext
 * @property {Array<{ color: string }>} [heroes]
 * @property {Record<string, unknown>} [flags]
 * @property {boolean} [relit]
 * @property {boolean} [bakerHelped]
 */

/**
 * Full prototype scene markup. Art is not simplified.
 *
 * @param {string} name
 * @param {SceneContext} [ctx]
 * @returns {string}
 */
export function sceneSvg(name, ctx = {}) {
  const heroes = ctx.heroes || [];
  const flags = ctx.flags || {};
  const relit = Boolean(ctx.relit);
  const bakerHelped = Boolean(ctx.bakerHelped || flags.bakerHelped);
  const sky = relit ? 'url(#skyWarm)' : 'url(#skyNight)';

  if (name === 'title' || name === 'finale') {
    const lit = name === 'finale' || relit;
    return wrapScene(
      `<rect width="1180" height="520" fill="${lit ? 'url(#skyWarm)' : 'url(#skyNight)'}"/>`
      + `<circle cx="980" cy="78" r="40" fill="${lit ? '#ffe08a' : '#d9e4ff'}"/>`
      + '<circle cx="180" cy="70" r="2" fill="#fff"/><circle cx="260" cy="40" r="2" fill="#fff"/><circle cx="860" cy="50" r="2" fill="#fff"/>'
      + '<path d="M0 300 Q280 240 590 290 T1180 270 V520 H0Z" fill="url(#hill)"/>'
      + cottage(90, 300, 110, 90, '#c9844a', '#8a3b16')
      + cottage(230, 318, 90, 78, '#d9a15a', '#6a3e16')
      + cottage(860, 308, 120, 92, '#b98462', '#6a3040')
      + cottage(1000, 322, 88, 74, '#c9a36a', '#5a4630')
      + '<g transform="translate(590,168)">'
      + '<rect x="-22" y="70" width="44" height="150" fill="#6a4a2a" stroke="#2a2118" stroke-width="3"/>'
      + `<polygon points="-86,70 0,-78 86,70" fill="${lit ? '#f0b429' : '#6a7080'}" stroke="#2a2118" stroke-width="3"/>`
      + `<rect x="-52" y="-8" width="104" height="92" rx="10" fill="${lit ? 'url(#lanternCore)' : '#4a5368'}" stroke="#2a2118" stroke-width="3"/>`
      + '<rect x="-18" y="-28" width="36" height="22" fill="#c9a36a" stroke="#2a2118" stroke-width="2"/>'
      + (lit ? '<circle cx="0" cy="36" r="120" fill="rgba(255,200,80,0.2)"/>' : '')
      + '</g>'
      + (name === 'title' ? partyCast(heroes, 248) : partyCast(heroes, 310) + smudgeCompanion(flags, 500, 318)),
    );
  }

  if (name === 'square') {
    return wrapScene(
      `<rect width="1180" height="520" fill="${sky}"/>`
      + '<rect y="250" width="1180" height="270" fill="#c4b08a"/>'
      + '<g fill="#b89a6a">'
      + '<ellipse cx="80" cy="300" rx="18" ry="8"/><ellipse cx="160" cy="340" rx="16" ry="7"/><ellipse cx="240" cy="390" rx="18" ry="8"/>'
      + '<ellipse cx="980" cy="320" rx="18" ry="8"/><ellipse cx="1060" cy="370" rx="16" ry="7"/>'
      + '</g>'
      + '<ellipse cx="590" cy="300" rx="100" ry="30" fill="#7aa0b8" stroke="#2a2118" stroke-width="3"/>'
      + '<rect x="556" y="188" width="68" height="96" rx="8" fill="#d9c7a0" stroke="#2a2118" stroke-width="3"/>'
      + '<circle cx="590" cy="188" r="16" fill="#9ec4d8" stroke="#2a2118" stroke-width="2"/>'
      + cottage(70, 168, 170, 120, '#e2b07a', '#c45c26')
      + '<rect x="108" y="248" width="94" height="28" rx="6" fill="#f6ead2" stroke="#2a2118" stroke-width="2"/>'
      + '<text x="155" y="268" text-anchor="middle" font-size="18" fill="#2a2118">Bakery</text>'
      + '<g transform="translate(860,70)">'
      + '<rect x="50" y="90" width="86" height="230" fill="#b9a27a" stroke="#2a2118" stroke-width="3"/>'
      + '<polygon points="36,90 93,18 150,90" fill="#6a7080" stroke="#2a2118" stroke-width="3"/>'
      + '<circle cx="93" cy="140" r="22" fill="#f0c43a" stroke="#2a2118" stroke-width="3"/>'
      + '<rect x="78" y="250" width="30" height="70" fill="#6a3e16" stroke="#2a2118" stroke-width="2"/>'
      + '</g>'
      + cottage(470, 150, 160, 110, '#d7c4e8', '#8a4ad6')
      + `<g transform="translate(330,340)">${villagerSvg('#c98412', '#8a3b16')}</g>`
      + `<g transform="translate(820,350)">${villagerSvg('#3d6ad6', '#1d2f6a')}</g>`
      + partyCast(heroes, 292) + smudgeCompanion(flags, 500, 330),
    );
  }

  if (name === 'bakery') {
    return wrapScene(
      '<rect width="1180" height="520" fill="#f0d2a4"/>'
      + '<rect y="300" width="1180" height="220" fill="#c9844a"/>'
      + '<rect x="40" y="40" width="250" height="210" rx="14" fill="#6a3e16" stroke="#2a2118" stroke-width="3"/>'
      + '<rect x="70" y="80" width="190" height="120" rx="8" fill="#f0b429"/>'
      + '<path d="M90 200c20-40 50-40 70 0" fill="#e24b3b"/>'
      + '<rect x="340" y="210" width="500" height="36" fill="#8a5a28" stroke="#2a2118" stroke-width="3"/>'
      + '<ellipse cx="430" cy="198" rx="42" ry="18" fill="#d9a15a" stroke="#6a3e16" stroke-width="2"/>'
      + '<ellipse cx="530" cy="196" rx="28" ry="14" fill="#f0c43a" stroke="#6a3e16" stroke-width="2"/>'
      + '<rect x="900" y="50" width="220" height="160" fill="#f6ead2" stroke="#2a2118" stroke-width="3"/>'
      + '<text x="1010" y="100" text-anchor="middle" font-size="20" fill="#8a3b16">Honey bread</text>'
      + '<text x="1010" y="132" text-anchor="middle" font-size="16" fill="#5a4630">flour · song · morning</text>'
      + `<g transform="translate(860,250)">${bakerSvg(bakerHelped)}</g>`
      + partyCast(heroes, 292),
    );
  }

  if (name === 'tower') {
    return wrapScene(
      `<rect width="1180" height="520" fill="${sky}"/>`
      + '<path d="M0 320 Q300 270 1180 330 V520 H0Z" fill="#6d8a4a"/>'
      + '<rect x="520" y="40" width="150" height="340" fill="#b9a27a" stroke="#2a2118" stroke-width="3"/>'
      + '<polygon points="500,40 595,-20 690,40" fill="#6a7080" stroke="#2a2118" stroke-width="3"/>'
      + '<circle cx="595" cy="120" r="30" fill="#f0c43a" stroke="#2a2118" stroke-width="3"/>'
      + '<rect x="575" y="250" width="40" height="130" fill="#6a3e16" stroke="#2a2118" stroke-width="2"/>'
      + '<path d="M595 150 v90" stroke="#8a5a28" stroke-width="4"/>'
      + '<g transform="translate(250,210)">'
      + '<circle cx="0" cy="0" r="86" fill="#efe0c0" stroke="#8a5a28" stroke-width="12"/>'
      + '<path d="M0 0 L0 -86 M0 0 L74 40 M0 0 L-70 48 M0 0 L40 -70" stroke="#8a5a28" stroke-width="10"/>'
      + '<circle cx="0" cy="0" r="12" fill="#c98412" stroke="#2a2118" stroke-width="2"/>'
      + '</g>'
      + `<g transform="translate(900,300)">${villagerSvg('#6d8a4a', '#3f5a32')}</g>`
      + partyCast(heroes, 300),
    );
  }

  if (name === 'workshop') {
    return wrapScene(
      '<rect width="1180" height="520" fill="#e4d4f0"/>'
      + '<rect y="310" width="1180" height="210" fill="#8a6a4a"/>'
      + '<rect x="60" y="40" width="220" height="250" fill="#f6ead2" stroke="#2a2118" stroke-width="3"/>'
      + '<rect x="84" y="64" width="76" height="90" fill="#e24b3b" stroke="#2a2118" stroke-width="2"/>'
      + '<rect x="176" y="64" width="76" height="90" fill="#3d6ad6" stroke="#2a2118" stroke-width="2"/>'
      + '<rect x="84" y="170" width="76" height="90" fill="#f0c43a" stroke="#2a2118" stroke-width="2"/>'
      + '<rect x="176" y="170" width="76" height="90" fill="#3fa35a" stroke="#2a2118" stroke-width="2"/>'
      + '<rect x="360" y="220" width="340" height="28" fill="#6a4a2a" stroke="#2a2118" stroke-width="3"/>'
      + '<circle cx="430" cy="206" r="16" fill="#e24b3b" stroke="#2a2118" stroke-width="2"/>'
      + '<circle cx="480" cy="206" r="16" fill="#f0c43a" stroke="#2a2118" stroke-width="2"/>'
      + '<circle cx="530" cy="206" r="16" fill="#3d6ad6" stroke="#2a2118" stroke-width="2"/>'
      + '<rect x="760" y="70" width="160" height="180" fill="#5a3a28" stroke="#2a2118" stroke-width="3"/>'
      + '<circle cx="840" cy="150" r="28" fill="#8a4ad6"/>'
      + `<g transform="translate(980,250)">${makerSvg()}</g>`
      + partyCast(heroes, 300),
    );
  }

  if (name === 'alley') {
    return wrapScene(
      '<rect width="1180" height="520" fill="#3a3344"/>'
      + '<rect y="300" width="1180" height="220" fill="#4a4038"/>'
      + '<rect x="40" y="40" width="220" height="320" fill="#5a4a40" stroke="#2a2118" stroke-width="3"/>'
      + '<rect x="80" y="90" width="50" height="60" fill="#2a3344" stroke="#2a2118" stroke-width="2"/>'
      + '<rect x="920" y="20" width="220" height="340" fill="#4a3e38" stroke="#2a2118" stroke-width="3"/>'
      + '<rect x="980" y="80" width="54" height="64" fill="#2a3344" stroke="#2a2118" stroke-width="2"/>'
      + '<ellipse cx="590" cy="360" rx="80" ry="20" fill="#6a3e16"/>'
      + '<rect x="540" y="300" width="100" height="50" rx="8" fill="#5a4030" stroke="#2a2118" stroke-width="3"/>'
      + `<g transform="translate(590,300)">${smudgeSvg()}</g>`
      + partyCast(heroes, 300),
    );
  }

  if (name === 'campfire') {
    return wrapScene(
      '<rect width="1180" height="520" fill="#1d2433"/>'
      + '<circle cx="160" cy="70" r="2" fill="#fff"/><circle cx="300" cy="40" r="2" fill="#fff"/><circle cx="880" cy="60" r="3" fill="#fff"/><circle cx="1000" cy="90" r="2" fill="#fff"/>'
      + '<path d="M0 340 Q400 290 1180 350 V520 H0Z" fill="#2f3a2a"/>'
      + '<ellipse cx="590" cy="360" rx="90" ry="24" fill="#3a2a1a"/>'
      + '<rect x="530" y="348" width="120" height="16" rx="6" fill="#6a3e16" transform="rotate(-12 590 356)"/>'
      + '<rect x="530" y="348" width="120" height="16" rx="6" fill="#8a5a28" transform="rotate(14 590 356)"/>'
      + '<path d="M590 350 C550 280 590 240 590 180 C630 250 640 290 590 350Z" fill="#f08a2a"/>'
      + '<path d="M590 340 C568 290 590 260 590 220 C612 270 618 300 590 340Z" fill="#ffe08a"/>'
      + partyCast(heroes, 300),
    );
  }

  return sceneSvg('square', ctx);
}

/**
 * Gray + color layers and lantern glow, matching the prototype stage.
 *
 * @param {string} markup
 * @param {{ lightR?: string, lightX?: string, lightY?: string, relit?: boolean }} [opts]
 * @returns {string}
 */
export function stageHtml(markup, opts = {}) {
  const lightR = opts.lightR || '38%';
  const lightX = opts.lightX || '50%';
  const lightY = opts.lightY || '58%';
  const relit = opts.relit ? ' relit' : '';
  const vars = `--light-r:${lightR};--light-x:${lightX};--light-y:${lightY}`;
  return `
    <div class="stage${relit}" id="stage" data-testid="scene" style="${vars}">
      <div class="scene-layer gray">${markup}</div>
      <div class="scene-layer color">${markup}</div>
      <div class="lantern-glow"></div>
    </div>
  `;
}
