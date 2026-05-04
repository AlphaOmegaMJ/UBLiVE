/**
 * bookshelf.js — Places a bookshelf GLB at exact coordinates, no adjustments.
 */

const BOOKSHELF_MODEL = 'metal_bookshelf.glb';

export async function placeBookshelf(scene, parent, x, y, z, name, rotationY = 0) {
  const result = await BABYLON.SceneLoader.ImportMeshAsync(
    '', './assets/models/', BOOKSHELF_MODEL, scene
  );

  const root = result.meshes[0];
  root.parent   = parent;
  root.position = new BABYLON.Vector3(x, y, z);
  root.rotation = new BABYLON.Vector3(0, rotationY, 0);

  result.meshes.forEach(m => {
    m.isPickable      = false;
    m.checkCollisions = true;
  });

  console.log(`[Bookshelf] ${name} placed at (${x}, ${y}, ${z})`);
}
