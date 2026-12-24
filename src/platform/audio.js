/** @type {AudioContext | null} */
let audioCtx = null;
let muted = false;
let unlocked = false;

function AudioCtor() {
  return window.AudioContext || window.webkitAudioContext;
}

/**
 * Create or resume the audio context. Call only after a user tap.
 */
export function ensureAudio() {
  const Ctx = AudioCtor();
  if (!Ctx) return;
  try {
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      const resumed = audioCtx.resume();
      if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
    }
    unlocked = true;
  } catch {
    audioCtx = null;
  }
}

export function isAudioUnlocked() {
  return unlocked;
}

export function isMuted() {
  return muted;
}

/**
 * @param {boolean} next
 */
export function setMuted(next) {
  muted = Boolean(next);
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

/**
 * @param {number} freq
 * @param {number} dur
 * @param {OscillatorType} [type]
 * @param {number} [gain]
 * @param {number} [when]
 */
function tone(freq, dur, type, gain, when) {
  if (muted || !audioCtx || audioCtx.state !== 'running') return;
  const t = audioCtx.currentTime + (when || 0);
  const oscillator = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  oscillator.type = type || 'sine';
  oscillator.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain || 0.08, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  oscillator.connect(amp);
  amp.connect(audioCtx.destination);
  oscillator.start(t);
  oscillator.stop(t + dur + 0.02);
}

/**
 * @param {number} dur
 * @param {number} [gain]
 */
function noiseBurst(dur, gain) {
  if (muted || !audioCtx || audioCtx.state !== 'running') return;
  const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * dur, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = audioCtx.createBufferSource();
  const amp = audioCtx.createGain();
  src.buffer = buffer;
  amp.gain.value = gain || 0.05;
  src.connect(amp);
  amp.connect(audioCtx.destination);
  src.start();
}

export const sfx = {
  chime() {
    tone(660, 0.18, 'sine', 0.07);
    tone(880, 0.22, 'sine', 0.05, 0.08);
  },
  dice() {
    noiseBurst(0.12, 0.06);
    tone(180, 0.08, 'square', 0.03);
  },
  spark() {
    tone(980, 0.12, 'triangle', 0.07);
    tone(1320, 0.16, 'sine', 0.05, 0.06);
  },
  miss() {
    tone(220, 0.18, 'sawtooth', 0.05);
    tone(140, 0.22, 'sawtooth', 0.04, 0.1);
  },
  mix() {
    tone(520, 0.2, 'sine', 0.06);
    tone(780, 0.25, 'sine', 0.05, 0.1);
    tone(1040, 0.3, 'triangle', 0.04, 0.18);
  },
  fire() {
    noiseBurst(0.4, 0.04);
    tone(90, 0.3, 'sine', 0.04);
  },
  gust() {
    noiseBurst(0.5, 0.07);
    tone(160, 0.4, 'sine', 0.03);
  },
  fanfare() {
    [523, 659, 784, 1046].forEach((freq, index) => tone(freq, 0.28, 'triangle', 0.07, index * 0.12));
  },
};
