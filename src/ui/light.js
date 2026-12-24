/** Lantern circle radius by flame count, copied from the prototype. */
export const LIGHT_RADIUS_BY_FLAMES = [10, 16, 22, 28, 34, 40, 48, 56, 64];

/**
 * @param {number} flames
 * @param {boolean} relit
 * @returns {string}
 */
export function lightRadius(flames, relit) {
  if (relit) return '120%';
  const index = Math.max(0, Math.min(8, Number(flames) || 0));
  return `${LIGHT_RADIUS_BY_FLAMES[index]}%`;
}

/**
 * Relighting begins on the finale pages after Together.
 *
 * @param {{ finished?: boolean, stepId?: string | null }} view
 * @returns {boolean}
 */
export function isRelit(view) {
  if (!view) return false;
  if (view.finished) return true;
  const id = view.stepId || '';
  return id.startsWith('finale.');
}
