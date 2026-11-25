/**
 * playerController.js — First-Person Controller
 * Spawns on the outdoor plane west of the building, facing the west entrance door.
 */

import { settingsManager } from '../systems/settingsManager.js?v=12.51';

export function setupPlayerController(scene, canvas) {
  const prev = scene.getCameraByName('previewCam');
  if (prev) prev.dispose();

  const camera = new BABYLON.UniversalCamera(
    'playerCamera',
    new BABYLON.Vector3(-26.0, 1.7, 16.03),
    scene
  );
  camera.setTarget(new BABYLON.Vector3(-17.33, 2.3, 16.03));

  camera.minZ = 0.1;
  camera.maxZ = 100;

  camera.checkCollisions = true;
  camera.applyGravity    = true;
  camera.ellipsoid       = new BABYLON.Vector3(0.4, 0.75, 0.4);

  // WASD is dedicated strictly to walking (W=87, S=83, A=65, D=68)
  camera.keysUp    = [87];
  camera.keysDown  = [83];
  camera.keysLeft  = [65];
  camera.keysRight = [68];

  // Apply user-configured settings (FOV, speed, sensitivity, invert-Y)
  settingsManager.applyToCamera(camera);

  camera.attachControl(canvas, true);
  // Desktop mouse drag remains handled by Babylon's FreeCameraMouseInput,
  // while multi-touch look + tap-to-interact are handled cleanly by mobileControls.js
  // so simultaneous left-thumb joystick walking + right-thumb looking never conflict.
  if (camera.inputs?.attached?.mouse) {
    camera.inputs.attached.mouse.touchEnabled = false;
  }
  if (camera.inputs?.attached?.touch) {
    camera.inputs.remove(camera.inputs.attached.touch);
  }
  scene.activeCamera = camera;

  // Arrow Keys (↑ ↓ ← →) rotate the camera view up/down and side-by-side
  const arrowLook = { up: false, down: false, left: false, right: false };
  const clearArrowLook = () => {
    arrowLook.up = false;
    arrowLook.down = false;
    arrowLook.left = false;
    arrowLook.right = false;
  };

  const isModalOrInputBlockingLook = (target) => {
    const tag = (target?.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
      return true;
    }
    const isVisible = (id) => {
      const el = document.getElementById(id);
      return Boolean(el && !el.classList.contains('hidden'));
    };
    return Boolean(
      isVisible('landing-page') ||
      isVisible('pause-menu') ||
      isVisible('settings-modal') ||
      isVisible('quests-modal') ||
      isVisible('credits-modal') ||
      isVisible('opac-modal') ||
      isVisible('shelf-modal') ||
      document.getElementById('dialogue-overlay') ||
      document.getElementById('minigame-overlay') ||
      document.querySelector('dialog[open]')
    );
  };

  window.addEventListener('keydown', (e) => {
    if (isModalOrInputBlockingLook(e.target)) {
      clearArrowLook();
      return;
    }
    if (e.code === 'ArrowUp' || e.key === 'ArrowUp') {
      arrowLook.up = true;
      e.preventDefault();
    } else if (e.code === 'ArrowDown' || e.key === 'ArrowDown') {
      arrowLook.down = true;
      e.preventDefault();
    } else if (e.code === 'ArrowLeft' || e.key === 'ArrowLeft') {
      arrowLook.left = true;
      e.preventDefault();
    } else if (e.code === 'ArrowRight' || e.key === 'ArrowRight') {
      arrowLook.right = true;
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowUp' || e.key === 'ArrowUp') arrowLook.up = false;
    else if (e.code === 'ArrowDown' || e.key === 'ArrowDown') arrowLook.down = false;
    else if (e.code === 'ArrowLeft' || e.key === 'ArrowLeft') arrowLook.left = false;
    else if (e.code === 'ArrowRight' || e.key === 'ArrowRight') arrowLook.right = false;
  });

  window.addEventListener('blur', clearArrowLook);

  const MAX_PITCH = 1.25; // ~71.6 degrees up/down clamp
  scene.onBeforeRenderObservable.add(() => {
    if (!arrowLook.up && !arrowLook.down && !arrowLook.left && !arrowLook.right) return;
    if (isModalOrInputBlockingLook(document.activeElement)) {
      clearArrowLook();
      return;
    }

    const engine = scene.getEngine();
    const rawDt = engine ? engine.getDeltaTime() / 1000 : 0.016;
    const dt = Math.min(rawDt > 0 ? rawDt : 0.016, 0.05);

    const sensFactor = 1600 / Math.max(400, camera.angularSensibility || 1600);
    const yawSpeed   = 1.85 * sensFactor;
    const pitchSpeed = 1.35 * sensFactor;

    const yawDir = (arrowLook.right ? 1 : 0) - (arrowLook.left ? 1 : 0);
    if (yawDir !== 0) {
      camera.rotation.y += yawDir * yawSpeed * dt;
    }

    const rawPitchDir = (arrowLook.down ? 1 : 0) - (arrowLook.up ? 1 : 0);
    if (rawPitchDir !== 0) {
      const pitchDir = camera._invertY ? -rawPitchDir : rawPitchDir;
      camera.rotation.x = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, camera.rotation.x + pitchDir * pitchSpeed * dt));
    }
  });

  // Keep the OS mouse cursor visible at all times (never hide/trap it with Pointer Lock).
  // Visitors rotate the view naturally by clicking and dragging on the canvas, and can
  // click booths, books, librarians, or HUD buttons directly at any time.
  canvas.style.cursor = 'default';
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button === 0) canvas.style.cursor = 'grabbing';
  });
  const resetCursor = () => { canvas.style.cursor = 'default'; };
  window.addEventListener('pointerup', resetCursor);
  window.addEventListener('pointercancel', resetCursor);
  window.addEventListener('blur', resetCursor);

  return camera;
}
