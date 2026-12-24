import { COLOR_HEX } from './heroes.js';

const HAIR = {
  red: '#7a2418',
  yellow: '#d4a017',
  blue: '#1b2c66',
  white: '#c4ae86',
};

/**
 * Keeper body art from the prototype.
 *
 * @param {string} color
 * @returns {string}
 */
export function keeperInner(color) {
  const cloth = COLOR_HEX[color] || COLOR_HEX.white;
  const hair = HAIR[color] || HAIR.white;
  let extra = '';
  if (color === 'red') extra = '<path d="M28 78c10 10 34 10 44 0v10c-12 10-32 10-44 0z" fill="#8a2a1a" stroke="#2a2118" stroke-width="2"/>';
  if (color === 'yellow') extra = `<path d="M30 36c8-18 18-8 22-20 6 12 16 6 22 18" fill="${hair}"/><path d="M78 92h16l-4 18h-14z" fill="#c98412" stroke="#2a2118" stroke-width="2"/>`;
  if (color === 'blue') extra = '<circle cx="42" cy="52" r="8" fill="none" stroke="#2a2118" stroke-width="2"/><circle cx="62" cy="52" r="8" fill="none" stroke="#2a2118" stroke-width="2"/><path d="M50 52h4" stroke="#2a2118" stroke-width="2"/><rect x="18" y="88" width="16" height="22" rx="2" fill="#f6ead2" stroke="#2a2118" stroke-width="2"/>';
  if (color === 'white') extra = `<path d="M70 40c10 8 12 28 4 40" fill="none" stroke="${hair}" stroke-width="6"/><path d="M26 86c8 16 40 16 48 0v18c-10 12-38 12-48 0z" fill="#efe6d2" stroke="#2a2118" stroke-width="2"/>`;
  return '<ellipse cx="52" cy="146" rx="30" ry="7" fill="rgba(0,0,0,0.16)"/>'
    + `<path d="M30 86c0-8 10-14 22-14s22 6 22 14v40c0 10-10 16-22 16s-22-6-22-16z" fill="${cloth}" stroke="#2a2118" stroke-width="3"/>`
    + extra
    + '<circle cx="52" cy="50" r="26" fill="#f3d2b0" stroke="#2a2118" stroke-width="3"/>'
    + `<path d="M28 46c4-22 44-24 50-2c-10-8-40-8-50 2z" fill="${hair}"/>`
    + '<circle cx="43" cy="52" r="3.2" fill="#2a2118"/><circle cx="61" cy="52" r="3.2" fill="#2a2118"/>'
    + '<circle cx="44.2" cy="51" r="1" fill="#fff"/><circle cx="62.2" cy="51" r="1" fill="#fff"/>'
    + '<ellipse cx="38" cy="60" rx="4" ry="2.2" fill="#e7a090"/><ellipse cx="66" cy="60" rx="4" ry="2.2" fill="#e7a090"/>'
    + '<path d="M44 66c6 6 12 6 16 0" fill="none" stroke="#2a2118" stroke-width="2"/>'
    + '<rect x="74" y="90" width="20" height="28" rx="4" fill="url(#lanternCore)" stroke="#2a2118" stroke-width="2"/>'
    + '<rect x="80" y="84" width="8" height="8" fill="#c9a36a" stroke="#2a2118" stroke-width="2"/>';
}

/**
 * @param {string} color
 * @returns {string}
 */
export function keeperSvg(color) {
  return `<svg viewBox="0 0 110 156">${keeperInner(color)}</svg>`;
}

/**
 * @param {boolean} helped
 * @returns {string}
 */
export function bakerSvg(helped) {
  return '<g>'
    + '<ellipse cx="0" cy="86" rx="38" ry="9" fill="rgba(0,0,0,0.14)"/>'
    + '<path d="M-30 18c0-10 12-18 30-18s30 8 30 18v52c0 12-12 18-30 18s-30-6-30-18z" fill="#f0d2b0" stroke="#2a2118" stroke-width="3"/>'
    + '<path d="M-32 34h64v40c0 8-12 14-32 14s-32-6-32-14z" fill="#f7f1e4" stroke="#2a2118" stroke-width="3"/>'
    + '<circle cx="0" cy="-6" r="26" fill="#f3d2b0" stroke="#2a2118" stroke-width="3"/>'
    + '<path d="M-26 -8c2-22 50-22 52 0c-8-10-44-10-52 0z" fill="#efe8dc" stroke="#2a2118" stroke-width="2"/>'
    + '<ellipse cx="0" cy="-28" rx="22" ry="10" fill="#f6ead2" stroke="#2a2118" stroke-width="2"/>'
    + '<circle cx="-8" cy="-4" r="3" fill="#2a2118"/><circle cx="8" cy="-4" r="3" fill="#2a2118"/>'
    + (helped ? '<path d="M-8 10c6 7 12 7 16 0" fill="none" stroke="#2a2118" stroke-width="2"/>' : '<path d="M-8 12h16" stroke="#2a2118" stroke-width="2"/>')
    + '<ellipse cx="28" cy="48" rx="16" ry="10" fill="#d9a15a" stroke="#6a3e16" stroke-width="2"/>'
    + '</g>';
}

