/**
 * libraryMusic.js — Interactive Procedural Library Soundtrack Engine for UBLiVE
 *
 * Synthesizes 3 cozy, warm, study-friendly background tracks using pure Web Audio API
 * (zero external MP3 downloads, zero copyright issues, instant start on playthrough):
 *   1. "Stacks & Rain"    — Cozy Study Lo-Fi (warm Rhodes chords, soft bass, gentle brushed beat, rain warmth)
 *   2. "Batangas Morning" — Intimate Felt Piano & Warm Cello Pad (serene scholarly piano arpeggios)
 *   3. "Courtyard Breeze" — Plucked Acoustic Nylon Guitar & Soft Kalimba Chimes
 *
 * Features:
 *   - Syncs live with SettingsManager (masterVolume, bgmVolume, muted)
 *   - Automatically ducks smoothly (~62%) while reading brochures, dialogues, OPAC, or mini-games
 *   - Subtly adapts warmth filter between indoor Reading Halls and Outdoor Study Commons
 *   - Respects tab visibility (suspends cleanly when hidden, resumes on return)
 */

const STORAGE_TRACK_KEY   = 'ublive_bgm_track_v1';
const STORAGE_ENABLED_KEY = 'ublive_bgm_enabled_v1';

// Helper: MIDI note number -> frequency in Hz
function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ─── 3 Curated Library Soundtracks ────────────────────────────────────────────
export const LIBRARY_TRACKS = [
  {
    id: 'stacks_and_rain',
    title: 'Stacks & Rain',
    subtitle: 'Cozy Study Lo-Fi • Rhodes & Soft Rain',
    bpm: 72,
    instrument: 'rhodes',
    hasDrums: true,
    hasRain: true,
    chords: [
      { bass: 41, notes: [53, 57, 60, 64, 67], melody: [72, null, 69, null, 67, null, 64, 67] }, // Fmaj9
      { bass: 40, notes: [52, 55, 59, 62, 67], melody: [67, null, 64, null, 62, null, null, 64] }, // Em7
      { bass: 38, notes: [50, 53, 57, 60, 64], melody: [69, null, 67, 64, 65, null, 64, null] }, // Dm9
      { bass: 36, notes: [48, 52, 55, 59, 64], melody: [64, null, 60, null, 62, null, 64, null] }, // Cmaj7
      { bass: 46, notes: [50, 53, 57, 60, 65], melody: [69, null, 72, null, 74, null, 72, 69] }, // Bbmaj7
      { bass: 45, notes: [52, 55, 57, 60, 64], melody: [67, null, 64, null, 60, null, 64, null] }, // Am7
      { bass: 43, notes: [50, 53, 55, 58, 62], melody: [65, null, 62, null, 65, null, 67, null] }, // Gm9
      { bass: 36, notes: [50, 52, 55, 58, 64], melody: [69, null, 67, null, 64, null, 62, null] }, // C13
    ],
  },
  {
    id: 'batangas_morning',
    title: 'Batangas Morning',
    subtitle: 'Intimate Felt Piano & Warm Strings',
    bpm: 64,
    instrument: 'felt_piano',
    hasDrums: false,
    hasRain: false,
    chords: [
      { bass: 43, notes: [55, 59, 62, 66, 69], melody: [74, null, 71, null, 69, null, 67, null] }, // Gmaj9
      { bass: 42, notes: [54, 57, 62, 66],     melody: [69, null, 74, null, 71, null, null, 69] }, // D/F#
      { bass: 40, notes: [52, 55, 59, 62, 66], melody: [71, null, 67, null, 66, null, 64, null] }, // Em9
      { bass: 47, notes: [54, 57, 59, 62],     melody: [66, null, 69, null, 71, null, null, 69] }, // Bm7
      { bass: 48, notes: [52, 55, 59, 64],     melody: [72, null, 71, null, 67, null, 64, null] }, // Cmaj7
      { bass: 47, notes: [50, 55, 59, 62],     melody: [67, null, 71, null, 74, null, null, 71] }, // G/B
      { bass: 45, notes: [52, 55, 59, 60, 64], melody: [69, null, 67, null, 64, null, 67, null] }, // Am9
      { bass: 38, notes: [50, 55, 57, 62, 66], melody: [69, null, 66, null, 62, null, 66, null] }, // Dsus4->D
    ],
  },
  {
    id: 'courtyard_breeze',
    title: 'Courtyard Breeze',
    subtitle: 'Acoustic Guitar & Gentle Kalimba',
    bpm: 78,
    instrument: 'acoustic',
    hasDrums: false,
    hasRain: false,
    chords: [
      { bass: 38, notes: [50, 54, 57, 61, 66], melody: [73, null, 69, null, 66, null, 69, null] }, // Dmaj7
      { bass: 37, notes: [49, 52, 57, 61, 64], melody: [69, null, 73, null, 71, null, null, 69] }, // A/C#
      { bass: 47, notes: [50, 54, 57, 62],     melody: [71, null, 69, null, 66, null, 62, null] }, // Bm7
      { bass: 42, notes: [49, 54, 57, 61],     melody: [66, null, 69, null, 73, null, null, 69] }, // F#m7
      { bass: 43, notes: [50, 55, 59, 62, 66], melody: [74, null, 71, null, 69, null, 67, null] }, // Gmaj7
      { bass: 42, notes: [50, 54, 57, 62],     melody: [69, null, 66, null, 62, null, 66, null] }, // D/F#
      { bass: 40, notes: [52, 55, 59, 62, 67], melody: [71, null, 67, null, 64, null, 67, null] }, // Em7
      { bass: 45, notes: [52, 55, 57, 62, 64], melody: [69, null, 67, null, 64, null, 61, null] }, // A7sus4
    ],
  },
];

