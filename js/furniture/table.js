/**
 * table.js — Loads the 3x3 table with chairs GLB.
 */

export async function initTable(scene, parent, position, rotationY = 0) {
  try {
    const result = await BABYLON.SceneLoader.ImportMeshAsync(
      '', './assets/models/', 'table_3x3_chairs.glb', scene
    );

    const root = result.meshes[0];
    root.parent   = parent;
    root.rotation = new BABYLON.Vector3(0, rotationY, 0);

    root.computeWorldMatrix(true);
    result.meshes.forEach(m => m.computeWorldMatrix(true));
    const b0 = root.getHierarchyBoundingVectors(true);

    const modelH = b0.max.y - b0.min.y;
    const s = modelH > 0 ? 0.875 / modelH : 1;
    root.scaling = new BABYLON.Vector3(s, s, s);

    root.computeWorldMatrix(true);
    result.meshes.forEach(m => m.computeWorldMatrix(true));
    const b1 = root.getHierarchyBoundingVectors(true);

    const meshCX = (b1.min.x + b1.max.x) / 2;
    const meshCZ = (b1.min.z + b1.max.z) / 2;
    root.position.x = position.x - meshCX;
    root.position.z = position.z - meshCZ;

    root.computeWorldMatrix(true);
    result.meshes.forEach(m => m.computeWorldMatrix(true));
    const b2 = root.getHierarchyBoundingVectors(true);
    root.position.y -= b2.min.y;

    result.meshes.forEach(m => {
      const name = m.name?.toLowerCase() ?? '';
      if (name.includes('floor') || name.includes('ground')) {
        m.isVisible = false;
        return;
      }
      m.isPickable      = false;
      m.checkCollisions = false;
    });

    console.log('[Table] placed at', root.position);
  } catch (e) {
    console.warn('[Table] load failed:', e);
  }
}
