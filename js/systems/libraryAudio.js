/**
 * libraryAudio.js — Synthetic Web Audio Library Sound FX Engine
 * Pure browser-native Web Audio API — zero external asset dependencies.
 * Respects window._ubAudioConfig volume & mute settings.
 */

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getEffectiveVolume(type = 'sfx') {
  const cfg = window._ubAudioConfig;
  if (!cfg) return 0.55;
  if (cfg.muted || cfg.muteAll) return 0;
  // settingsManager stores pre-multiplied 0..1 values (cfg.sfx, cfg.bgm, cfg.master);
  // gracefully support legacy 0..100 percentages too.
  if (type === 'bgm' && typeof cfg.bgm === 'number') {
    return cfg.bgm > 1 ? Math.min(1, cfg.bgm / 100) : Math.max(0, Math.min(1, cfg.bgm));
  }
  if (type === 'sfx' && typeof cfg.sfx === 'number') {
    return cfg.sfx > 1 ? Math.min(1, cfg.sfx / 100) : Math.max(0, Math.min(1, cfg.sfx));
  }
  const rawMaster = cfg.master ?? 0.8;
  const master = rawMaster > 1 ? rawMaster / 100 : rawMaster;
  return Math.max(0, Math.min(1, master));
}

/**
 * Modern RFID / Barcode Scanner Beep
 */
export function playScannerBeep() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const vol = getEffectiveVolume('sfx');
  if (vol <= 0.001) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(1760, now); // High A6
  osc.frequency.setValueAtTime(2349.32, now + 0.04); // D7 chip

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.22 * vol, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.13);
}

/**
 * Stacks Waypoint Harmonic Beacon Chime
 */
export function playBeaconChime() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const vol = getEffectiveVolume('sfx');
  if (vol <= 0.001) return;

  const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
  freqs.forEach((f, idx) => {
    const now = ctx.currentTime + idx * 0.06;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18 * vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.46);
  });
}

/**
 * Heavy Wooden Date-Due Stamp Thud & Impact
 */
export function playStampThud() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const vol = getEffectiveVolume('sfx');
  if (vol <= 0.001) return;

  const now = ctx.currentTime;

  // 1. Low frequency resonant body thud
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

  oscGain.gain.setValueAtTime(0.35 * vol, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.19);

  // 2. High snap click of mechanical spring stamp
  const bufferSize = ctx.sampleRate * 0.05;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.008));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 1800;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.25 * vol, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
}

/**
 * Soft Parchment Page Turn / Rustle
 */
export function playPageTurn() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const vol = getEffectiveVolume('sfx');
  if (vol <= 0.001) return;

  const now = ctx.currentTime;
  const dur = 0.16;
  const bufferSize = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1200, now);
  filter.frequency.exponentialRampToValueAtTime(450, now + dur);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.12 * vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}
