/**
 * exteriorFacade.js — University of Batangas Learning Resource Center
 * Authentic Exterior Facade Architecture (matching real-life building):
 * - Symmetrical triangular gabled roof pediment with terracotta coping
 * - Upper second-floor clay tile visor supported by decorative corbel brackets
 * - Horizontal band of multi-pane collegiate ribbon windows
 * - Ground-floor continuous Spanish terracotta clay tile canopy
 * - Center gabled entrance portico with exposed steel rafters
 * - Colonnade of dark bronze canopy support columns
 * - Ground-floor framed bulletin boards & notice showcases
 * - UB Maroon concrete wainscoting / retaining foundation steps
 * - Official "LEARNING RESOURCE CENTER" entrance header signage
 */

import { BW, WD, CH, FLOOR_HEIGHT, BD_MAX, WEST_DOOR_Z, WEST_DOOR_W } from './anchors.js';

/**
 * Creates a watertight 3D triangular prism (useful for gabled roof pediments)
 */
function createTriPrism(name, zMin, zMid, zMax, yBase, yPeak, xFront, xBack, scene, mat) {
  const mesh = new BABYLON.Mesh(name, scene);

  // 6 vertices
  const positions = [
    // Front face (xFront)
    xFront, yBase, zMin, // 0
    xFront, yPeak, zMid, // 1
    xFront, yBase, zMax, // 2
    // Back face (xBack)
    xBack,  yBase, zMin, // 3
    xBack,  yPeak, zMid, // 4
    xBack,  yBase, zMax, // 5
  ];

  const indices = [
    // Front triangle (looking from -X towards +X)
    0, 2, 1,
    // Back triangle (looking from +X towards -X)
    3, 4, 5,
    // South slope
    0, 1, 4,   0, 4, 3,
    // North slope
    1, 2, 5,   1, 5, 4,
    // Bottom
    0, 3, 5,   0, 5, 2,
  ];

  const normals = [];
  BABYLON.VertexData.ComputeNormals(positions, indices, normals);

  const vertexData = new BABYLON.VertexData();
  vertexData.positions = positions;
  vertexData.indices   = indices;
  vertexData.normals   = normals;
  vertexData.applyToMesh(mesh);

  if (mat) mesh.material = mat;
  mesh.checkCollisions = true;
  return mesh;
}

