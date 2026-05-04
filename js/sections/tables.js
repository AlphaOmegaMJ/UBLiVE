/**
 * tables.js — 2×4 grid of library tables with chairs.
 * Rows at z=18.21 (south) and z=22.21 (north), columns going east from x=−6.33.
 * Column spacing 3.47 m puts col 3 at x≈4.08, ~3.5 m west of ne_w_glass (x=7.57).
 * Each table has 3 chairs on each side (6 total).
 */

const START_X     = -6.33;
const COL_SPACING =  3.47;
const ROW_Z       = [19.21, 22.21];   // [south row, north row]
const COLS        = 4;

const CHAIR_X_OFFSETS = [-0.5, 0, 0.5];  // 3 chairs per side
const CHAIR_Z_OFFSET  =  0.65;            // distance from table centre to chair row

export async function buildTables(scene, parent) {
  const [tableContainer, chairContainer] = await Promise.all([
    BABYLON.SceneLoader.LoadAssetContainerAsync('./assets/models/', 'table.glb',   scene),
    BABYLON.SceneLoader.LoadAssetContainerAsync('./assets/models/', 'chair.glb',   scene),
  ]);

  for (let row = 0; row < ROW_Z.length; row++) {
    const z = ROW_Z[row];
    for (let col = 0; col < COLS; col++) {
      const x = START_X + col * COL_SPACING;

      const tEntry = tableContainer.instantiateModelsToScene(
        name => `table_r${row}_c${col}_${name}`
      );
      tEntry.rootNodes[0].parent   = parent;
      tEntry.rootNodes[0].position = new BABYLON.Vector3(x, 0, z);

      // South side — chairs face north (toward table)
      for (let i = 0; i < CHAIR_X_OFFSETS.length; i++) {
        const cEntry = chairContainer.instantiateModelsToScene(
          name => `chair_r${row}_c${col}_s${i}_${name}`
        );
        const cRoot = cEntry.rootNodes[0];
        cRoot.parent   = parent;
        cRoot.position = new BABYLON.Vector3(x + CHAIR_X_OFFSETS[i], 0, z - CHAIR_Z_OFFSET);
        cRoot.rotation = new BABYLON.Vector3(0, Math.PI, 0);
      }

      // North side — chairs face south (toward table)
      for (let i = 0; i < CHAIR_X_OFFSETS.length; i++) {
        const cEntry = chairContainer.instantiateModelsToScene(
          name => `chair_r${row}_c${col}_n${i}_${name}`
        );
        const cRoot = cEntry.rootNodes[0];
        cRoot.parent   = parent;
        cRoot.position = new BABYLON.Vector3(x + CHAIR_X_OFFSETS[i], 0, z + CHAIR_Z_OFFSET);
        cRoot.rotation = new BABYLON.Vector3(0, 0, 0);
      }
    }
  }
}