/** @returns {string} */
export function smudgeSvg() {
  return '<g>'
    + '<ellipse cx="0" cy="34" rx="30" ry="8" fill="rgba(0,0,0,0.2)"/>'
    + '<ellipse cx="0" cy="10" rx="28" ry="20" fill="#3a332c" stroke="#2a2118" stroke-width="3"/>'
    + '<path d="M-22 -2c-10-16-2-24 8-16" fill="#3a332c" stroke="#2a2118" stroke-width="2"/>'
    + '<path d="M22 -2c10-16 2-24-8-16" fill="#3a332c" stroke="#2a2118" stroke-width="2"/>'
    + '<circle cx="-8" cy="6" r="4" fill="#f0b429"/><circle cx="8" cy="6" r="4" fill="#f0b429"/>'
    + '<circle cx="-7" cy="5" r="1.4" fill="#2a2118"/><circle cx="9" cy="5" r="1.4" fill="#2a2118"/>'
    + '<ellipse cx="0" cy="16" rx="5" ry="3" fill="#2a2118"/>'
    + '<path d="M-8 22c5 5 11 5 16 0" fill="none" stroke="#f0b429" stroke-width="2"/>'
    + '<path d="M24 16c14 4 18 16 8 20" fill="none" stroke="#3a332c" stroke-width="6"/>'
    + '</g>';
}

/**
 * @param {string} hue
 * @param {string} [hat]
 * @returns {string}
 */
export function villagerSvg(hue, hat) {
  return '<g>'
    + '<ellipse cx="0" cy="52" rx="20" ry="6" fill="rgba(0,0,0,0.12)"/>'
    + `<path d="M-16 8c0-6 6-10 16-10s16 4 16 10v30c0 8-6 12-16 12s-16-4-16-12z" fill="${hue}" stroke="#2a2118" stroke-width="2"/>`
    + '<circle cx="0" cy="-8" r="16" fill="#f3d2b0" stroke="#2a2118" stroke-width="2"/>'
    + `<path d="M-16 -10c3-14 29-14 32 0" fill="${hat || '#6a4a2a'}"/>`
    + '<circle cx="-5" cy="-6" r="2" fill="#2a2118"/><circle cx="5" cy="-6" r="2" fill="#2a2118"/>'
    + '<path d="M-4 2c3 3 6 3 8 0" fill="none" stroke="#2a2118" stroke-width="1.6"/>'
    + '</g>';
}

/** @returns {string} */
export function makerSvg() {
  return `<g>${villagerSvg('#8a4ad6', '#4a3068')}`
    + '<circle cx="-6" cy="-6" r="6" fill="none" stroke="#2a2118" stroke-width="1.6"/>'
    + '<circle cx="6" cy="-6" r="6" fill="none" stroke="#2a2118" stroke-width="1.6"/>'
    + '</g>';
}

/**
 * @param {Array<{ color: string }>} heroes
 * @param {number} [y]
 * @returns {string}
 */
export function partyCast(heroes, y) {
  const party = heroes && heroes.length
    ? heroes
    : [{ color: 'red' }, { color: 'yellow' }, { color: 'blue' }, { color: 'white' }];
  return party.map((hero, index) => {
    const x = 210 + index * 78;
    return `<g transform="translate(${x},${y || 300}) scale(0.92)">${keeperInner(hero.color)}</g>`;
  }).join('');
}

/**
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {string} wall
 * @param {string} roof
 * @returns {string}
 */
export function cottage(x, y, w, h, wall, roof) {
  return `<g transform="translate(${x},${y})">`
    + `<rect x="0" y="28" width="${w}" height="${h}" fill="${wall}" stroke="#2a2118" stroke-width="3"/>`
    + `<polygon points="-8,28 ${w / 2},-8 ${w + 8},28" fill="${roof}" stroke="#2a2118" stroke-width="3"/>`
    + `<rect x="${w * 0.18}" y="48" width="22" height="22" fill="#f0d78a" stroke="#2a2118" stroke-width="2"/>`
    + `<rect x="${w * 0.58}" y="48" width="22" height="22" fill="#f0d78a" stroke="#2a2118" stroke-width="2"/>`
    + `<rect x="${w * 0.4}" y="${h - 4}" width="24" height="32" fill="#6a3e16" stroke="#2a2118" stroke-width="2"/>`
    + '</g>';
}

/**
 * @param {string} inner
 * @returns {string}
 */
export function wrapScene(inner) {
  return `<svg viewBox="0 0 1180 520" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
}

/**
 * @param {Record<string, unknown>} flags
 * @param {number} x
 * @param {number} y
 * @returns {string}
 */
export function smudgeCompanion(flags, x, y) {
  if (flags && flags.smudge === 'invited') {
    return `<g transform="translate(${x},${y}) scale(0.9)">${smudgeSvg()}</g>`;
  }
  if (flags && flags.smudge === 'light') {
    return `<g transform="translate(${x},${y}) scale(0.7)">${smudgeSvg()}<circle cx="0" cy="8" r="22" fill="rgba(240,180,41,0.28)"/></g>`;
  }
  return '';
}
