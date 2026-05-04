/**
 * librarian.js — Loads all librarian GLBs and places them in the scene.
 * All three are interactive; the nearest one responds to [E].
 */

const TARGET_HEIGHT = 1.75; // metres

const NPCS = [
  { file: 'librarian.glb',         name: 'Mrs. Paulita A. Javier', x: -8.0, z: 16.0, ry: -Math.PI / 2 },
  { file: 'librarian_female2.glb', name: 'Ms. Honey Grace D. Magpantay', x:  2.0, z: 22.0, ry:  Math.PI    },
  { file: 'librarian_male.glb',    name: 'Mr. Aguido B. Ebreo',         x:  0.0, z: 10.0, ry:  Math.PI / 2 },
];

async function loadNPC(scene, groundFloor, cfg) {
  const result = await BABYLON.SceneLoader.ImportMeshAsync(
    '', './assets/models/', cfg.file, scene
  );

  const root = result.meshes[0];
  root.parent   = groundFloor;
  root.position = new BABYLON.Vector3(cfg.x, 0, cfg.z);
  root.rotation = new BABYLON.Vector3(0, cfg.ry, 0);

  // Force world matrices before measuring
  root.computeWorldMatrix(true);
  result.meshes.forEach(m => m.computeWorldMatrix(true));

  const bounds = root.getHierarchyBoundingVectors(true);
  const modelH = bounds.max.y - bounds.min.y;
  const s = modelH > 0 ? TARGET_HEIGHT / modelH : 0.01;
  root.scaling = new BABYLON.Vector3(s, s, s);

  // Snap feet to floor — handles both floating and underground
  root.computeWorldMatrix(true);
  result.meshes.forEach(m => m.computeWorldMatrix(true));
  const b2 = root.getHierarchyBoundingVectors(true);
  root.position.y -= b2.min.y;

  result.meshes.forEach(m => {
    m.metadata        = { type: 'npc' };
    m.isPickable      = true;
    m.checkCollisions = false;
  });

  console.log(`[Librarian] ${cfg.name} loaded at (${cfg.x}, ${cfg.z})`);
  return { root, name: cfg.name };
}

export async function initLibrarian(scene, groundFloor) {
  try {
    const npcs = await Promise.all(NPCS.map(cfg => loadNPC(scene, groundFloor, cfg)));
    return npcs;
  } catch (e) {
    console.warn('[Librarian] load failed:', e);
    return [];
  }
}
