/**
 * cyberStation.js — Loads the official University of Batangas E-Library
 * & Digital Commons workstations with authentic Red Monobloc chairs,
 * ID Scanners, OPAC displays, and 3D mounted wall signboard.
 */

export async function placeCyberStationRow(scene, parent, x, y, z, rotationY = 0, name = 'cyber_row') {
  try {
    const result = await BABYLON.SceneLoader.ImportMeshAsync(
      '',
      './assets/models/',
      'cyber_station_v2.glb',
      scene,
      null,
      '.glb'
    );

    const root = result.meshes[0];
    root.name = name;
    if (parent) root.parent = parent;
    root.position = new BABYLON.Vector3(x, y, z);
    root.rotationQuaternion = null;
    root.rotation = new BABYLON.Vector3(0, rotationY, 0);

    root.metadata = {
      type: 'opac_kiosk',
      name: 'E-Library Workstation',
      prompt: '[E] Search OPAC & Academic Databases',
      position: new BABYLON.Vector3(x, 1.0, z),
    };

    result.meshes.forEach(m => {
      m.checkCollisions = true;
      m.receiveShadows = false;
      m.isPickable = true;
      m.metadata = root.metadata;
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

    console.log(`[CyberStation] Placed UB E-Library row "${name}" at (${x}, ${z})`);

    return root;
  } catch (err) {
    console.warn(`[CyberStation] Failed to load cyber_station_v2.glb:`, err);
    return null;
  }
}

export async function placeRoundTableSet(scene, parent, x, y, z, rotationY = 0, name = 'round_table_set') {
  try {
    const result = await BABYLON.SceneLoader.ImportMeshAsync(
      '',
      './assets/models/',
      'round_table_set.glb',
      scene,
      null,
      '.glb'
    );

    const root = result.meshes[0];
    root.name = name;
    if (parent) root.parent = parent;
    root.position = new BABYLON.Vector3(x, y, z);
    root.rotationQuaternion = null;
    root.rotation = new BABYLON.Vector3(0, rotationY, 0);

    result.meshes.forEach(m => {
      m.checkCollisions = true;
      m.receiveShadows = false;
      m.isPickable = true;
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

    console.log(`[RoundTable] Placed Round Table Set with 4 Monobloc Chairs "${name}" at (${x}, ${z})`);
    return root;
  } catch (err) {
    console.warn(`[RoundTable] Failed to load round_table_set.glb:`, err);
    return null;
  }
}

export function initCyberCafeSection(scene, groundFloor) {
  // ─── UNIVERSITY OF BATANGAS DIGITAL COMMONS & E-LIBRARY SECTION ──────────────
  // 1. Complete South Wall Computer Row (12 Academic Workstations with Red Monobloc Chairs)
  // Perfectly spans from the West partition (X = -11.33) to East end (X = -0.53)
  placeCyberStationRow(scene, groundFloor, -9.53, 0, 5.65, Math.PI, 'cyber_wall_1'); // Flush to left corner
  placeCyberStationRow(scene, groundFloor, -5.93, 0, 5.65, Math.PI, 'cyber_wall_2'); // Center row
  placeCyberStationRow(scene, groundFloor, -2.33, 0, 5.65, Math.PI, 'cyber_wall_3'); // Right row

  // 2. Three Round Discussion Tables with 4 Red Monobloc Chairs (Spacious open floor Z = 8.50)
  placeRoundTableSet(scene, groundFloor, -9.53, 0, 8.50, 0,              'round_table_1');
  placeRoundTableSet(scene, groundFloor, -5.93, 0, 8.50, Math.PI / 4,    'round_table_2');
  placeRoundTableSet(scene, groundFloor, -2.33, 0, 8.50, 0,              'round_table_3');

  // ─── 3D MOUNTED WALL SIGNBOARD ──────────────────────────────────────────
  // Centered above the entire 12-PC row at X = -5.93, mounted flush on wall (Z = 5.17)
  const SIGN_W = 9.8;
  const SIGN_H = 1.05;
  const SIGN_X = -5.93;
  const SIGN_Y = 2.35;
  const SIGN_Z = 5.17;

  // 1. 3D Beveled Backing Frame (Dark Maroon & Gold Trim)
  const frameMesh = BABYLON.MeshBuilder.CreateBox('cyber_sign_frame', { width: SIGN_W + 0.12, height: SIGN_H + 0.12, depth: 0.04 }, scene);
  frameMesh.parent = groundFloor;
  frameMesh.position = new BABYLON.Vector3(SIGN_X, SIGN_Y, SIGN_Z - 0.01);
  const frameMat = new BABYLON.StandardMaterial('cyber_sign_frame_mat', scene);
  frameMat.diffuseColor = new BABYLON.Color3(0.50, 0.06, 0.12); // UB Maroon
  frameMat.specularColor = new BABYLON.Color3(0.92, 0.72, 0.15); // Gold shine
  frameMesh.material = frameMat;

  // 2. High-Resolution Display Plane (Facing North into the room)
  const signMesh = BABYLON.MeshBuilder.CreatePlane('cyber_sign_face', { width: SIGN_W, height: SIGN_H }, scene);
  signMesh.parent = groundFloor;
  signMesh.position = new BABYLON.Vector3(SIGN_X, SIGN_Y, SIGN_Z + 0.015);
  signMesh.rotation = new BABYLON.Vector3(0, 0, 0); // Faces North into the room

  const signMat = new BABYLON.StandardMaterial('cyber_sign_mat', scene);
  const tex = new BABYLON.DynamicTexture('cyber_sign_tex', { width: 2048, height: 512 }, scene, false);
  const ctx = tex.getContext();
  
  // Cyber dark gradient with UB Maroon corners
  const grad = ctx.createLinearGradient(0, 0, 2048, 0);
  grad.addColorStop(0, '#5A0814'); // UB Maroon
  grad.addColorStop(0.2, '#0D111A'); // Cyber Black
  grad.addColorStop(0.8, '#0D111A');
  grad.addColorStop(1, '#5A0814');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 2048, 512);

  // Outer Gold Border
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 14;
  ctx.strokeRect(16, 16, 2016, 480);

  // Inner Gold Accent Line
  ctx.strokeStyle = '#FFD54F';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 1984, 448);

  // Main Institution Header
  ctx.fillStyle = '#D4AF37'; // UB Gold
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UNIVERSITY OF BATANGAS • LEARNING RESOURCE CENTER', 1024, 110);

  // Section Name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('DIGITAL COMMONS & E-LIBRARY SECTION', 1024, 215);

  // Subtitle / Resources Available
  ctx.fillStyle = '#64B5F6';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('ONLINE PUBLIC ACCESS CATALOG (OPAC) • GALE E-BOOKS • ACADEMIC DATABASES', 1024, 305);

  // Official UB Library Policy Guidelines
  ctx.fillStyle = '#FFD54F';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('📋 Valid UB ID Required  •  Academic Research Only  •  Strict Silence  •  No Food & Drinks', 1024, 410);

  tex.update();
  signMat.diffuseTexture = tex;
  signMat.emissiveColor = new BABYLON.Color3(0.7, 0.7, 0.7);
  signMat.specularColor = new BABYLON.Color3(0, 0, 0);
  signMesh.material = signMat;
}
