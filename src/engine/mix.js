/** @type {Record<string, string>} */
const MIX_RESULTS = {
  'red+yellow': 'orange',
  'blue+yellow': 'green',
  'blue+red': 'purple',
};

/**
 * Canonical key for two lantern colors, order-independent.
 *
 * @param {string} a
 * @param {string} b
 * @returns {string}
 */
export function mixKey(a, b) {
  return [a, b].slice().sort().join('+');
}

/**
 * Mix two lantern colors. A wrong mix still reports what it made.
 *
 * @param {string} a
 * @param {string} b
 * @returns {{ made: string, key: string }}
 */
export function mixLights(a, b) {
  if (a === b) {
    return { made: a, key: mixKey(a, b) };
  }
  const key = mixKey(a, b);
  if (MIX_RESULTS[key]) {
    return { made: MIX_RESULTS[key], key };
  }
  if (a === 'white' || b === 'white') {
    const other = a === 'white' ? b : a;
    return { made: other, key };
  }
  return { made: 'muddy', key };
}

/**
 * Check a mix against a target color. Wrong mixes cost nothing.
 *
 * @param {string} a
 * @param {string} b
 * @param {string} target
 * @returns {{ made: string, correct: boolean, explanation: string }}
 */
export function resolveMix(a, b, target) {
  const { made } = mixLights(a, b);
  const correct = made === target;
  const explanation = correct
    ? `Yes! ${capitalize(a)} and ${capitalize(b)} make ${made}.`
    : `${capitalize(a)} and ${capitalize(b)} make ${made}, not ${target}. Try another pair.`;
  return { made, correct, explanation };
}

/**
 * @param {string} value
 * @returns {string}
 */
function capitalize(value) {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}
