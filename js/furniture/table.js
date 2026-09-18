/**
 * table.js — Loads the 3x3 table with maroon chairs GLB.
 */

export async function initTable(scene, parent, position, rotationY = 0) {
  try {
    const result = await BABYLON.SceneLoader.ImportMeshAsync(
      '', './assets/models/', 'table_3x3_chairs.glb', scene
    );

    const root = result.meshes[0];
    root.parent = parent;
    root.position = position.clone();
    root.rotation = new BABYLON.Vector3(0, rotationY, 0);

    result.meshes.forEach(m => {
      const name = m.name?.toLowerCase() ?? '';
      if (name.includes('floor') || name.includes('ground')) {
        m.isVisible = false;
        m.checkCollisions = false;
        return;
      }
      m.isPickable = false;
      m.checkCollisions = true;
      m.receiveShadows = false;
      if (m.material) {
        m.material.dithering = false;
        if ('ditheringEnabled' in m.material) m.material.ditheringEnabled = false;
        if (m.material.imageProcessingConfiguration) {
          m.material.imageProcessingConfiguration.ditheringEnabled = false;
          m.material.imageProcessingConfiguration.ditheringIntensity = 0;
        }
        if (m.material.transparencyMode !== undefined) {
          m.material.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_OPAQUE;
        }
        if (m.material.enableSpecularAntiAliasing !== undefined) {
          m.material.enableSpecularAntiAliasing = true;
        }
      }
    });

    console.log('[Table] Maroon chair table placed at', position);
    return root;
  } catch (e) {
    console.warn('[Table] load failed:', e);
  }
}
