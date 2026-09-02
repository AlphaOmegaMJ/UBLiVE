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
const CAM_TILT = 0.58;
// How far in front of the player the book appears (world units)
const BOOK_DIST = 1.72;
// How far below camera level the book sits
const BOOK_Y_OFFSET = -0.76;
// Animation duration in ms (slower for more dramatic effect)
const ANIM_MS = 1400;

let _floatingObserver = null;

function createProceduralOpenBook(scene) {
  const root = new BABYLON.TransformNode('proceduralOpenBookRoot', scene);

  // Materials
  const coverMat = new BABYLON.StandardMaterial('bookCoverMat', scene);
  coverMat.diffuseColor = new BABYLON.Color3(0.14, 0.24, 0.44); // Deep library blue
  coverMat.specularColor = new BABYLON.Color3(0.25, 0.25, 0.25);

  const goldMat = new BABYLON.StandardMaterial('bookGoldMat', scene);
  goldMat.diffuseColor = new BABYLON.Color3(0.88, 0.72, 0.28); // Gold trim
  goldMat.specularColor = new BABYLON.Color3(0.8, 0.7, 0.3);

  const pageMat = new BABYLON.StandardMaterial('bookPageMat', scene);
  pageMat.diffuseColor = new BABYLON.Color3(0.97, 0.95, 0.90); // Warm aged parchment
  pageMat.specularColor = new BABYLON.Color3(0.04, 0.04, 0.04);

  const pageEdgeMat = new BABYLON.StandardMaterial('bookPageEdgeMat', scene);
  pageEdgeMat.diffuseColor = new BABYLON.Color3(0.86, 0.82, 0.72); // Stacked page edges

  const ribbonMat = new BABYLON.StandardMaterial('bookRibbonMat', scene);
  ribbonMat.diffuseColor = new BABYLON.Color3(0.82, 0.15, 0.18); // Crimson bookmark ribbon

  const pageW = 1.18;
  const pageH = 0.08;
  const pageD = 1.52;
  const angle = 0.06; // Gentle open book V-angle

  // Left cover
  const leftCover = BABYLON.MeshBuilder.CreateBox('bookCoverL', { width: pageW + 0.06, height: 0.02, depth: pageD + 0.08 }, scene);
  leftCover.parent = root;
  leftCover.material = coverMat;
  leftCover.position = new BABYLON.Vector3(-(pageW / 2 + 0.03), -0.045, 0);
  leftCover.rotation.z = angle;

  // Right cover
  const rightCover = BABYLON.MeshBuilder.CreateBox('bookCoverR', { width: pageW + 0.06, height: 0.02, depth: pageD + 0.08 }, scene);
  rightCover.parent = root;
  rightCover.material = coverMat;
  rightCover.position = new BABYLON.Vector3(pageW / 2 + 0.03, -0.045, 0);
  rightCover.rotation.z = -angle;

  // Spine
  const spine = BABYLON.MeshBuilder.CreateBox('bookSpine', { width: 0.14, height: 0.03, depth: pageD + 0.08 }, scene);
  spine.parent = root;
  spine.material = coverMat;
  spine.position = new BABYLON.Vector3(0, -0.055, 0);

  // Left page block
  const leftPages = BABYLON.MeshBuilder.CreateBox('bookPagesL', { width: pageW, height: pageH, depth: pageD }, scene);
  leftPages.parent = root;
  leftPages.material = pageMat;
  leftPages.position = new BABYLON.Vector3(-pageW / 2, 0, 0);
  leftPages.rotation.z = angle;

  // Right page block
  const rightPages = BABYLON.MeshBuilder.CreateBox('bookPagesR', { width: pageW, height: pageH, depth: pageD }, scene);
  rightPages.parent = root;
  rightPages.material = pageMat;
  rightPages.position = new BABYLON.Vector3(pageW / 2, 0, 0);
  rightPages.rotation.z = -angle;

  // Bookmark ribbon
  const ribbon = BABYLON.MeshBuilder.CreateBox('bookRibbon', { width: 0.04, height: 0.01, depth: pageD + 0.22 }, scene);
  ribbon.parent = root;
  ribbon.material = ribbonMat;
  ribbon.position = new BABYLON.Vector3(0.04, 0.045, 0.08);
  ribbon.rotation.y = 0.06;

  root.getChildMeshes().forEach(m => {
    m.isPickable = false;
    m.checkCollisions = false;
  });

  return root;
}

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
    console.log('[BookDisplay] 3D GLB ready scale =', _baseScale.toFixed(3));
  } catch (e) {
    console.log('[BookDisplay] Using procedural 3D open book model');
    _root = createProceduralOpenBook(scene);
    _baseScale = 1.0;
    _root.setEnabled(false);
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

        // Continuous gentle floating / hover motion while book is open
        const baseY = targetPos.y;
        let floatTime = 0;
        if (_floatingObserver && _scene) {
          _scene.onBeforeRenderObservable.remove(_floatingObserver);
        }
        _floatingObserver = _scene.onBeforeRenderObservable.add(() => {
          floatTime += 0.035;
          if (_root && _root.isEnabled()) {
            _root.position.y = baseY + Math.sin(floatTime) * 0.02;
            _root.rotation.x = Math.sin(floatTime * 0.7) * 0.015;
          }
        });

        resolve(true);
      }
    };

    requestAnimationFrame(tick);
  });
}

/** Hide the book and restore camera pitch + movement. */
export function hideBook() {
  if (_floatingObserver && _scene) {
    _scene.onBeforeRenderObservable.remove(_floatingObserver);
    _floatingObserver = null;
  }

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
