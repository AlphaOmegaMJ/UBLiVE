/**
 * mobileControls.js — Multi-Touch Virtual Walking Joystick, Touch-Look & Screen-Tap Interaction
 *
 * Design:
 * - Left-thumb virtual joystick (#mobile-joystick-base) uses Pointer Events + setPointerCapture
 *   so walking never leaks to the 3D canvas or conflicts with simultaneous right-thumb look.
 * - Right-thumb drag on #renderCanvas smoothly rotates the camera (honoring Look Sensitivity &
 *   Invert Y settings) without interfering with desktop mouse controls.
 * - A quick tap (< 14 px travel, < 380 ms) on the 3D screen delegates straight to
 *   InteractionManager.handleScreenTap() so mobile visitors simply touch the screen to talk
 *   to NPCs or interact with kiosks, bookshelves, exhibits, books, and lost items.
 * - Automatically pauses & hides the joystick whenever a modal, dialogue, or overlay is open.
 */

const DEADZONE = 0.12;
const LOOK_DRAG_THRESHOLD_PX = 5;
const TAP_MAX_TRAVEL_PX = 14;
const TAP_MAX_DURATION_MS = 380;
const LIVE_DYNAMIC_TEX_RE = /marker|sleep|vr_|gui|minimap/i;
const SKIP_SCALE_TEX_RE   = /^dt_pleat_|marker|sleep|vr_|gui|minimap/i;

function toPowerOfTwo(n, minVal = 64, maxVal = 512) {
  const clamped = Math.max(minVal, Math.min(maxVal, Math.round(n)));
  return Math.pow(2, Math.round(Math.log2(clamped)));
}

/**
 * Downscales static DynamicTexture backing canvases on mobile (e.g. 0.5x = 75% less
 * Canvas2D RAM and GPU VRAM) while applying ctx.scale(sx, sy) so all existing draw calls
 * keep identical layout & proportions. Rounding to powers of two prevents WebGL1/mobile
 * WRAP_ADDRESSMODE (REPEAT) NPOT textures from sampling as solid black!
 */
export function installMobileDynamicTextureScaler(scale = 0.5) {
  if (typeof BABYLON === 'undefined' || !BABYLON.DynamicTexture || BABYLON.DynamicTexture._mobilePatched) {
    return false;
  }
  const OrigDT = BABYLON.DynamicTexture;
  const ScaledDT = function MobileScaledDynamicTexture(name, options, scene, generateMipMaps, samplingMode, format, invertY) {
    const texName = String(name || '');
    let scaledOptions = options;
    let sx = 1;
    let sy = 1;

    if (!SKIP_SCALE_TEX_RE.test(texName)) {
      if (options && typeof options === 'object' && options.width && options.height) {
        if (Math.max(options.width, options.height) >= 256) {
          const nw = toPowerOfTwo(options.width * scale, 64, 512);
          const nh = toPowerOfTwo(options.height * scale, 64, 512);
          scaledOptions = { ...options, width: nw, height: nh };
          sx = nw / options.width;
          sy = nh / options.height;
        }
      } else if (typeof options === 'number' && options >= 256) {
        const ns = toPowerOfTwo(options * scale, 64, 512);
        scaledOptions = ns;
        sx = ns / options;
        sy = ns / options;
      }
    }

    const inst = new OrigDT(name, scaledOptions, scene, generateMipMaps, samplingMode, format, invertY);
    if (sx !== 1 || sy !== 1) {
      try {
        const ctx = inst.getContext?.();
        if (ctx && typeof ctx.scale === 'function') {
          ctx.scale(sx, sy);
        }
      } catch (_) {}
    }
    return inst;
  };
  ScaledDT.prototype = OrigDT.prototype;
  Object.setPrototypeOf(ScaledDT, OrigDT);
  ScaledDT._mobilePatched = true;
  BABYLON.DynamicTexture = ScaledDT;
  return true;
}

