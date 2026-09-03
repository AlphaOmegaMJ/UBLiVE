/**
 * desk.js — Loads the original L-shaped librarian desk (l_desk_complete.glb)
 * scaled to proper real-world counter proportions (scale = 1.38).
 */

export async function initDesk(scene, parent, position, rotationY = Math.PI * 0.5) {
  try {
    const result = await BABYLON.SceneLoader.ImportMeshAsync(
      '', './assets/models/', 'l_desk_complete.glb', scene
    );

    const root = result.meshes[0];
    root.name = 'LibrarianDesk';
    if (parent) root.parent = parent;

    // Exact 1.0 scale to match the height of the study tables (0.804m tabletop)
    const s = 1.0;
    root.scaling = new BABYLON.Vector3(-s, s, s);

    // Measure bounding box to ground precisely
    root.computeWorldMatrix(true);
    result.meshes.forEach(m => m.computeWorldMatrix(true));
    const b0 = root.getHierarchyBoundingVectors(true);

    const posX = position ? position.x : -10.0;
    const posY = position ? position.y : 0.0;
    const posZ = position ? position.z : 21.0;

    const meshCX = (b0.min.x + b0.max.x) / 2;
    const meshCZ = (b0.min.z + b0.max.z) / 2;

    root.position.x = posX - meshCX;
    root.position.z = posZ - meshCZ;
    root.position.y = posY - b0.min.y;

    root.rotationQuaternion = null;
    root.rotation = new BABYLON.Vector3(0, rotationY, 0);

    result.meshes.forEach(m => {
      m.checkCollisions = true;
      m.receiveShadows  = true;
      m.isPickable      = true;
    });

    console.log(`[Desk] L-Desk loaded at (${posX}, ${posZ}) with scale ${s}`);
    return root;
  } catch (e) {
    console.warn('[Desk] load failed:', e);
    return null;
  }
}
