/**
 * settingsManager.js — Centralized Game Settings & Configuration Manager for UBLiVE.
 * Handles Audio, Graphics, Controls, LocalStorage & Firebase persistence,
 * and live Babylon.js engine/camera/scene application.
 */

export const DEFAULT_SETTINGS = {
  // ── Audio ──
  masterVolume: 80,    // 0 - 100
  bgmVolume: 70,       // 0 - 100
  sfxVolume: 85,       // 0 - 100
  muted: false,

  // ── Graphics & Display ──
  qualityPreset: 'high', // 'low' | 'medium' | 'high' | 'ultra'
  renderScale: 1.0,      // 0.5, 0.75, 1.0, 1.25
  fov: 75,               // 60 - 100 degrees
  shadows: true,
  antialiasing: true,
  fpsCounter: false,

  // ── Controls & Gameplay ──
  lookSensitivity: 1600, // 600 (fast) - 3200 (precise)
  invertY: false,
  walkSpeed: 0.12,       // 0.06 - 0.20
  showMinimap: true,
  showControlsHint: true,
  touchJoystick: 'auto', // 'auto' | true | false

  // ── VR / WebXR ──
  vrLocomotion: 'teleport', // 'teleport' | 'smooth'
  vrSnapAngle: 30,          // 15, 30, 45, 90
  vrHaptics: true,
  vrHandTracking: true,
};

export const QUALITY_PRESETS = {
  low: {
    qualityPreset: 'low',
    renderScale: 0.75,
    shadows: false,
    antialiasing: false,
  },
  medium: {
    qualityPreset: 'medium',
    renderScale: 1.0,
    shadows: false,
    antialiasing: true,
  },
  high: {
    qualityPreset: 'high',
    renderScale: 1.0,
    shadows: true,
    antialiasing: true,
  },
  ultra: {
    qualityPreset: 'ultra',
    renderScale: 1.25,
    shadows: true,
    antialiasing: true,
  },
};

const STORAGE_KEY = 'ublive_settings_v1';

export class SettingsManager {
  constructor() {
    this.settings = { ...DEFAULT_SETTINGS };
    this.listeners = new Set();
    this.load();
  }

  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.settings = { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn('SettingsManager: Failed to read from localStorage', e);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch (e) {
      console.warn('SettingsManager: Failed to write to localStorage', e);
    }
    this._notify();
  }

  get(key) {
    return this.settings[key];
  }

  getAll() {
    return { ...this.settings };
  }

  set(key, value) {
    if (this.settings[key] === value) return;
    this.settings[key] = value;
    this.save();
  }

  update(newValues) {
    let changed = false;
    for (const [k, v] of Object.entries(newValues)) {
      if (this.settings[k] !== v) {
        this.settings[k] = v;
        changed = true;
      }
    }
    if (changed) this.save();
  }

  applyPreset(presetName) {
    const preset = QUALITY_PRESETS[presetName];
    if (preset) {
      this.update(preset);
    }
  }

  resetToDefaults() {
    this.settings = { ...DEFAULT_SETTINGS };
    this.save();
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  _notify() {
    for (const listener of this.listeners) {
      try {
        listener(this.getAll());
      } catch (err) {
        console.error('SettingsManager listener error:', err);
      }
    }
  }

  /**
   * Apply settings in real time to the Babylon engine, scene, camera, and HUD
   */
  applyAll(engine, scene, camera) {
    if (engine) this.applyToEngine(engine);
    if (scene) this.applyToScene(scene);
    if (camera) this.applyToCamera(camera);
    this.applyToHUD();
    this.applyToAudio();
  }

  applyToEngine(engine) {
    if (!engine) return;
    const baseScale = this.settings.renderScale || 1.0;
    const isMobileLite = Boolean(engine._mobileLite);
    const scale = isMobileLite ? Math.min(baseScale, 0.85) : baseScale;
    engine.setHardwareScalingLevel(1.0 / scale);
    if (engine.postProcessesEnabled !== undefined) {
      engine.postProcessesEnabled = isMobileLite ? false : this.settings.antialiasing;
    }
  }

  applyToScene(scene) {
    if (!scene) return;
    // Apply dynamic shadows & lighting quality
    const lights = scene.lights || [];
    for (const light of lights) {
      if (light.name === 'sun' || light.name === 'hemi') {
        if (!this.settings.shadows && light.shadowGenerators) {
          for (const sg of light.shadowGenerators) {
            sg.getShadowMap()?.renderList && (sg.getShadowMap().renderList = []);
          }
        }
      }
    }
  }

  applyToCamera(camera) {
    if (!camera) return;
    // Field of View in radians
    const fovDeg = Math.max(50, Math.min(110, this.settings.fov || 75));
    camera.fov = (fovDeg * Math.PI) / 180;

    // Movement speed & sensitivity
    camera.speed = Math.max(0.04, Math.min(0.30, this.settings.walkSpeed || 0.12));
    camera.angularSensibility = Math.max(400, Math.min(4000, this.settings.lookSensitivity || 1600));

    // Custom invert Y flag on camera instance
    camera._invertY = Boolean(this.settings.invertY);
  }

  applyToHUD() {
    // 1. Controls hint overlay (hidden in mobile touch mode so WASD chips never cover the joystick)
    const controlsHint = document.getElementById('controls-hint');
    if (controlsHint) {
      const isTouchMode = Boolean(document.body?.classList?.contains('mobile-touch-mode'));
      controlsHint.style.display = (this.settings.showControlsHint && !isTouchMode) ? 'flex' : 'none';
    }

    // 2. Minimap
    const minimapContainer = document.getElementById('minimap-container');
    if (minimapContainer) {
      minimapContainer.style.display = this.settings.showMinimap ? '' : 'none';
    }
    const minimapCanvas = document.getElementById('minimap-canvas');
    if (minimapCanvas) {
      minimapCanvas.style.display = this.settings.showMinimap ? 'block' : 'none';
    }

    // 3. FPS counter
    const fpsBadge = document.getElementById('fps-counter');
    if (fpsBadge) {
      fpsBadge.classList.toggle('hidden', !this.settings.fpsCounter);
    }
  }

  applyToAudio() {
    const effectiveMaster = this.settings.muted ? 0 : (this.settings.masterVolume / 100);
    const bgmGain = effectiveMaster * (this.settings.bgmVolume / 100);
    const sfxGain = effectiveMaster * (this.settings.sfxVolume / 100);

    // Provide globally accessible audio multiplier values
    window._ubAudioConfig = {
      master: effectiveMaster,
      bgm: bgmGain,
      sfx: sfxGain,
      muted: this.settings.muted,
    };

    // Notify procedural Web Audio BGM engine immediately
    if (typeof window._onUbAudioConfigChange === 'function') {
      try { window._onUbAudioConfigChange(window._ubAudioConfig); } catch (_) {}
    }

    // Update any active HTML5 audio tags
    document.querySelectorAll('audio').forEach(audio => {
      if (audio.dataset.audioType === 'bgm') {
        audio.volume = bgmGain;
      } else {
        audio.volume = sfxGain;
      }
      audio.muted = this.settings.muted;
    });
  }
}

// Global Singleton Instance
export const settingsManager = new SettingsManager();
