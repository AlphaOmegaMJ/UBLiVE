/**
 * playerController.js — First-Person Controller
 * Spawns on the outdoor plane west of the building, facing the west entrance door.
 */

import { settingsManager } from '../systems/settingsManager.js?v=11.0';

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

  camera.keysUp    = [87, 38];
  camera.keysDown  = [83, 40];
  camera.keysLeft  = [65, 37];
  camera.keysRight = [68, 39];

  // Apply user-configured settings (FOV, speed, sensitivity, invert-Y)
  settingsManager.applyToCamera(camera);

  camera.attachControl(canvas, true);
  scene.activeCamera = camera;

  // Keep the OS mouse cursor visible at all times (never hide/trap it with Pointer Lock).
  // Visitors rotate the view naturally by clicking and dragging on the canvas, and can
  // click booths, books, librarians, or HUD buttons directly at any time.
  canvas.style.cursor = 'default';
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button === 0) canvas.style.cursor = 'grabbing';
  });
  const resetCursor = () => { canvas.style.cursor = 'default'; };
  window.addEventListener('pointerup', resetCursor);
  window.addEventListener('pointercancel', resetCursor);
  window.addEventListener('blur', resetCursor);

  let lastX = 0, lastY = 0, touching = false;
  canvas.addEventListener('touchstart', e => {
    if (e.touches.length === 1) { lastX = e.touches[0].clientX; lastY = e.touches[0].clientY; touching = true; }
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    if (!touching || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - lastX, dy = e.touches[0].clientY - lastY;
    lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
    const ySign = camera._invertY ? -1 : 1;
    camera.rotation.y += dx * 0.003;
    camera.rotation.x = Math.max(-1.3, Math.min(1.3, camera.rotation.x + (dy * 0.003 * ySign)));
  }, { passive: true });
  canvas.addEventListener('touchend', () => { touching = false; }, { passive: true });

  return camera;
}
