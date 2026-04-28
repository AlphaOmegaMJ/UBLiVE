/**
 * bookDisplay.js — 3D open-book GLB for mini-games.
 *
 * The book lies flat (pages face +Y, exactly as the GLB looks in the editor).
 * showBook() animates:
 *   1. Camera smoothly tilts down to look at the book (like glancing at a desk)
 *   2. Book rises from below and scales up with a slight bounce
 * hideBook() snaps camera back and hides the mesh.
 */

let _root         = null;
let _scene        = null;
let _canvas       = null;
let _baseScale    = 1;
let _savedRotX    = 0;   // saved camera pitch before we tilt it

// How far down the camera tilts to look at the book (radians, positive = down)
const CAM_TILT = 0.5;
// How far in front of the player the book appears (world units)
const BOOK_DIST = 1.8;
// How far below camera level the book sits
const BOOK_Y_OFFSET = -0.85;
// Animation duration in ms (slower for more dramatic effect)
const ANIM_MS = 1500;

export async function initBookDisplay(scene, canvas) {
  _scene  = scene;
  _canvas = canvas;

  try {
    const result = await BABYLON.SceneLoader.ImportMeshAsync(
      '', './assets/models/', 'open-book.glb', scene
    );

    _root = result.meshes[0];
    result.meshes.forEach(m => {
      m.isPickable      = false;
      m.checkCollisions = false;
    });

    // Auto-scale so the widest axis = 1.8 world units (fills view nicely)
    const bounds = _root.getHierarchyBoundingVectors(true);
    const size   = bounds.max.subtract(bounds.min);
    const maxDim = Math.max(size.x, size.y, size.z);
    if (maxDim > 0) _baseScale = 1.8 / maxDim;

    _root.setEnabled(false);
    console.log('[BookDisplay] ready  scale =', _baseScale.toFixed(3));
  } catch (e) {
    console.warn('[BookDisplay] GLB load failed — CSS fallback active:', e);
  }
}

/**
 * Animate the book into view.
 * Camera tilts down; book rises from below and scales up with bounce.
 * Returns Promise<true> when done, or Promise<false> if GLB not available.
 */
export function showBook() {
  return new Promise(resolve => {
    if (!_root || !_scene) { resolve(false); return; }

    const cam = _scene.activeCamera;
    if (!cam) { resolve(false); return; }

    // Lock camera controls so player can't move while book is open
    try { cam.detachControl(); } catch (_) {}

    // Save current camera pitch so we can restore it later
    _savedRotX = cam.rotation ? cam.rotation.x : 0;

    // Forward direction (ignore Y component — keep book on the horizontal plane)
    const fwd = cam.getDirection
      ? cam.getDirection(BABYLON.Axis.Z)
      : BABYLON.Vector3.Forward();
    const fwdFlat = new BABYLON.Vector3(fwd.x, 0, fwd.z);

    // Final book position: in front of and below the camera
    const targetPos = cam.position.clone()
      .addInPlace(fwdFlat.normalize().scale(BOOK_DIST))
      .addInPlace(new BABYLON.Vector3(0, BOOK_Y_OFFSET, 0));

    // Book orientation: pages face UP (+Y), rotated around Y so the
    // spine-edge aligns with the player's view direction.
    const camYaw  = cam.rotation ? cam.rotation.y : 0;
    const targetRot = new BABYLON.Vector3(0, camYaw + Math.PI, 0);

    // Start state — book is below view, scale = 0
    _root.position = targetPos.clone().addInPlace(new BABYLON.Vector3(0, -1.5, 0));
    _root.rotation = targetRot.clone();
    _root.scaling  = new BABYLON.Vector3(0, 0, 0);
    _root.setEnabled(true);

    const startTime  = performance.now();
    const startRotX  = _savedRotX;
    const targetRotX = _savedRotX + CAM_TILT;

    const easeOut     = t => 1 - Math.pow(1 - t, 3);
    const easeInOut   = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const tick = () => {
      const raw = Math.min((performance.now() - startTime) / ANIM_MS, 1);

      // ── Camera: tilt down smoothly ────────────────────────────────────────
      if (cam.rotation) {
        cam.rotation.x = startRotX + (targetRotX - startRotX) * easeInOut(raw);
      }

      // ── Book: rise from below + scale up with overshoot bounce ───────────
      _root.position.y = targetPos.y - 1.5 + 1.5 * easeOut(raw);

      let s;
      if (raw < 0.8) {
        s = easeOut(raw / 0.8) * _baseScale;
      } else {
        // small bounce in the last 20 %
        const t2 = (raw - 0.8) / 0.2;
        s = _baseScale * (1 + Math.sin(t2 * Math.PI) * 0.06);
      }
      _root.scaling = new BABYLON.Vector3(s, s, s);

      if (raw < 1) {
        requestAnimationFrame(tick);
      } else {
        // Snap to exact final state
        _root.position = targetPos.clone();
        _root.rotation = targetRot.clone();
        _root.scaling  = new BABYLON.Vector3(_baseScale, _baseScale, _baseScale);
        if (cam.rotation) cam.rotation.x = targetRotX;
        resolve(true);
      }
    };

    requestAnimationFrame(tick);
  });
}

/** Hide the book and restore camera pitch + movement. */
export function hideBook() {
  if (_root) _root.setEnabled(false);

  if (_scene?.activeCamera) {
    const cam = _scene.activeCamera;
    // Restore pitch
    if (cam.rotation) cam.rotation.x = _savedRotX;
    // Re-attach controls
    if (_canvas) {
      try { cam.attachControl(_canvas, true); } catch (_) {}
    }
  }
}