export function getMobileQueryOverride() {
  try {
    const params = new URLSearchParams(window.location?.search || '');
    const v = params.get('mobile');
    if (v === '1' || v === 'true') return true;
    if (v === '0' || v === 'false') return false;
  } catch (_) {}
  return null;
}

export function isTouchDevice() {
  const override = getMobileQueryOverride();
  if (override !== null) return override;
  if (typeof window === 'undefined') return false;
  const coarse = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  const noHover = Boolean(window.matchMedia?.('(hover: none)')?.matches);
  const touchPoints = typeof navigator !== 'undefined' && (navigator.maxTouchPoints || 0) > 0;
  const hasOntouch = 'ontouchstart' in window;
  return coarse || noHover || touchPoints || hasOntouch;
}

export function isTouchJoystickEnabled(settingValue) {
  const override = getMobileQueryOverride();
  if (override !== null) return override;
  if (settingValue === true) return true;
  if (settingValue === false) return false;
  return isTouchDevice();
}

export function isPortraitViewport() {
  if (typeof window === 'undefined') return false;
  if (typeof window.innerWidth === 'number' && typeof window.innerHeight === 'number' && window.innerWidth > 0 && window.innerHeight > 0) {
    return window.innerHeight > window.innerWidth;
  }
  return Boolean(window.matchMedia?.('(orientation: portrait)')?.matches);
}

export function canAttemptLandscapeLock() {
  if (typeof document === 'undefined' || typeof screen === 'undefined') return false;
  const docEl = document.documentElement;
  const hasFullscreen = Boolean(docEl?.requestFullscreen || docEl?.webkitRequestFullscreen);
  const hasOrientationLock = typeof screen?.orientation?.lock === 'function';
  return hasFullscreen || hasOrientationLock;
}

/**
 * Best-effort user-gesture Fullscreen + Screen Orientation lock to landscape
 * (works on Android Chrome & supported mobile browsers; gracefully no-ops on iOS Safari
 * where the #mobile-rotate-overlay guides the user to rotate physically).
 */
export async function requestLandscapeFullscreen() {
  if (!isTouchDevice()) return false;
  const docEl = typeof document !== 'undefined' ? document.documentElement : null;
  let locked = false;

  try {
    if (docEl && !document.fullscreenElement && !document.webkitFullscreenElement) {
      if (typeof docEl.requestFullscreen === 'function') {
        await docEl.requestFullscreen({ navigationUI: 'hide' });
      } else if (typeof docEl.webkitRequestFullscreen === 'function') {
        await docEl.webkitRequestFullscreen();
      }
    }
  } catch (_) {}

  try {
    if (typeof screen !== 'undefined' && typeof screen.orientation?.lock === 'function') {
      await screen.orientation.lock('landscape');
      locked = true;
    }
  } catch (_) {}

  return locked;
}

/**
 * Enforces landscape orientation during mobile gameplay:
 * - Shows #mobile-rotate-overlay whenever a mobile touch user is in portrait inside the 3D library
 * - Automatically dismisses & triggers Babylon engine.resize() once rotated to landscape
 * - Wires the "Switch to Landscape" button to requestLandscapeFullscreen() inside a tap gesture
 */
