/**
 * desk.js — Loads the authentic University of Batangas Chief Circulation Desk
 * (chief_circulation_desk.glb) with mahogany body, polished marble counter,
 * ILS terminal, barcode/RFID scanner, date-due stamp, and service bell.
 */

const DESK_MODEL = 'chief_circulation_desk.glb';

export async function initDesk(scene, parent, position, rotationY = Math.PI * 0.5) {
  try {
    const result = await BABYLON.SceneLoader.ImportMeshAsync(
      '', './assets/models/', DESK_MODEL, scene
    );

    const root = result.meshes[0];
    root.name = 'ChiefCirculationDesk';
    if (parent) root.parent = parent;

    const s = 1.0;
    root.scaling = new BABYLON.Vector3(s, s, s);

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

    const deskMeta = {
      type: 'circulation_desk',
      name: 'Circulation & Borrowing Counter',
      prompt: '[E] Borrow Book / Consult Circulation Staff',
      position: new BABYLON.Vector3(posX, posY, posZ),
    };

    result.meshes.forEach(m => {
      m.checkCollisions = true;
      m.receiveShadows  = false;
      m.isPickable      = true;
      m.metadata        = deskMeta;
      if (m.material) {
        m.material.dithering = false;
        if ('ditheringEnabled' in m.material) m.material.ditheringEnabled = false;
        if (m.material.imageProcessingConfiguration) {
          m.material.imageProcessingConfiguration.ditheringEnabled = false;
          m.material.imageProcessingConfiguration.ditheringIntensity = 0;
        }
        if (m.material.transparencyMode !== undefined && (m.material.alpha === undefined || m.material.alpha >= 0.99)) {
          m.material.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_OPAQUE;
        }
        if (m.material.enableSpecularAntiAliasing !== undefined) {
          m.material.enableSpecularAntiAliasing = true;
        }
      }
    });

    // Create front counter interaction zone (non-pickable so it doesn't block clicking the Librarian behind the counter)
    const frontTrigger = BABYLON.MeshBuilder.CreateBox('circDesk_trigger', {
      width: 3.6,
      height: 2.2,
      depth: 2.0,
    }, scene);
    frontTrigger.parent = parent;
    frontTrigger.position = new BABYLON.Vector3(posX + 1.2, posY + 1.1, posZ - 1.2);
    frontTrigger.isVisible = false;
    frontTrigger.isPickable = false;
    frontTrigger.checkCollisions = false;
    frontTrigger.metadata = deskMeta;

    console.log(`[Desk] Chief Circulation Desk loaded at (${posX}, ${posZ})`);
    return root;
  } catch (e) {
    console.warn('[Desk] load failed:', e);
    return null;
  }
}
