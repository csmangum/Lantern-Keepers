import { ensureAudio } from './audio.js';
import { installPolish } from './polish.js';

export {
  ensureAudio,
  isAudioUnlocked,
  isMuted,
  setMuted,
  toggleMuted,
  sfx,
} from './audio.js';

export {
  speechAvailable,
  isReadToMe,
  setReadToMe,
  toggleReadToMe,
  speak,
  lastSpoken,
} from './speech.js';

export { installPolish } from './polish.js';

/**
 * Wire platform listeners that must live for the whole session.
 */
export function installPlatform() {
  installPolish();
  document.addEventListener('pointerdown', () => {
    ensureAudio();
  });
}