export function setupLandscapeEnforcement({ getEngine, onLandscapeReady } = {}) {
  const overlayEl = typeof document !== 'undefined' ? document.getElementById('mobile-rotate-overlay') : null;
  const lockBtn   = typeof document !== 'undefined' ? document.getElementById('mobile-landscape-btn') : null;
  const tipEl     = typeof document !== 'undefined' ? document.getElementById('mobile-rotate-tip') : null;

  let isBlockingPortrait = false;
  let settleTimer = null;

  const isInGameplay = () => {
    if (typeof document === 'undefined') return false;
    const landing = document.getElementById('landing-page');
    return Boolean(landing && landing.classList.contains('hidden'));
  };

  const sync = () => {
    const touch = isTouchDevice();
    const portrait = isPortraitViewport();
    const inGame = isInGameplay();
    const shouldBlock = touch && portrait && inGame;
    const wasBlocking = isBlockingPortrait;
    isBlockingPortrait = shouldBlock;

    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('mobile-portrait-blocked', shouldBlock);
    }

    if (overlayEl) {
      overlayEl.classList.toggle('hidden', !shouldBlock);
      overlayEl.setAttribute('aria-hidden', String(!shouldBlock));
    }

    if (lockBtn) {
      const supported = canAttemptLandscapeLock();
      lockBtn.classList.toggle('hidden', !supported);
    }

    if (tipEl) {
      tipEl.textContent = canAttemptLandscapeLock()
        ? 'Tap below for landscape fullscreen, or rotate your phone sideways.'
        : 'Turn off Portrait Orientation Lock if the screen does not rotate automatically.';
    }

    // Re-fit Babylon canvas smoothly when transitioning into landscape
    if (wasBlocking && !shouldBlock) {
      const eng = typeof getEngine === 'function' ? getEngine() : null;
      try { eng?.resize?.(); } catch (_) {}
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        try { (typeof getEngine === 'function' ? getEngine() : null)?.resize?.(); } catch (_) {}
      }, 180);
    }

    if (inGame && !shouldBlock && typeof onLandscapeReady === 'function') {
      try { onLandscapeReady(); } catch (_) {}
    }

    return shouldBlock;
  };

  const onOrientationOrResize = () => {
    sync();
    const eng = typeof getEngine === 'function' ? getEngine() : null;
    if (eng && !isBlockingPortrait) {
      try { eng.resize(); } catch (_) {}
    }
  };

  if (lockBtn) {
    lockBtn.addEventListener('click', async () => {
      await requestLandscapeFullscreen();
      sync();
      setTimeout(sync, 250);
    });
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', onOrientationOrResize);
    window.addEventListener('orientationchange', onOrientationOrResize);
  }
  if (typeof screen !== 'undefined' && screen.orientation?.addEventListener) {
    screen.orientation.addEventListener('change', onOrientationOrResize);
  }

  sync();

  return {
    sync,
    isPortraitBlocked: () => isBlockingPortrait,
    dispose: () => {
      clearTimeout(settleTimer);
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', onOrientationOrResize);
        window.removeEventListener('orientationchange', onOrientationOrResize);
      }
      if (typeof screen !== 'undefined' && screen.orientation?.removeEventListener) {
        screen.orientation.removeEventListener('change', onOrientationOrResize);
      }
    },
  };
}

export function syncMobileBodyClass(enabled) {
  if (typeof document === 'undefined' || !document.body) return;
  const active = Boolean(enabled);
  document.body.classList.toggle('mobile-touch-mode', active);
  const zoneEl = document.getElementById('mobile-joystick-zone');
  if (zoneEl) {
    zoneEl.classList.toggle('hidden', !active);
  }
}

export function computeJoystickVector(dx, dy, maxRadius) {
  const radius = Math.max(1, maxRadius);
  const dist = Math.hypot(dx, dy);
  const clampedDist = Math.min(dist, radius);
  const angle = Math.atan2(dy, dx);
  const clampedX = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
  const clampedY = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;

  const normMag = clampedDist / radius;
  if (normMag < DEADZONE || dist <= 0.001) {
    return { clampedX, clampedY, moveX: 0, moveY: 0 };
  }

  const scaledMag = (normMag - DEADZONE) / (1 - DEADZONE);
  const dirX = clampedX / clampedDist;
  const dirY = clampedY / clampedDist;
  // Screen +Y is downward, while moveY +1 means walk forward.
  return {
    clampedX,
    clampedY,
    moveX: dirX * scaledMag,
    moveY: -dirY * scaledMag,
  };
}

