let enabled = false;
let lastSpeech = '';

export function speechAvailable() {
  return typeof window !== 'undefined' && Boolean(window.speechSynthesis);
}

export function isReadToMe() {
  return enabled;
}

/**
 * @param {boolean} next
 */
export function setReadToMe(next) {
  enabled = Boolean(next);
  if (!enabled && speechAvailable()) window.speechSynthesis.cancel();
}

export function toggleReadToMe() {
  setReadToMe(!enabled);
  return enabled;
}

/**
 * Speak after a tap has enabled Read to me. Does nothing if speech is missing.
 *
 * @param {string} text
 */
export function speak(text) {
  lastSpeech = text || '';
  if (!enabled || !speechAvailable() || !text) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95;
  utterance.pitch = 1.05;
  window.speechSynthesis.speak(utterance);
}

export function lastSpoken() {
  return lastSpeech;
}
