import { DISCUSSION_ROOM_1 } from '../layout/roomDefs.js';

/**
 * desk.js - L-shaped librarian desk inside the west glass room.
 * Keep the north glass room clear; that room is the entrance.
 */

/**
 * Place an L-shaped desk at a custom position.
 * @param {BABYLON.Scene} scene
 * @param {BABYLON.TransformNode} parent
 * @param {BABYLON.Vector3} [position] - Optional world position (XZ). Defaults to Discussion Room 1 center.
 * @param {number} [rotationY] - Optional Y rotation in radians. Defaults to Math.PI/2.
 */
export async function initDesk(scene, parent, position, rotationY, scaleOverride) {
  try {
    const result = await BABYLON.SceneLoader.ImportMeshAsync(
      '', './assets/models/', 'l_desk_complete.glb', scene
    );

    const root = result.meshes[0];
    root.parent   = parent;
    root.position = BABYLON.Vector3.Zero();
    root.rotation = new BABYLON.Vector3(0, rotationY ?? Math.PI / 2, 0);

    // Measure raw bounds at origin so we know where the mesh geometry actually is.
    root.computeWorldMatrix(true);
    result.meshes.forEach(m => m.computeWorldMatrix(true));
    const b0 = root.getHierarchyBoundingVectors(true);

    let s;
    if (scaleOverride) {
      s = scaleOverride;
    } else {
      const modelH = b0.max.y - b0.min.y;
      s = modelH > 0 ? 0.875 / modelH : 0.1;
    }
    root.scaling = new BABYLON.Vector3(-s, s, s);

    root.computeWorldMatrix(true);
    result.meshes.forEach(m => m.computeWorldMatrix(true));
    const b1 = root.getHierarchyBoundingVectors(true);

    // Default to Discussion Room 1 center if no position given
    const targetX = position?.x ?? DISCUSSION_ROOM_1.x;
    const targetZ = position?.z ?? DISCUSSION_ROOM_1.z;
    const meshCX  = (b1.min.x + b1.max.x) / 2;
    const meshCZ  = (b1.min.z + b1.max.z) / 2;
    root.position.x = targetX - meshCX;
    root.position.z = targetZ - meshCZ;

    root.computeWorldMatrix(true);
    result.meshes.forEach(m => m.computeWorldMatrix(true));
    const b2 = root.getHierarchyBoundingVectors(true);
    root.position.y -= b2.min.y;

    result.meshes.forEach(m => {
      m.isPickable      = false;
      m.checkCollisions = true;
    });

    console.log('[Desk] placed at', root.position, 'scale', s);
  } catch (e) {
    console.warn('[Desk] load failed:', e);
  }
}
