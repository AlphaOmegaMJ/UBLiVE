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
    const blockingIds = ['landing-page', 'pause-menu', 'settings-modal', 'quests-modal', 'auth-modal', 'minigame-overlay'];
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