export class LibraryMusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.duckGain = null;
    this.warmFilter = null;
    this.reverbSend = null;
    this.rainNode = null;
    this.rainGain = null;
    this.noiseBuffer = null;

    this._isPlaying = false;
    this._userEnabled = this._loadEnabled();
    this._trackIndex = this._loadTrackIndex();
    this._barIndex = 0;
    this._stepIndex = 0; // 8 eighth-note steps per bar
    this._nextStepTime = 0;
    this._timerId = null;
    this._isDucked = false;
    this._isOutdoor = false;
    this._listeners = new Set();
    this._visibilityWired = false;
    this._autoPausedByTab = false;
  }

  _loadTrackIndex() {
    try {
      const savedId = localStorage.getItem(STORAGE_TRACK_KEY);
      if (!savedId) return 0;
      const idx = LIBRARY_TRACKS.findIndex(t => t.id === savedId);
      return idx >= 0 ? idx : 0;
    } catch (_) {
      return 0;
    }
  }

  _loadEnabled() {
    try {
      const raw = localStorage.getItem(STORAGE_ENABLED_KEY);
      if (raw === null) return true; // On by default for playthrough!
      return raw !== 'false';
    } catch (_) {
      return true;
    }
  }

  _savePrefs() {
    try {
      localStorage.setItem(STORAGE_TRACK_KEY, this.getCurrentTrack().id);
      localStorage.setItem(STORAGE_ENABLED_KEY, String(this._userEnabled));
    } catch (_) {}
  }

  onChange(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _notify() {
    const state = this.getState();
    for (const fn of this._listeners) {
      try { fn(state); } catch (_) {}
    }
  }

  getCurrentTrack() {
    return LIBRARY_TRACKS[this._trackIndex] || LIBRARY_TRACKS[0];
  }

  getTracks() {
    return LIBRARY_TRACKS;
  }

  getState() {
    const track = this.getCurrentTrack();
    return {
      isPlaying: this._isPlaying,
      userEnabled: this._userEnabled,
      trackIndex: this._trackIndex,
      trackId: track.id,
      trackTitle: track.title,
      trackSubtitle: track.subtitle,
      isDucked: this._isDucked,
      isOutdoor: this._isOutdoor,
    };
  }

  _getBgmVolume() {
    const cfg = typeof window !== 'undefined' ? window._ubAudioConfig : null;
    if (!cfg) return 0.56;
    if (cfg.muted || cfg.muteAll) return 0;
    if (typeof cfg.bgm === 'number') {
      // Handle both normalized (0..1 from settingsManager) and raw (0..100) safely
      const normalized = cfg.bgm > 1 ? cfg.bgm / 100 : cfg.bgm;
      return Math.max(0, Math.min(1, normalized));
    }
    return 0.56;
  }

  _ensureContext() {
    if (this.ctx) return true;
    const AudioCtx = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Master chain: warmFilter -> duckGain -> masterGain -> compressor -> destination
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.01;
    compressor.release.value = 0.25;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    const duckGain = ctx.createGain();
    duckGain.gain.value = 1.0;

    const warmFilter = ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.value = 2600;
    warmFilter.Q.value = 0.6;

    // Procedural stereo warm wooden reading-room reverb impulse (1.8s tail)
    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.26;
    try {
      const irLen = Math.floor(ctx.sampleRate * 1.8);
      const irBuf = ctx.createBuffer(2, irLen, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = irBuf.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < irLen; i++) {
          const t = i / irLen;
          const env = Math.pow(1 - t, 2.7) * Math.min(1, i / (ctx.sampleRate * 0.025));
          const white = Math.random() * 2 - 1;
          lp = lp * 0.72 + white * 0.28; // warm wooden absorption
          data[i] = lp * env;
        }
      }
      const convolver = ctx.createConvolver();
      convolver.buffer = irBuf;
      reverbSend.connect(convolver);
      convolver.connect(duckGain);
    } catch (_) {}

    // Reusable soft pink-ish noise buffer (2.5s) for brushed percussion & rain hush
    const nLen = Math.floor(ctx.sampleRate * 2.5);
    const nBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const nData = nBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < nLen; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      nData[i] = (b0 + b1 + b2 + w * 0.06) * 0.65;
    }
    this.noiseBuffer = nBuf;

    warmFilter.connect(duckGain);
    warmFilter.connect(reverbSend);
    duckGain.connect(masterGain);
    masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    this.warmFilter = warmFilter;
    this.duckGain = duckGain;
    this.masterGain = masterGain;
    this.reverbSend = reverbSend;

    this._wireVisibilityHandler();
    return true;
  }

  _wireVisibilityHandler() {
    if (this._visibilityWired || typeof document === 'undefined') return;
    this._visibilityWired = true;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden && this._isPlaying) {
        this._autoPausedByTab = true;
        this.ctx.suspend?.().catch?.(() => {});
      } else if (!document.hidden && this._autoPausedByTab && this._isPlaying) {
        this._autoPausedByTab = false;
        this.ctx.resume?.().catch?.(() => {});
        this._nextStepTime = this.ctx.currentTime + 0.08;
      }
    });
  }

  _syncRainBed() {
    if (!this.ctx || !this.noiseBuffer) return;
    const track = this.getCurrentTrack();
    const shouldHaveRain = this._isPlaying && track.hasRain;
    const now = this.ctx.currentTime;

    if (shouldHaveRain && !this.rainNode) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 340;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1450;

      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.0001, now);
      rg.gain.linearRampToValueAtTime(0.022, now + 1.4);

      src.connect(hp);
      hp.connect(lp);
      lp.connect(rg);
      rg.connect(this.duckGain);
      src.start(now);

      this.rainNode = src;
      this.rainGain = rg;
    } else if (!shouldHaveRain && this.rainNode) {
      const oldSrc = this.rainNode;
      const oldGain = this.rainGain;
      this.rainNode = null;
      this.rainGain = null;
      try {
        oldGain?.gain?.setTargetAtTime?.(0.0001, now, 0.25);
        setTimeout(() => { try { oldSrc.stop(); } catch (_) {} }, 600);
      } catch (_) {}
    }
  }

  /**
   * Start background music (respects saved preference unless force=true)
   */
  start(force = false) {
    if (!force && !this._userEnabled) return false;
    if (force) {
      this._userEnabled = true;
      this._savePrefs();
    }
    if (!this._ensureContext()) return false;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume?.().catch?.(() => {});
    }

    if (!this._isPlaying) {
      this._isPlaying = true;
      this._nextStepTime = this.ctx.currentTime + 0.08;
      this._scheduleLoop();
    }
    this.syncVolume();
    this._syncRainBed();
    this._notify();
    return true;
  }

  stop(userInitiated = false) {
    if (userInitiated) {
      this._userEnabled = false;
      this._savePrefs();
    }
    this._isPlaying = false;
    if (this._timerId !== null) {
      clearInterval(this._timerId);
      this._timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues?.(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.16);
    }
    this._syncRainBed();
    this._notify();
  }

  toggle() {
    if (this._isPlaying) {
      this.stop(true);
      return false;
    }
    return this.start(true);
  }

  selectTrack(trackIdOrIndex) {
    let idx = typeof trackIdOrIndex === 'number'
      ? ((trackIdOrIndex % LIBRARY_TRACKS.length) + LIBRARY_TRACKS.length) % LIBRARY_TRACKS.length
      : LIBRARY_TRACKS.findIndex(t => t.id === trackIdOrIndex);
    if (idx < 0) idx = 0;

    this._trackIndex = idx;
    this._barIndex = 0;
    this._stepIndex = 0;
    this._savePrefs();

    if (this.ctx) {
      this._nextStepTime = this.ctx.currentTime + 0.10;
    }
    this._syncRainBed();
    this._notify();
    return this.getCurrentTrack();
  }

  nextTrack() {
    const next = this.selectTrack(this._trackIndex + 1);
    if (!this._isPlaying) {
      this.start(true);
    }
    return next;
  }

  syncVolume() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const bgmVol = this._isPlaying ? this._getBgmVolume() : 0;
    // Calibrated studio headroom so background music sits warm & never overpowers SFX
    const targetGain = Math.max(0.0001, bgmVol * 0.42);
    this.masterGain.gain.setTargetAtTime(targetGain, now, 0.12);
  }

  /**
   * Gently duck volume when reading brochures, talking to NPCs, or browsing OPAC
   */
  setDucked(ducked) {
    const next = Boolean(ducked);
    if (this._isDucked === next) return;
    this._isDucked = next;
    if (this.ctx && this.duckGain) {
      const now = this.ctx.currentTime;
      this.duckGain.gain.setTargetAtTime(next ? 0.56 : 1.0, now, 0.22);
    }
  }

  /**
   * Subtly shift reading-room acoustic warmth between indoor stacks and Outdoor Study Commons
   */
  setEnvironmentMode(isOutdoor) {
    const next = Boolean(isOutdoor);
    if (this._isOutdoor === next) return;
    this._isOutdoor = next;
    if (this.ctx && this.warmFilter) {
      const now = this.ctx.currentTime;
      this.warmFilter.frequency.setTargetAtTime(next ? 3800 : 2550, now, 0.45);
    }
  }

  // ─── Precise Web Audio Lookahead Scheduler ──────────────────────────────────
  _scheduleLoop() {
    if (this._timerId !== null) clearInterval(this._timerId);
    const lookAheadSec = 0.24;
    const tick = () => {
      if (!this._isPlaying || !this.ctx) return;
      if (this.ctx.state === 'suspended') return;
      const track = this.getCurrentTrack();
      const eighthDur = (60 / track.bpm) / 2;

      // Catch up cleanly if tab lagged
      if (this._nextStepTime < this.ctx.currentTime - 0.5) {
        this._nextStepTime = this.ctx.currentTime + 0.05;
      }

      while (this._nextStepTime < this.ctx.currentTime + lookAheadSec) {
        this._scheduleStep(track, this._barIndex, this._stepIndex, this._nextStepTime, eighthDur);
        this._nextStepTime += eighthDur;
        this._stepIndex++;
        if (this._stepIndex >= 8) {
          this._stepIndex = 0;
          this._barIndex = (this._barIndex + 1) % track.chords.length;
        }
      }
    };
    tick();
    this._timerId = setInterval(tick, 75);
  }

  _scheduleStep(track, barIdx, stepIdx, time, stepDur) {
    const bar = track.chords[barIdx % track.chords.length];
    if (!bar) return;

    // 1. Chord & Bass on beat 1 (step 0) — plus gentle mid-bar re-articulation
    if (track.instrument === 'rhodes') {
      if (stepIdx === 0) {
        this._playBass(midiToHz(bar.bass), time, stepDur * 7.2, 0.24);
        bar.notes.forEach((m, i) => {
          this._playRhodes(midiToHz(m), time + i * 0.022, stepDur * 7.4, 0.095);
        });
      } else if (stepIdx === 5) {
        // Subtle jazz syncopated chord bloom
        bar.notes.slice(1, 4).forEach((m, i) => {
          this._playRhodes(midiToHz(m), time + i * 0.018, stepDur * 2.6, 0.045);
        });
      }
      // Sparse pentatonic top melody
      const mel = bar.melody?.[stepIdx];
      if (mel && ((barIdx + stepIdx) % 3 !== 2)) {
        this._playRhodes(midiToHz(mel), time + 0.01, stepDur * 2.4, 0.072);
      }
      // Soft lo-fi brushed rhythm
      if (track.hasDrums) {
        if (stepIdx === 0 || stepIdx === 5) this._playSoftKick(time, stepIdx === 0 ? 0.18 : 0.11);
        if (stepIdx === 2 || stepIdx === 6) this._playSoftBrush(time, 0.036);
        if (stepIdx % 2 === 1) this._playSoftHat(time, 0.015);
      }
    } else if (track.instrument === 'felt_piano') {
      // Warm cello/string pad on beat 1
      if (stepIdx === 0) {
        this._playWarmPad(midiToHz(bar.bass), time, stepDur * 7.8, 0.14);
        this._playWarmPad(midiToHz(bar.notes[0]), time, stepDur * 7.8, 0.075);
      }
      // Flowing felt piano arpeggio across the bar
      const arpNote = bar.notes[stepIdx % bar.notes.length];
      if (stepIdx === 0 || stepIdx === 2 || stepIdx === 3 || stepIdx === 5 || stepIdx === 6) {
        const vel = stepIdx === 0 ? 0.11 : 0.075;
        this._playFeltPiano(midiToHz(arpNote), time, stepDur * 3.8, vel);
      }
      const mel = bar.melody?.[stepIdx];
      if (mel) {
        this._playFeltPiano(midiToHz(mel), time + 0.008, stepDur * 3.4, 0.095);
      }
    } else {
      // 'acoustic': gentle fingerpicked nylon guitar + soft kalimba shimmer
      if (stepIdx === 0) {
        this._playAcousticPluck(midiToHz(bar.bass), time, stepDur * 4.2, 0.16);
      }
      if (stepIdx === 4) {
        this._playAcousticPluck(midiToHz(bar.bass + 7), time, stepDur * 3.4, 0.11);
      }
      const pickPattern = [0, 1, 2, 3, 4, 2, 3, 1];
      const note = bar.notes[pickPattern[stepIdx] % bar.notes.length];
      this._playAcousticPluck(midiToHz(note), time, stepDur * 2.8, stepIdx % 2 === 0 ? 0.095 : 0.068);

      const mel = bar.melody?.[stepIdx];
      if (mel && stepIdx % 2 === 0) {
        this._playKalimba(midiToHz(mel), time + 0.015, stepDur * 2.5, 0.065);
      }
    }
  }

  // ─── Warm Instrument Voices ─────────────────────────────────────────────────
  _playRhodes(freq, time, dur, gainPeak) {
    const ctx = this.ctx;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g1 = ctx.createGain();
    const g2 = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    g1.gain.setValueAtTime(0.0001, time);
    g1.gain.linearRampToValueAtTime(gainPeak, time + 0.016);
    g1.gain.exponentialRampToValueAtTime(gainPeak * 0.35, time + dur * 0.45);
    g1.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    // Subtle bell-tine shimmer on attack only
    g2.gain.setValueAtTime(0.0001, time);
    g2.gain.linearRampToValueAtTime(gainPeak * 0.16, time + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(0.28, dur * 0.35));

    osc1.connect(g1); g1.connect(this.warmFilter);
    osc2.connect(g2); g2.connect(this.warmFilter);

    osc1.start(time); osc1.stop(time + dur + 0.03);
    osc2.start(time); osc2.stop(time + dur + 0.03);
  }

  _playFeltPiano(freq, time, dur, gainPeak) {
    const ctx = this.ctx;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 1.0018, time); // warm upright chorusing

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(Math.min(1800, freq * 3.4), time);
    filt.frequency.exponentialRampToValueAtTime(Math.max(380, freq * 1.4), time + dur * 0.7);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.022);
    gain.gain.exponentialRampToValueAtTime(gainPeak * 0.28, time + dur * 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc1.connect(filt);
    osc2.connect(filt);
    filt.connect(gain);
    gain.connect(this.warmFilter);

    osc1.start(time); osc1.stop(time + dur + 0.04);
    osc2.start(time); osc2.stop(time + dur + 0.04);
  }

  _playWarmPad(freq, time, dur, gainPeak) {
    const ctx = this.ctx;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.002, time);

    lp.type = 'lowpass';
    lp.frequency.value = 580;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.95);
    gain.gain.setValueAtTime(gainPeak * 0.85, time + dur * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(gain);
    gain.connect(this.warmFilter);

    osc1.start(time); osc1.stop(time + dur + 0.05);
    osc2.start(time); osc2.stop(time + dur + 0.05);
  }

  _playAcousticPluck(freq, time, dur, gainPeak) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2400, freq * 5.0), time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.3), time + 0.35);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.warmFilter);

    osc.start(time); osc.stop(time + dur + 0.03);
  }

  _playKalimba(freq, time, dur, gainPeak) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(dur, 0.95));

    osc.connect(gain);
    gain.connect(this.warmFilter);

    osc.start(time); osc.stop(time + Math.min(dur, 0.98));
  }

  _playBass(freq, time, dur, gainPeak) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    lp.type = 'lowpass';
    lp.frequency.value = 320;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.duckGain);

    osc.start(time); osc.stop(time + dur + 0.04);
  }

  _playSoftKick(time, gainPeak) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.19);

    osc.connect(gain);
    gain.connect(this.duckGain);
    osc.start(time); osc.stop(time + 0.21);
  }

  _playSoftBrush(time, gainPeak) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1450;
    bp.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.warmFilter);
    src.start(time, Math.random() * 1.2, 0.16);
  }

  _playSoftHat(time, gainPeak) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 4200;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.warmFilter);
    src.start(time, Math.random() * 1.4, 0.07);
  }
}

export const libraryMusic = new LibraryMusicEngine();
