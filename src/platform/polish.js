/**
 * iPad / TV gesture polish: no pinch zoom, double-tap zoom, or long-press menus.
 */
export function installPolish() {
  document.addEventListener('gesturestart', (event) => event.preventDefault());
  document.addEventListener('dblclick', (event) => event.preventDefault());
  document.addEventListener('contextmenu', (event) => event.preventDefault());
}