export function buildExteriorFacade(scene) {
  const facadeRoot = new BABYLON.TransformNode('ub_library_exterior_facade', scene);

  // ── Coordinates & Dimensional Anchors ──
  const WALL_THICK = 0.40;
  const WALL_INT_X = -BW / 2; // -17.33 (West interior wall face)
  const FACADE_X   = WALL_INT_X - WALL_THICK; // -17.73 (Outer surface of west building wall)
  const Z_MIN      = BD_MAX - WD; // 5.15 (South corner of west wing)
  const Z_MAX      = BD_MAX;      // 29.01 (North corner of west wing)
  const SPAN_Z     = Z_MAX - Z_MIN; // 23.86m total facade width
  const MID_Z      = (Z_MIN + Z_MAX) / 2; // 17.08m
  const DOOR_Z     = WEST_DOOR_Z; // 16.03m (entrance center)
  const DOOR_W     = WEST_DOOR_W; // 2.28m

  const H_GROUND   = CH; // 3.2m
  const H_EAVES    = FLOOR_HEIGHT + CH; // 7.2m (roof eave height)
  const H_RIDGE    = 10.15; // 10.15m (top triangular gable peak)

  // ── Materials ──
  // 1. Warm earthy peach/terracotta stucco wall
  const stuccoMat = new BABYLON.StandardMaterial('facade_stucco_mat', scene);
  stuccoMat.diffuseColor = new BABYLON.Color3(0.76, 0.52, 0.38); // Warm sandy terracotta
  stuccoMat.specularColor = new BABYLON.Color3(0.12, 0.10, 0.08);

  // 2. Spanish clay terracotta roof tiles
  const tileMat = new BABYLON.StandardMaterial('facade_tile_mat', scene);
  tileMat.diffuseColor = new BABYLON.Color3(0.68, 0.22, 0.12); // Rich terracotta red
  tileMat.specularColor = new BABYLON.Color3(0.20, 0.15, 0.12);

  // 3. Dark charcoal / bronze steel for canopy columns, corbels, and frames
  const steelMat = new BABYLON.StandardMaterial('facade_steel_mat', scene);
  steelMat.diffuseColor = new BABYLON.Color3(0.18, 0.17, 0.18);
  steelMat.specularColor = new BABYLON.Color3(0.35, 0.35, 0.38);

  // 4. University of Batangas Maroon for retaining wall, steps, and corbels
  const maroonMat = new BABYLON.StandardMaterial('facade_maroon_mat', scene);
  maroonMat.diffuseColor = new BABYLON.Color3(0.48, 0.06, 0.12); // UB Maroon
  maroonMat.specularColor = new BABYLON.Color3(0.25, 0.15, 0.18);

  // 5. White / cream concrete coping & trim
  const trimMat = new BABYLON.StandardMaterial('facade_trim_mat', scene);
  trimMat.diffuseColor = new BABYLON.Color3(0.92, 0.90, 0.85);
  trimMat.specularColor = new BABYLON.Color3(0.15, 0.15, 0.15);

  // 6. Upper ribbon window glass
  const windowGlassMat = new BABYLON.StandardMaterial('facade_window_glass_mat', scene);
  windowGlassMat.diffuseColor = new BABYLON.Color3(0.10, 0.14, 0.20);
  windowGlassMat.specularColor = new BABYLON.Color3(0.85, 0.88, 0.95);
  windowGlassMat.specularPower = 96;

  // ══════════════════════════════════════════════════════════════════════════
  // 1. SECOND-FLOOR EXTERIOR WALL & TRIANGULAR GABLE PEDIMENT
  // ══════════════════════════════════════════════════════════════════════════
  // Main rectangular upper wall from Y = 3.2m to Y = 7.2m
  const upperWall = BABYLON.MeshBuilder.CreateBox('facade_upper_wall', {
    width: WALL_THICK,
    height: H_EAVES - H_GROUND,
    depth: SPAN_Z,
  }, scene);
  upperWall.parent = facadeRoot;
  upperWall.position = new BABYLON.Vector3(FACADE_X + WALL_THICK / 2, (H_GROUND + H_EAVES) / 2, MID_Z);
  upperWall.material = stuccoMat;
  upperWall.checkCollisions = true;

  // Triangular Gable Pediment from Y = 7.2m to Y = 10.15m
  const gableMesh = createTriPrism(
    'facade_gable_pediment',
    Z_MIN, MID_Z, Z_MAX,
    H_EAVES, H_RIDGE,
    FACADE_X, WALL_INT_X,
    scene, stuccoMat
  );
  gableMesh.parent = facadeRoot;

  // White / cream coping along triangular roof edges
  const slopeLen = Math.hypot(MID_Z - Z_MIN, H_RIDGE - H_EAVES);
  const slopeAng = Math.atan2(H_RIDGE - H_EAVES, MID_Z - Z_MIN);

  // South slope coping
  const copingS = BABYLON.MeshBuilder.CreateBox('facade_coping_south', {
    width: 0.46,
    height: 0.14,
    depth: slopeLen + 0.4,
  }, scene);
  copingS.parent = facadeRoot;
  copingS.position = new BABYLON.Vector3(FACADE_X + 0.10, (H_EAVES + H_RIDGE) / 2 + 0.04, (Z_MIN + MID_Z) / 2);
  copingS.rotation.x = -slopeAng;
  copingS.material = trimMat;

  // North slope coping
  const copingN = BABYLON.MeshBuilder.CreateBox('facade_coping_north', {
    width: 0.46,
    height: 0.14,
    depth: slopeLen + 0.4,
  }, scene);
  copingN.parent = facadeRoot;
  copingN.position = new BABYLON.Vector3(FACADE_X + 0.10, (H_EAVES + H_RIDGE) / 2 + 0.04, (Z_MAX + MID_Z) / 2);
  copingN.rotation.x = slopeAng;
  copingN.material = trimMat;

  // ══════════════════════════════════════════════════════════════════════════
  // 2. UPPER SECOND-FLOOR VISOR & CORBEL BRACKETS
  // ══════════════════════════════════════════════════════════════════════════
  const VISOR_Y     = 6.55;
  const VISOR_SPAN  = 18.2;
  const VISOR_DEPTH = 0.95;
  const VISOR_TILT  = 0.28; // ~16 deg slope

  // Slanted clay-tiled visor roof (sloping down towards courtyard -X)
  const visorRoof = BABYLON.MeshBuilder.CreateBox('facade_upper_visor', {
    width: VISOR_DEPTH,
    height: 0.08,
    depth: VISOR_SPAN,
  }, scene);
  visorRoof.parent = facadeRoot;
  visorRoof.position = new BABYLON.Vector3(
    FACADE_X - (VISOR_DEPTH / 2) * Math.cos(VISOR_TILT),
    VISOR_Y - (VISOR_DEPTH / 2) * Math.sin(VISOR_TILT),
    MID_Z
  );
  visorRoof.rotation.z = VISOR_TILT;
  visorRoof.material = tileMat;

  // Visor roof corrugated rib accents
  for (let rz = -VISOR_SPAN / 2 + 0.4; rz <= VISOR_SPAN / 2 - 0.4; rz += 0.45) {
    const rib = BABYLON.MeshBuilder.CreateCylinder(`visor_rib_${rz.toFixed(1)}`, {
      diameter: 0.07,
      height: VISOR_DEPTH - 0.05,
    }, scene);
    rib.parent = visorRoof;
    rib.rotation.y = Math.PI / 2;
    rib.position = new BABYLON.Vector3(0, 0.04, rz);
    rib.material = tileMat;
  }

  // 8 Decorative Corbel Brackets supporting the upper visor
  const corbelCount = 8;
  const corbelStep  = (VISOR_SPAN - 1.2) / (corbelCount - 1);
  for (let i = 0; i < corbelCount; i++) {
    const cz = (MID_Z - VISOR_SPAN / 2 + 0.6) + i * corbelStep;
    const corbel = BABYLON.MeshBuilder.CreateBox(`facade_corbel_${i}`, {
      width: VISOR_DEPTH * 0.70,
      height: 0.45,
      depth: 0.14,
    }, scene);
    corbel.parent = facadeRoot;
    corbel.position = new BABYLON.Vector3(FACADE_X - (VISOR_DEPTH * 0.70) / 2, VISOR_Y - 0.28, cz);
    corbel.material = maroonMat;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 3. SECOND-FLOOR HORIZONTAL RIBBON WINDOWS
  // ══════════════════════════════════════════════════════════════════════════
  // 5 large multi-pane rectangular windows under the visor
  const WIN_Y      = 5.25;
  const WIN_H      = 1.15;
  const WIN_W      = 2.85;
  const WIN_SPACER = 0.85;
  const WIN_START_Z = MID_Z - 2 * (WIN_W + WIN_SPACER);

  for (let w = 0; w < 5; w++) {
    const wz = WIN_START_Z + w * (WIN_W + WIN_SPACER);

    // Dark window frame
    const winFrame = BABYLON.MeshBuilder.CreateBox(`facade_win_frame_${w}`, {
      width: 0.10,
      height: WIN_H + 0.08,
      depth: WIN_W + 0.08,
    }, scene);
    winFrame.parent = facadeRoot;
    winFrame.position = new BABYLON.Vector3(FACADE_X - 0.04, WIN_Y, wz);
    winFrame.material = steelMat;

    // Glass panel
    const glass = BABYLON.MeshBuilder.CreateBox(`facade_win_glass_${w}`, {
      width: 0.02,
      height: WIN_H,
      depth: WIN_W,
    }, scene);
    glass.parent = facadeRoot;
    glass.position = new BABYLON.Vector3(FACADE_X - 0.02, WIN_Y, wz);
    glass.material = windowGlassMat;

    // Horizontal mullions (3 panes per window)
    for (let p = 1; p <= 2; p++) {
      const pz = wz - WIN_W / 2 + p * (WIN_W / 3);
      const mullion = BABYLON.MeshBuilder.CreateBox(`facade_win_mull_${w}_${p}`, {
        width: 0.08,
        height: WIN_H,
        depth: 0.04,
      }, scene);
      mullion.parent = facadeRoot;
      mullion.position = new BABYLON.Vector3(FACADE_X - 0.05, WIN_Y, pz);
      mullion.material = steelMat;
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 4. CONTINUOUS GROUND-FLOOR SPANISH CLAY TILE CANOPY & GABLED PORTICO
  // ══════════════════════════════════════════════════════════════════════════
  const CANOPY_Y       = 3.45; // Height at building wall
  const CANOPY_OUT     = 2.80; // Extends -2.8m out over walkway
  const CANOPY_DROP    = 0.55; // Slopes down toward courtyard
  const CANOPY_EDGE_X  = FACADE_X - CANOPY_OUT; // -20.53
  const CANOPY_SLOPE   = Math.atan2(CANOPY_DROP, CANOPY_OUT); // ~11 deg slope
  const CANOPY_HYPOT   = Math.hypot(CANOPY_OUT, CANOPY_DROP);

  // Left Canopy Section (South of Entrance Portico)
  const PORTICO_HALF_W = 2.4; // 4.8m wide entrance portico
  const Z_PORT_S = DOOR_Z - PORTICO_HALF_W;
  const Z_PORT_N = DOOR_Z + PORTICO_HALF_W;

  const lenSouth = Z_PORT_S - Z_MIN;
  const canopySouth = BABYLON.MeshBuilder.CreateBox('canopy_south', {
    width: CANOPY_HYPOT,
    height: 0.08,
    depth: lenSouth,
  }, scene);
  canopySouth.parent = facadeRoot;
  canopySouth.position = new BABYLON.Vector3(
    FACADE_X - CANOPY_OUT / 2,
    CANOPY_Y - CANOPY_DROP / 2,
    (Z_MIN + Z_PORT_S) / 2
  );
  canopySouth.rotation.z = CANOPY_SLOPE;
  canopySouth.material = tileMat;

  // Right Canopy Section (North of Entrance Portico)
  const lenNorth = Z_MAX - Z_PORT_N;
  const canopyNorth = BABYLON.MeshBuilder.CreateBox('canopy_north', {
    width: CANOPY_HYPOT,
    height: 0.08,
    depth: lenNorth,
  }, scene);
  canopyNorth.parent = facadeRoot;
  canopyNorth.position = new BABYLON.Vector3(
    FACADE_X - CANOPY_OUT / 2,
    CANOPY_Y - CANOPY_DROP / 2,
    (Z_PORT_N + Z_MAX) / 2
  );
  canopyNorth.rotation.z = CANOPY_SLOPE;
  canopyNorth.material = tileMat;

  // ── GABLED ENTRANCE PORTICO (Triangular Pediment over Entrance) ──
  const PORT_PEAK_Y = CANOPY_Y + 0.95; // 4.40m peak
  const portSlope = Math.atan2(PORT_PEAK_Y - CANOPY_Y, PORTICO_HALF_W);
  const portLen   = Math.hypot(PORTICO_HALF_W, PORT_PEAK_Y - CANOPY_Y);

  // South pitch of portico
  const portSouth = BABYLON.MeshBuilder.CreateBox('portico_pitch_south', {
    width: CANOPY_HYPOT + 0.25,
    height: 0.08,
    depth: portLen + 0.1,
  }, scene);
  portSouth.parent = facadeRoot;
  portSouth.position = new BABYLON.Vector3(
    FACADE_X - CANOPY_OUT / 2 - 0.1,
    (CANOPY_Y + PORT_PEAK_Y) / 2 - CANOPY_DROP / 2,
    DOOR_Z - PORTICO_HALF_W / 2
  );
  portSouth.rotation.z = CANOPY_SLOPE;
  portSouth.rotation.x = -portSlope;
  portSouth.material = tileMat;

  // North pitch of portico
  const portNorth = BABYLON.MeshBuilder.CreateBox('portico_pitch_north', {
    width: CANOPY_HYPOT + 0.25,
    height: 0.08,
    depth: portLen + 0.1,
  }, scene);
  portNorth.parent = facadeRoot;
  portNorth.position = new BABYLON.Vector3(
    FACADE_X - CANOPY_OUT / 2 - 0.1,
    (CANOPY_Y + PORT_PEAK_Y) / 2 - CANOPY_DROP / 2,
    DOOR_Z + PORTICO_HALF_W / 2
  );
  portNorth.rotation.z = CANOPY_SLOPE;
  portNorth.rotation.x = portSlope;
  portNorth.material = tileMat;

  // Front triangular gable face of the portico
  const portFrontTri = createTriPrism(
    'portico_front_tri',
    DOOR_Z - PORTICO_HALF_W, DOOR_Z, DOOR_Z + PORTICO_HALF_W,
    CANOPY_Y - CANOPY_DROP, PORT_PEAK_Y - CANOPY_DROP,
    CANOPY_EDGE_X - 0.16, CANOPY_EDGE_X,
    scene, stuccoMat
  );
  portFrontTri.parent = facadeRoot;

  // Exposed steel truss under the portico gable
  const trussBar1 = BABYLON.MeshBuilder.CreateCylinder('port_truss_1', { diameter: 0.04, height: PORTICO_HALF_W * 2 }, scene);
  trussBar1.parent = facadeRoot;
  trussBar1.position = new BABYLON.Vector3(CANOPY_EDGE_X, CANOPY_Y - CANOPY_DROP + 0.08, DOOR_Z);
  trussBar1.material = steelMat;

  // ── SUPPORT COLUMNS / PILLARS ALONG WALKWAY ──
  const colPositionsZ = [
    Z_MIN + 0.6,
    Z_MIN + 4.2,
    Z_PORT_S - 0.2, // Left of portico
    Z_PORT_N + 0.2, // Right of portico
    Z_MAX - 4.6,
    Z_MAX - 0.6,
  ];

  colPositionsZ.forEach((colZ, idx) => {
    const colH = CANOPY_Y - CANOPY_DROP;
    const col = BABYLON.MeshBuilder.CreateBox(`canopy_col_${idx}`, {
      width: 0.14,
      height: colH,
      depth: 0.14,
    }, scene);
    col.parent = facadeRoot;
    col.position = new BABYLON.Vector3(CANOPY_EDGE_X + 0.08, colH / 2, colZ);
    col.material = steelMat;
    col.checkCollisions = true;

    // Column footing base
    const foot = BABYLON.MeshBuilder.CreateBox(`canopy_foot_${idx}`, {
      width: 0.24,
      height: 0.12,
      depth: 0.24,
    }, scene);
    foot.parent = facadeRoot;
    foot.position = new BABYLON.Vector3(CANOPY_EDGE_X + 0.08, 0.06, colZ);
    foot.material = trimMat;
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 5. OFFICIAL ENTRANCE SIGNBOARD & STEPS
  // ══════════════════════════════════════════════════════════════════════════
  // Entrance Header Signboard directly above the entrance doors
  const signMesh = BABYLON.MeshBuilder.CreatePlane('facade_entrance_sign', {
    width: 3.2,
    height: 0.72,
  }, scene);
  signMesh.parent = facadeRoot;
  signMesh.rotation.y = Math.PI / 2;
  signMesh.position = new BABYLON.Vector3(FACADE_X - 0.04, 2.85, DOOR_Z);

  const signTex = new BABYLON.DynamicTexture('facade_sign_dt', { width: 1024, height: 256 }, scene, true);
  const sCtx = signTex.getContext();
  sCtx.fillStyle = '#26060c'; // Deep UB Maroon
  sCtx.fillRect(0, 0, 1024, 256);
  sCtx.strokeStyle = '#e6be58'; // Gold border
  sCtx.lineWidth = 8;
  sCtx.strokeRect(6, 6, 1012, 244);

  sCtx.fillStyle = '#ffd700';
  sCtx.font = 'bold 36px serif';
  sCtx.textAlign = 'center';
  sCtx.fillText('UNIVERSITY OF BATANGAS', 512, 68);

  sCtx.fillStyle = '#ffffff';
  sCtx.font = 'bold 44px sans-serif';
  sCtx.fillText('LEARNING RESOURCE CENTER', 512, 135);

  sCtx.fillStyle = '#ffd97d';
  sCtx.font = '600 24px sans-serif';
  sCtx.fillText('ACADEMIC & VIRTUAL REALITY LIBRARY', 512, 195);
  signTex.update();

  const entranceSignMat = new BABYLON.StandardMaterial('facade_entrance_sign_mat', scene);
  entranceSignMat.diffuseTexture = signTex;
  entranceSignMat.emissiveTexture = signTex;
  entranceSignMat.backFaceCulling = false;
  signMesh.material = entranceSignMat;

  // Entrance Concrete Steps leading from courtyard up to entrance floor
  const stepCount = 3;
  const stepH = 0.08;
  const stepW = 0.55;
  for (let s = 0; s < stepCount; s++) {
    const stepD = DOOR_W + 1.6 - s * 0.15;
    const currentH = (stepCount - s) * stepH;
    const step = BABYLON.MeshBuilder.CreateBox(`facade_step_${s}`, {
      width: stepW,
      height: currentH,
      depth: stepD,
    }, scene);
    step.parent = facadeRoot;
    step.position = new BABYLON.Vector3(
      FACADE_X - (s + 0.5) * stepW,
      currentH / 2,
      DOOR_Z
    );
    step.material = trimMat;
    step.checkCollisions = true;

    // Step front riser painted with UB Maroon accent
    const riser = BABYLON.MeshBuilder.CreateBox(`facade_step_riser_${s}`, {
      width: 0.02,
      height: currentH,
      depth: stepD,
    }, scene);
    riser.parent = facadeRoot;
    riser.position = new BABYLON.Vector3(
      FACADE_X - (s + 1) * stepW,
      currentH / 2,
      DOOR_Z
    );
    riser.material = maroonMat;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 6. GROUND-FLOOR FRAMED BULLETIN BOARDS & NOTICE SHOWCASES
  // ══════════════════════════════════════════════════════════════════════════
  // Right Wing Notice Showcases (North of Entrance, Z > DOOR_Z + 1.8)
  const boardSpecsRight = [
    { z: DOOR_Z + 2.4, w: 2.2, h: 1.35, title: 'LIBRARY HOURS & GUIDELINES' },
    { z: DOOR_Z + 5.2, w: 2.4, h: 1.35, title: 'LRC SECTION DIRECTORY' },
    { z: DOOR_Z + 8.2, w: 2.2, h: 1.35, title: 'STUDENT RESEARCH NOTICES' },
  ];

  boardSpecsRight.forEach((spec, bIdx) => {
    // Outer Frame
    const frame = BABYLON.MeshBuilder.CreateBox(`board_frame_r_${bIdx}`, {
      width: 0.08,
      height: spec.h + 0.08,
      depth: spec.w + 0.08,
    }, scene);
    frame.parent = facadeRoot;
    frame.position = new BABYLON.Vector3(FACADE_X - 0.04, 1.75, spec.z);
    frame.material = steelMat;

    // Board Surface
    const board = BABYLON.MeshBuilder.CreatePlane(`board_plane_r_${bIdx}`, {
      width: spec.w,
      height: spec.h,
    }, scene);
    board.parent = facadeRoot;
    board.rotation.y = Math.PI / 2;
    board.position = new BABYLON.Vector3(FACADE_X - 0.06, 1.75, spec.z);

    const bTex = new BABYLON.DynamicTexture(`board_dt_r_${bIdx}`, { width: 512, height: 320 }, scene, true);
    const bCtx = bTex.getContext();
    bCtx.fillStyle = '#f8f8fa'; // White bulletin background
    bCtx.fillRect(0, 0, 512, 320);

    bCtx.fillStyle = '#5c0f1c'; // Maroon header banner
    bCtx.fillRect(0, 0, 512, 54);

    bCtx.fillStyle = '#ffffff';
    bCtx.font = 'bold 20px sans-serif';
    bCtx.textAlign = 'center';
    bCtx.fillText(spec.title, 256, 35);

    // Bullet points
    bCtx.fillStyle = '#222222';
    bCtx.font = '15px sans-serif';
    bCtx.textAlign = 'left';
    if (bIdx === 0) {
      bCtx.fillText('• Mon-Fri: 7:00 AM – 7:00 PM', 24, 100);
      bCtx.fillText('• Sat-Sun: 8:00 AM – 5:00 PM', 24, 135);
      bCtx.fillText('• Silence must be observed at all times', 24, 175);
      bCtx.fillText('• Present valid UB ID when borrowing', 24, 215);
      bCtx.fillText('• No food or drinks inside the stacks', 24, 255);
    } else if (bIdx === 1) {
      bCtx.fillText('• Ground Floor: Circulation, OPAC, Stacks', 24, 100);
      bCtx.fillText('• Ground Floor: E-Library & Digital Commons', 24, 135);
      bCtx.fillText('• Ground Floor: Discussion Rooms 1 & 2', 24, 175);
      bCtx.fillText('• Second Floor: Filipiniana & Rare Books', 24, 215);
      bCtx.fillText('• Second Floor: Theses & Capstone Archives', 24, 255);
    } else {
      bCtx.fillText('• Gale E-Books Access Available', 24, 100);
      bCtx.fillText('• Capstone & Thesis Defense Schedules', 24, 135);
      bCtx.fillText('• Ask a Librarian / Scan & Deliver', 24, 175);
      bCtx.fillText('• University of Batangas CICT Research', 24, 215);
      bCtx.fillText('• Visit ublive.ub.edu.ph for digital copy', 24, 255);
    }
    bTex.update();

    const bMat = new BABYLON.StandardMaterial(`board_mat_r_${bIdx}`, scene);
    bMat.diffuseTexture = bTex;
    bMat.backFaceCulling = false;
    board.material = bMat;
  });

  // Left Wing Notice Display (South of Entrance)
  const leftBoard = BABYLON.MeshBuilder.CreatePlane('facade_left_poster_wall', {
    width: 3.4,
    height: 1.4,
  }, scene);
  leftBoard.parent = facadeRoot;
  leftBoard.rotation.y = Math.PI / 2;
  leftBoard.position = new BABYLON.Vector3(FACADE_X - 0.05, 1.75, DOOR_Z - 3.8);

  const lbTex = new BABYLON.DynamicTexture('facade_left_dt', { width: 768, height: 320 }, scene, true);
  const lbCtx = lbTex.getContext();
  lbCtx.fillStyle = '#f5f0e8';
  lbCtx.fillRect(0, 0, 768, 320);

  lbCtx.fillStyle = '#6b1426';
  lbCtx.fillRect(0, 0, 768, 54);

  lbCtx.fillStyle = '#ffd700';
  lbCtx.font = 'bold 22px serif';
  lbCtx.textAlign = 'center';
  lbCtx.fillText('CAMPUS BULLETIN & STUDENT ANNOUNCEMENTS', 384, 36);

  const memos = [
    { x: 30,  color: '#e8f0fe', title: 'UB ACADEMIC CALENDAR 2025-2026' },
    { x: 275, color: '#fef7e0', title: 'UBLiVE VIRTUAL LIBRARY ORIENTATION' },
    { x: 520, color: '#e6f4ea', title: 'COLLEGE OF ICT CAPSTONE GUIDELINES' },
  ];
  memos.forEach(m => {
    lbCtx.fillStyle = m.color;
    lbCtx.strokeStyle = '#b0b8c8';
    lbCtx.lineWidth = 2;
    lbCtx.fillRect(m.x, 75, 218, 220);
    lbCtx.strokeRect(m.x, 75, 218, 220);

    lbCtx.fillStyle = '#1c2230';
    lbCtx.font = 'bold 12px sans-serif';
    lbCtx.textAlign = 'center';
    lbCtx.fillText(m.title, m.x + 109, 105);

    lbCtx.fillStyle = '#555555';
    lbCtx.font = '11px sans-serif';
    lbCtx.fillText('Official Memo from', m.x + 109, 135);
    lbCtx.fillText('Office of Student Affairs', m.x + 109, 155);
    lbCtx.fillText('& Library Administration', m.x + 109, 175);
    lbCtx.fillText('Batangas City Campus', m.x + 109, 210);
  });
  lbTex.update();

  const lbMat = new BABYLON.StandardMaterial('facade_left_poster_mat', scene);
  lbMat.diffuseTexture = lbTex;
  lbMat.backFaceCulling = false;
  leftBoard.material = lbMat;

  // ══════════════════════════════════════════════════════════════════════════
  // 7. UB RED/MAROON CONCRETE WAINSCOTING & COURTYARD BENCH BARRIER
  // ══════════════════════════════════════════════════════════════════════════
  // Raised red concrete retaining barrier matching the photo
  const barrierLen = 6.2;
  const barrierH   = 0.95;
  const barrier = BABYLON.MeshBuilder.CreateBox('facade_red_barrier', {
    width: 0.38,
    height: barrierH,
    depth: barrierLen,
  }, scene);
  barrier.parent = facadeRoot;
  barrier.position = new BABYLON.Vector3(
    CANOPY_EDGE_X + 0.15,
    barrierH / 2,
    Z_MIN + barrierLen / 2 + 0.4
  );
  barrier.material = maroonMat;
  barrier.checkCollisions = true;

  // White coping cap on top of barrier
  const barrierCap = BABYLON.MeshBuilder.CreateBox('facade_barrier_cap', {
    width: 0.46,
    height: 0.08,
    depth: barrierLen + 0.1,
  }, scene);
  barrierCap.parent = facadeRoot;
  barrierCap.position = new BABYLON.Vector3(
    CANOPY_EDGE_X + 0.15,
    barrierH + 0.04,
    Z_MIN + barrierLen / 2 + 0.4
  );
  barrierCap.material = trimMat;

  // ══════════════════════════════════════════════════════════════════════════
  // 8. PAVED COURTYARD & WALKWAY REFINEMENT
  // ══════════════════════════════════════════════════════════════════════════
  const verandaW = CANOPY_OUT + 0.6; // 3.40m
  const veranda = BABYLON.MeshBuilder.CreateBox('facade_veranda_pavement', {
    width: verandaW,
    height: 0.12,
    depth: SPAN_Z + 1.2,
  }, scene);
  veranda.parent = facadeRoot;
  veranda.position = new BABYLON.Vector3(FACADE_X - verandaW / 2 + 0.2, 0.06, MID_Z);

  const verandaMat = new BABYLON.StandardMaterial('facade_veranda_mat', scene);
  verandaMat.diffuseColor = new BABYLON.Color3(0.88, 0.85, 0.80);
  verandaMat.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
  veranda.material = verandaMat;
  veranda.checkCollisions = true;
  veranda.receiveShadows = true;

  console.log('[Facade] Built authentic University of Batangas LRC exterior facade.');
  return facadeRoot;
}
