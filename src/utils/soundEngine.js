/**
 * Procedural Web Audio API sound engine for CRT mechanical typewriter, hover, and UI clicks.
 * Synthesizes audio on the fly (zero external audio files) and safely no-ops
 * until a user gesture unlocks the AudioContext.
 */

const STORAGE_KEY = 'crt_sfx_enabled';
const AUTO_TICK_THROTTLE_MS = 40; // Minimum gap between automated typewriter ticks to avoid buzzing
const HOVER_THROTTLE_MS = 45;     // Debounce gap so fast pointer sweeps don't stack hover sounds

let audioCtx = null;
let noiseBuffer = null;
let lastAutoTickMs = 0;
let lastHoverMs = 0;
let unlockRegistered = false;

/**
 * Reads persisted sound preference from localStorage (defaults to enabled).
 */
function readInitialSfxEnabled() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

let sfxEnabled = readInitialSfxEnabled();
const listeners = new Set();

/**
 * Resolves the browser's Web Audio AudioContext constructor if available.
 */
function getAudioContextClass() {
  if (typeof window === 'undefined') return null;
  return window.AudioContext || window.webkitAudioContext || null;
}

/**
 * Lazily creates the singleton AudioContext when Web Audio is supported.
 */
function ensureContext() {
  if (audioCtx) return audioCtx;
  const Ctx = getAudioContextClass();
  if (!Ctx) return null;
  try {
    audioCtx = new Ctx();
  } catch {
    return null;
  }
  return audioCtx;
}

/**
 * Generates and caches a short white-noise buffer reused across mechanical switch clicks.
 */
function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return noiseBuffer;
}

/**
 * Registers global gesture listeners to unlock Web Audio API playback on first click or key press.
 */
export function registerAudioUnlock() {
  if (unlockRegistered || typeof window === 'undefined') return;
  unlockRegistered = true;

  const unlock = () => {
    const ctx = ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  };

  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

/**
 * Returns whether mechanical sound effects are currently enabled.
 */
export function isSoundEnabled() {
  return sfxEnabled;
}

/**
 * Updates sound preference, persists it to localStorage, and notifies subscribers.
 */
export function setSoundEnabled(next) {
  sfxEnabled = Boolean(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, String(sfxEnabled));
  } catch {
    // Ignore storage errors in restricted environments
  }
  listeners.forEach((fn) => fn(sfxEnabled));
}

/**
 * Subscribes a React state setter to sound preference updates (returns unsubscribe cleanup).
 */
export function subscribeSound(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Synthesizes a single mechanical switch pulse from a filtered noise transient
 * layered with a short pitch-dropping triangle oscillator thump.
 */
function triggerClick({
  filterFreq,
  filterQ,
  noiseGain,
  noiseDecay,
  thudStartFreq,
  thudEndFreq,
  thudGain,
  thudDecay,
  delay = 0,
}) {
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running') return;

  const t = ctx.currentTime + delay;

  // 1. Mechanical switch snap (bandpass-filtered white noise)
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, t);
  filter.Q.setValueAtTime(filterQ, t);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.0001, t);
  nGain.gain.linearRampToValueAtTime(noiseGain, t + 0.002);
  nGain.gain.exponentialRampToValueAtTime(0.0001, t + noiseDecay);

  noiseSrc.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noiseSrc.start(t);
  noiseSrc.stop(t + noiseDecay + 0.01);

  // 2. Keycap bottom-out thump (short pitch-dropping triangle wave)
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(thudStartFreq, t);
  osc.frequency.exponentialRampToValueAtTime(thudEndFreq, t + thudDecay);

  const oGain = ctx.createGain();
  oGain.gain.setValueAtTime(thudGain, t);
  oGain.gain.exponentialRampToValueAtTime(0.0001, t + thudDecay);

  osc.connect(oGain);
  oGain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + thudDecay + 0.008);
}

/**
 * Plays a synthesized mechanical keystroke sound with per-key organic variation.
 * Silently skips if muted or before user interaction unlocks AudioContext.
 */
export function playKeystroke({ key = '', automated = false } = {}) {
  if (!sfxEnabled) return;
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running') return;

  // Throttle automated typewriter ticks so rapid character reveals don't buzz
  if (automated) {
    const now = performance.now();
    if (now - lastAutoTickMs < AUTO_TICK_THROTTLE_MS) return;
    lastAutoTickMs = now;
  }

  const jitter = (spread) => 1 + (Math.random() * 2 - 1) * spread;

  if (key === 'Enter') {
    // Heavier carriage-return clack + secondary latch click
    triggerClick({
      filterFreq: 1650 * jitter(0.08),
      filterQ: 2.0,
      noiseGain: 0.13 * jitter(0.1),
      noiseDecay: 0.032,
      thudStartFreq: 120 * jitter(0.06),
      thudEndFreq: 42,
      thudGain: 0.14,
      thudDecay: 0.038,
    });
    triggerClick({
      filterFreq: 2600 * jitter(0.08),
      filterQ: 2.4,
      noiseGain: 0.07,
      noiseDecay: 0.02,
      thudStartFreq: 170,
      thudEndFreq: 65,
      thudGain: 0.07,
      thudDecay: 0.022,
      delay: 0.028,
    });
    return;
  }

  if (key === ' ') {
    // Deeper, softer spacebar thock
    triggerClick({
      filterFreq: 1350 * jitter(0.1),
      filterQ: 1.6,
      noiseGain: 0.085 * jitter(0.12),
      noiseDecay: 0.026,
      thudStartFreq: 105 * jitter(0.08),
      thudEndFreq: 44,
      thudGain: 0.11 * jitter(0.12),
      thudDecay: 0.03,
    });
    return;
  }

  // Standard alphanumeric mechanical key
  triggerClick({
    filterFreq: 2250 * jitter(0.14),
    filterQ: 2.2,
    noiseGain: 0.095 * jitter(0.15),
    noiseDecay: 0.021,
    thudStartFreq: 155 * jitter(0.1),
    thudEndFreq: 55,
    thudGain: 0.085 * jitter(0.15),
    thudDecay: 0.024,
  });
}

/**
 * Plays a crisp CRT menu switch click for navigation and toggle buttons.
 */
export function playNavClick() {
  if (!sfxEnabled) return;
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (ctx.state !== 'running') return;

  triggerClick({
    filterFreq: 2850,
    filterQ: 3.0,
    noiseGain: 0.09,
    noiseDecay: 0.018,
    thudStartFreq: 210,
    thudEndFreq: 75,
    thudGain: 0.08,
    thudDecay: 0.02,
  });
}

/**
 * Plays a lighter tactile tick when hovering over interactive menu options.
 * Debounced to prevent overlapping clicks when sweeping quickly across options.
 */
export function playHoverClick() {
  if (!sfxEnabled) return;
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running') return;

  const now = performance.now();
  if (now - lastHoverMs < HOVER_THROTTLE_MS) return;
  lastHoverMs = now;

  const jitter = 1 + (Math.random() * 2 - 1) * 0.08;

  triggerClick({
    filterFreq: 2550 * jitter,
    filterQ: 2.6,
    noiseGain: 0.055,
    noiseDecay: 0.014,
    thudStartFreq: 185 * jitter,
    thudEndFreq: 80,
    thudGain: 0.045,
    thudDecay: 0.016,
  });
}