export function setupMobileControls({ scene, canvas, camera, interactionManager, settingsManager }) {
  const zoneEl = document.getElementById('mobile-joystick-zone');
  const baseEl = document.getElementById('mobile-joystick-base');
  const knobEl = document.getElementById('mobile-joystick-knob');

  let joyPointerId = null;
  let joyCenterX = 0;
  let joyCenterY = 0;
  let joyMaxRadius = 44;
  let moveX = 0;
  let moveY = 0;

  let lookPointerId = null;
  let lookLastX = 0;
  let lookLastY = 0;
  let lookDownTime = 0;
  let lookTotalDist = 0;
  let isLooking = false;

  const isOverlayBlocking = () => {
    if (interactionManager?._dialogueOpen || interactionManager?._dialogueOpening) return true;
    if (interactionManager?.opacSystem?.isOpen) return true;
    if (interactionManager?.shelfBrowser?.isOpen) return true;
    if (interactionManager?.exhibitReader?.isOpen) return true;
    if (typeof document === 'undefined') return false;
    if (document.getElementById('dialogue-overlay')) return true;
    const blockingIds = ['mobile-rotate-overlay', 'landing-page', 'pause-menu', 'settings-modal', 'quests-modal', 'auth-modal', 'minigame-overlay'];
    for (const id of blockingIds) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) return true;
    }
    const openDialog = document.querySelector?.('dialog[open]');
    if (openDialog) return true;
    return false;
  };

  const resetJoystick = () => {
    joyPointerId = null;
    moveX = 0;
    moveY = 0;
    if (knobEl) {
      knobEl.style.transform = 'translate3d(0px, 0px, 0px)';
    }
    baseEl?.classList.remove('dragging');
  };

  const resetLook = () => {
    lookPointerId = null;
    isLooking = false;
    lookTotalDist = 0;
  };

  const updateJoystickFromClientPoint = (clientX, clientY) => {
    const res = computeJoystickVector(clientX - joyCenterX, clientY - joyCenterY, joyMaxRadius);
    moveX = res.moveX;
    moveY = res.moveY;
    if (knobEl) {
      knobEl.style.transform = `translate3d(${res.clampedX.toFixed(1)}px, ${res.clampedY.toFixed(1)}px, 0)`;
    }
  };

  const applyVisibility = () => {
    const enabled = isTouchJoystickEnabled(settingsManager?.get?.('touchJoystick'));
    syncMobileBodyClass(enabled);
    if (!enabled) resetJoystick();
  };

  applyVisibility();
  const unsubSettings = settingsManager?.onChange?.(() => applyVisibility()) || null;

  // ── 1. Left-Thumb Virtual Walking Joystick (Pointer Capture) ────────────────
  if (baseEl) {
    baseEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (joyPointerId !== null || isOverlayBlocking()) return;
      e.preventDefault();
      e.stopPropagation();

      const rect = baseEl.getBoundingClientRect();
      joyCenterX = rect.left + rect.width / 2;
      joyCenterY = rect.top + rect.height / 2;
      joyMaxRadius = Math.max(26, rect.width * 0.36);
      joyPointerId = e.pointerId;

      try { baseEl.setPointerCapture?.(e.pointerId); } catch (_) {}
      baseEl.classList.add('dragging');
      updateJoystickFromClientPoint(e.clientX, e.clientY);
    });

    baseEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyPointerId) return;
      if (isOverlayBlocking()) {
        resetJoystick();
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      updateJoystickFromClientPoint(e.clientX, e.clientY);
    });

    const onJoyRelease = (e) => {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      e.stopPropagation();
      try {
        if (baseEl.hasPointerCapture?.(e.pointerId)) {
          baseEl.releasePointerCapture?.(e.pointerId);
        }
      } catch (_) {}
      resetJoystick();
    };

    baseEl.addEventListener('pointerup', onJoyRelease);
    baseEl.addEventListener('pointercancel', onJoyRelease);
    baseEl.addEventListener('lostpointercapture', () => {
      if (joyPointerId !== null) resetJoystick();
    });
  }

  // ── 2. Right-Thumb Touch Look + Quick Screen-Tap Interaction on #renderCanvas
  if (canvas) {
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      if (e.pointerId === joyPointerId) return;
      if (lookPointerId !== null || isOverlayBlocking()) return;

      lookPointerId = e.pointerId;
      lookLastX = e.clientX;
      lookLastY = e.clientY;
      lookDownTime = performance.now();
      lookTotalDist = 0;
      isLooking = false;
    });

    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerId !== lookPointerId) return;
      if (isOverlayBlocking()) {
        resetLook();
        return;
      }

      const dx = e.clientX - lookLastX;
      const dy = e.clientY - lookLastY;
      lookLastX = e.clientX;
      lookLastY = e.clientY;
      lookTotalDist += Math.hypot(dx, dy);

      if (!isLooking && lookTotalDist < LOOK_DRAG_THRESHOLD_PX) return;
      isLooking = true;

      if (camera?.rotation) {
        const sens = 5.0 / Math.max(400, camera.angularSensibility || 1600);
        const ySign = camera._invertY ? -1 : 1;
        camera.rotation.y += dx * sens;
        camera.rotation.x = Math.max(-1.3, Math.min(1.3, camera.rotation.x + dy * sens * ySign));
      }
    });

    const onLookEnd = (e, isCancel = false) => {
      if (e.pointerId !== lookPointerId) return;
      const elapsed = performance.now() - lookDownTime;
      const wasTap = !isCancel && !isLooking && lookTotalDist < TAP_MAX_TRAVEL_PX && elapsed < TAP_MAX_DURATION_MS;
      resetLook();

      if (wasTap && !isOverlayBlocking()) {
        interactionManager?.handleScreenTap?.(e.clientX, e.clientY);
      }
    };

    canvas.addEventListener('pointerup', (e) => onLookEnd(e, false));
    canvas.addEventListener('pointercancel', (e) => onLookEnd(e, true));
  }

  const onWindowBlur = () => {
    resetJoystick();
    resetLook();
  };
  window.addEventListener('blur', onWindowBlur);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) onWindowBlur();
  });

  // ── 3. Per-Frame Collision-Safe Walking via Babylon UniversalCamera Direction
  const renderObs = scene?.onBeforeRenderObservable?.add(() => {
    const blocked = isOverlayBlocking() || Boolean(scene._isTransitioningFloor) || Boolean(scene._isPrewarming);
    if (zoneEl) {
      zoneEl.classList.toggle('overlay-hidden', blocked);
    }
    if (blocked) {
      if (moveX !== 0 || moveY !== 0) resetJoystick();
      return;
    }

    if ((moveX === 0 && moveY === 0) || !camera?.cameraDirection) return;

    const yaw = camera.rotation?.y || 0;
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const dt = scene.getEngine?.()?.getDeltaTime?.() || 16.667;
    const step = typeof camera._computeLocalCameraSpeed === 'function'
      ? camera._computeLocalCameraSpeed()
      : (camera.speed || 0.12) * Math.min(2.5, dt / 16.667) * 0.25;

    const worldDx = (fwdX * moveY + rightX * moveX) * step;
    const worldDz = (fwdZ * moveY + rightZ * moveX) * step;
    camera.cameraDirection.x += worldDx;
    camera.cameraDirection.z += worldDz;
  });

  return {
    getVector: () => ({ moveX, moveY }),
    reset: onWindowBlur,
    refreshVisibility: applyVisibility,
    dispose: () => {
      unsubSettings?.();
      window.removeEventListener('blur', onWindowBlur);
      if (renderObs && scene?.onBeforeRenderObservable) {
        scene.onBeforeRenderObservable.remove(renderObs);
      }
    },
  };
}
