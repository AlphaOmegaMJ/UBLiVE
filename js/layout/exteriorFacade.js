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

/**
 * Generates an authentic Spanish clay tile / "bubong" roof texture with
 * thin brick-like overlapping tiles, individual clay color variations,
 * mortar joints, and 3D shingle drop shadows.
 */
function createRoofTileTexture(scene, name = 'bubong_tile_dt', uRepeat = 1, vRepeat = 1) {
  const width = 1024;
  const height = 1024;
  const tex = new BABYLON.DynamicTexture(name, { width, height }, scene, true);
  const ctx = tex.getContext();

  // Dark terracotta mortar bed
  ctx.fillStyle = '#381008';
  ctx.fillRect(0, 0, width, height);

  // 32 courses along U (slope) x 16 tiles along V (span) -> 2:1 thin brick-like ratio
  const courses = 32;
  const tilesPerCourse = 16;
  const courseW = width / courses;         // 32px per course along slope (U)
  const tileL   = height / tilesPerCourse; // 64px per tile along span (V)

  const clayPalette = [
    '#a8381d', // Classic warm terracotta
    '#b84223', // Burnt orange clay
    '#932c14', // Deep antique brick red
    '#c24f28', // Sunlit Spanish tile
    '#9c3218', // Rich clay red
    '#ad3e20', // Traditional tile red
    '#89240e', // Dark kiln-fired red
    '#ba4725', // Warm terracotta red
  ];

  for (let c = 0; c < courses; c++) {
    const x = c * courseW;
    const isStaggered = (c % 2 === 1);
    const offsetY = isStaggered ? tileL / 2 : 0;

    for (let t = -1; t <= tilesPerCourse + 1; t++) {
      const y = t * tileL + offsetY;

      // Seeded organic color selection
      const colorIdx = Math.abs((c * 19 + t * 31 + 11) % clayPalette.length);
      const baseColor = clayPalette[colorIdx];

      // Gaps between tiles (mortar joints)
      const mortarX = 2; // 2px gap along slope
      const mortarY = 3; // 3px gap along horizontal span
      const drawW = courseW - mortarX * 2;
      const drawH = tileL - mortarY * 2;

      // 3D cylindrical / barrel shingle shading gradient across the tile
      const grad = ctx.createLinearGradient(x + mortarX, y + mortarY, x + mortarX + drawW, y + mortarY);
      grad.addColorStop(0, '#df7451');     // Sunlit top edge of tile
      grad.addColorStop(0.18, baseColor);  // Main tile body
      grad.addColorStop(0.82, baseColor);  // Main tile body
      grad.addColorStop(1, '#5c170a');     // Deep bottom overlap drop shadow

      ctx.fillStyle = grad;
      ctx.fillRect(x + mortarX, y + mortarY, drawW, drawH);

      // Subtle horizontal barrel-curve flute / groove across the center of each tile
      const centerFlute = ctx.createLinearGradient(x + mortarX, y + mortarY, x + mortarX, y + mortarY + drawH);
      centerFlute.addColorStop(0, 'rgba(0,0,0,0.18)');
      centerFlute.addColorStop(0.5, 'rgba(255,255,255,0.10)');
      centerFlute.addColorStop(1, 'rgba(0,0,0,0.22)');
      ctx.fillStyle = centerFlute;
      ctx.fillRect(x + mortarX, y + mortarY, drawW, drawH);

      // Sunlit top ridge highlight (left edge in U = top of slope)
      ctx.fillStyle = 'rgba(255, 215, 185, 0.45)';
      ctx.fillRect(x + mortarX, y + mortarY, 2, drawH);

      // Side bevel highlight
      ctx.fillStyle = 'rgba(255, 195, 165, 0.25)';
      ctx.fillRect(x + mortarX, y + mortarY, drawW, 1);

      // Bottom overlap drop shadow onto next course (right edge in U = lower slope)
      ctx.fillStyle = 'rgba(25, 6, 3, 0.70)';
      ctx.fillRect(x + mortarX + drawW - 3, y + mortarY, 3, drawH);
    }
  }

  tex.update();
  tex.uScale = uRepeat;
  tex.vScale = vRepeat;
  tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
  tex.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
  return tex;
}

/**
 * Creates an alpha-tested scalloped clay tile trim texture for the front eave of the canopy
 */
function createScallopedEaveTexture(scene, name = 'scallop_eave_dt', repeatCount = 8) {
  const width = 1024;
  const height = 128;
  const tex = new BABYLON.DynamicTexture(name, { width, height }, scene, true);
  const ctx = tex.getContext();

  ctx.clearRect(0, 0, width, height);

  // Repeating semicircular scalloped tile ends hanging down
  const scallops = 32;
  const scW = width / scallops;
  const radius = scW / 2;

  for (let s = 0; s < scallops; s++) {
    const cx = s * scW + radius;
    const cy = 20;

    // Outer clay tile scallop
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI);
    ctx.closePath();

    const grad = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
    grad.addColorStop(0, '#b84223');
    grad.addColorStop(0.7, '#942d13');
    grad.addColorStop(1, '#541508');
    ctx.fillStyle = grad;
    ctx.fill();

    // Dark interior shadow representing the hollow under the barrel tile
    ctx.beginPath();
    ctx.arc(cx, cy + 4, radius * 0.65, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = '#220804';
    ctx.fill();

    // Highlight on lower curved rim
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = 'rgba(255, 210, 180, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  tex.update();
  tex.hasAlpha = true;
  tex.uScale = repeatCount;
  tex.vScale = 1;
  tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
  return tex;
}

/**
 * Builds a continuous row of stadium-style gang seating (molded plastic bucket seats
 * on steel support beams and floor stanchions, matching football stadium / arena waiting chairs)
 */
function buildStadiumSeatingRow(name, scene, parent, startZ, endZ, wallX, count, plasticMat, steelMat) {
  const rowRoot = new BABYLON.TransformNode(name, scene);
  rowRoot.parent = parent;

  const rowLen  = Math.abs(endZ - startZ);
  const midZ    = (startZ + endZ) / 2;
  const spacing = rowLen / count;

  // 1. Heavy-duty horizontal steel mounting beam running under all seats
  const beam = BABYLON.MeshBuilder.CreateBox(`${name}_beam`, {
    width: 0.05,
    height: 0.05,
    depth: rowLen,
  }, scene);
  beam.parent = rowRoot;
  beam.position = new BABYLON.Vector3(wallX - 0.26, 0.36, midZ);
  beam.material = steelMat;
  beam.checkCollisions = true;

  // 2. Floor stanchion legs every ~1.8m
  const legCount = Math.max(2, Math.round(rowLen / 1.8) + 1);
  const legStep  = rowLen / (legCount - 1);
  for (let l = 0; l < legCount; l++) {
    const lz = startZ + l * legStep;

    // Vertical leg post
    const leg = BABYLON.MeshBuilder.CreateCylinder(`${name}_leg_${l}`, {
      diameter: 0.045,
      height: 0.36,
    }, scene);
    leg.parent = rowRoot;
    leg.position = new BABYLON.Vector3(wallX - 0.26, 0.18, lz);
    leg.material = steelMat;
    leg.checkCollisions = true;

    // Floor base anchor plate
    const base = BABYLON.MeshBuilder.CreateBox(`${name}_base_${l}`, {
      width: 0.18,
      height: 0.02,
      depth: 0.18,
    }, scene);
    base.parent = rowRoot;
    base.position = new BABYLON.Vector3(wallX - 0.26, 0.01, lz);
    base.material = steelMat;
  }

  // 3. Individual stadium bucket chairs
  for (let i = 0; i < count; i++) {
    const cz = startZ + (i + 0.5) * spacing;
    const seatW = Math.min(0.44, spacing - 0.04); // Seat width

    // A. Ergonomic contoured seat pan
    const pan = BABYLON.MeshBuilder.CreateBox(`${name}_pan_${i}`, {
      width: 0.40,
      height: 0.04,
      depth: seatW,
    }, scene);
    pan.parent = rowRoot;
    pan.position = new BABYLON.Vector3(wallX - 0.28, 0.42, cz);
    pan.rotation.z = -0.06; // Slight ergonomic tilt back
    pan.material = plasticMat;
    pan.checkCollisions = true;

    // Front rolled lip of bucket seat
    const frontLip = BABYLON.MeshBuilder.CreateCylinder(`${name}_lip_${i}`, {
      diameter: 0.05,
      height: seatW,
    }, scene);
    frontLip.parent = rowRoot;
    frontLip.rotation.x = Math.PI / 2;
    frontLip.position = new BABYLON.Vector3(wallX - 0.48, 0.43, cz);
    frontLip.material = plasticMat;

    // B. Contoured stadium backrest
    const back = BABYLON.MeshBuilder.CreateBox(`${name}_back_${i}`, {
      width: 0.035,
      height: 0.36,
      depth: seatW * 0.95,
    }, scene);
    back.parent = rowRoot;
    back.position = new BABYLON.Vector3(wallX - 0.13, 0.62, cz);
    back.rotation.z = -0.14; // Recline angle (~8 degrees)
    back.material = plasticMat;
    back.checkCollisions = true;

    // Top rounded crest of backrest
    const crest = BABYLON.MeshBuilder.CreateCylinder(`${name}_crest_${i}`, {
      diameter: 0.04,
      height: seatW * 0.95,
    }, scene);
    crest.parent = rowRoot;
    crest.rotation.x = Math.PI / 2;
    crest.position = new BABYLON.Vector3(wallX - 0.10, 0.80, cz);
    crest.material = plasticMat;

    // C. Steel seat-to-beam mounting bracket
    const bracket = BABYLON.MeshBuilder.CreateBox(`${name}_brk_${i}`, {
      width: 0.20,
      height: 0.03,
      depth: 0.04,
    }, scene);
    bracket.parent = rowRoot;
    bracket.position = new BABYLON.Vector3(wallX - 0.26, 0.38, cz);
    bracket.material = steelMat;
  }

  return rowRoot;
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

  // 2. Authentic Spanish clay terracotta roof tiles ("bubong" with thin brick-like tiles)
  // Create distinct live dynamic textures for each roof element (never call .clone() on DynamicTexture)
  const canopyTileTex = createRoofTileTexture(scene, 'facade_bubong_canopy_dt', 1.0, 3.0);
  const bubongCanopyMat = new BABYLON.StandardMaterial('facade_bubong_canopy_mat', scene);
  bubongCanopyMat.diffuseTexture = canopyTileTex;
  bubongCanopyMat.specularColor = new BABYLON.Color3(0.18, 0.12, 0.10);
  bubongCanopyMat.specularPower = 32;
  bubongCanopyMat.backFaceCulling = false;

  const visorTileTex = createRoofTileTexture(scene, 'facade_bubong_visor_dt', 0.5, 5.0);
  const bubongVisorMat = new BABYLON.StandardMaterial('facade_bubong_visor_mat', scene);
  bubongVisorMat.diffuseTexture = visorTileTex;
  bubongVisorMat.specularColor = new BABYLON.Color3(0.18, 0.12, 0.10);
  bubongVisorMat.specularPower = 32;
  bubongVisorMat.backFaceCulling = false;

  const porticoTileTex = createRoofTileTexture(scene, 'facade_bubong_portico_dt', 1.0, 1.2);
  const bubongPorticoMat = new BABYLON.StandardMaterial('facade_bubong_portico_mat', scene);
  bubongPorticoMat.diffuseTexture = porticoTileTex;
  bubongPorticoMat.specularColor = new BABYLON.Color3(0.18, 0.12, 0.10);
  bubongPorticoMat.specularPower = 32;
  bubongPorticoMat.backFaceCulling = false;

  const mainRoofTex = createRoofTileTexture(scene, 'facade_bubong_main_dt', 2.0, 4.0);
  const bubongMainRoofMat = new BABYLON.StandardMaterial('facade_bubong_main_mat', scene);
  bubongMainRoofMat.diffuseTexture = mainRoofTex;
  bubongMainRoofMat.specularColor = new BABYLON.Color3(0.18, 0.12, 0.10);
  bubongMainRoofMat.specularPower = 32;
  bubongMainRoofMat.backFaceCulling = false;

  // Scalloped clay tile eave trim material (wavy clay tile ends hanging down)
  const eaveTex = createScallopedEaveTexture(scene, 'facade_scallop_dt', 8);
  const eaveTrimMat = new BABYLON.StandardMaterial('facade_eave_trim_mat', scene);
  eaveTrimMat.diffuseTexture = eaveTex;
  eaveTrimMat.useAlphaFromDiffuseTexture = true;
  eaveTrimMat.backFaceCulling = false;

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

  // 7. Football stadium gang chairs (deep navy blue molded HDPE plastic with clean satin sheen)
  const stadiumBlueMat = new BABYLON.StandardMaterial('facade_stadium_seat_mat', scene);
  stadiumBlueMat.diffuseColor  = new BABYLON.Color3(0.09, 0.15, 0.26); // Deep stadium navy blue
  stadiumBlueMat.specularColor = new BABYLON.Color3(0.08, 0.10, 0.14); // Clean subtle satin sheen
  stadiumBlueMat.specularPower = 32;
  stadiumBlueMat.dithering = false;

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
  const copingH  = 0.12;
  const nY = (copingH / 2 + 0.01) * Math.cos(slopeAng);
  const nZ = (copingH / 2 + 0.01) * Math.sin(slopeAng);

  // South slope coping (sits cleanly atop the triangular pediment edge)
  const copingS = BABYLON.MeshBuilder.CreateBox('facade_coping_south', {
    width: WALL_THICK + 0.06,
    height: copingH,
    depth: slopeLen,
  }, scene);
  copingS.parent = facadeRoot;
  copingS.position = new BABYLON.Vector3(
    FACADE_X + WALL_THICK / 2,
    (H_EAVES + H_RIDGE) / 2 + nY,
    (Z_MIN + MID_Z) / 2 - nZ
  );
  copingS.rotation.x = -slopeAng;
  copingS.material = trimMat;

  // North slope coping
  const copingN = BABYLON.MeshBuilder.CreateBox('facade_coping_north', {
    width: WALL_THICK + 0.06,
    height: copingH,
    depth: slopeLen,
  }, scene);
  copingN.parent = facadeRoot;
  copingN.position = new BABYLON.Vector3(
    FACADE_X + WALL_THICK / 2,
    (H_EAVES + H_RIDGE) / 2 + nY,
    (Z_MAX + MID_Z) / 2 + nZ
  );
  copingN.rotation.x = slopeAng;
  copingN.material = trimMat;

  // Apex capping block connecting the two coping slopes at peak Y = 10.15m
  const copingApex = BABYLON.MeshBuilder.CreateBox('facade_coping_apex', {
    width: WALL_THICK + 0.08,
    height: 0.16,
    depth: 0.44,
  }, scene);
  copingApex.parent = facadeRoot;
  copingApex.position = new BABYLON.Vector3(FACADE_X + WALL_THICK / 2, H_RIDGE + 0.08, MID_Z);
  copingApex.material = trimMat;

  // Main building pitched roof (South & North slopes extending back behind gable wall)
  const mainRoofDepth = 14.0;
  const mainSouth = BABYLON.MeshBuilder.CreateBox('facade_main_roof_south', {
    width: mainRoofDepth,
    height: 0.12,
    depth: slopeLen,
  }, scene);
  mainSouth.parent = facadeRoot;
  mainSouth.position = new BABYLON.Vector3(
    WALL_INT_X + mainRoofDepth / 2 + 0.02,
    (H_EAVES + H_RIDGE) / 2 + 0.02,
    (Z_MIN + MID_Z) / 2
  );
  mainSouth.rotation.x = -slopeAng;
  mainSouth.material = bubongMainRoofMat;

  const mainNorth = BABYLON.MeshBuilder.CreateBox('facade_main_roof_north', {
    width: mainRoofDepth,
    height: 0.12,
    depth: slopeLen,
  }, scene);
  mainNorth.parent = facadeRoot;
  mainNorth.position = new BABYLON.Vector3(
    WALL_INT_X + mainRoofDepth / 2 + 0.02,
    (H_EAVES + H_RIDGE) / 2 + 0.02,
    (Z_MAX + MID_Z) / 2
  );
  mainNorth.rotation.x = slopeAng;
  mainNorth.material = bubongMainRoofMat;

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
  visorRoof.material = bubongVisorMat;

  // Scalloped wavy clay tile trim hanging down from front eave of upper visor
  const eaveVisor = BABYLON.MeshBuilder.CreatePlane('visor_eave_trim', {
    width: VISOR_SPAN,
    height: 0.10,
  }, scene);
  eaveVisor.parent = facadeRoot;
  eaveVisor.rotation.y = Math.PI / 2;
  eaveVisor.position = new BABYLON.Vector3(
    FACADE_X - VISOR_DEPTH * Math.cos(VISOR_TILT) - 0.01,
    VISOR_Y - VISOR_DEPTH * Math.sin(VISOR_TILT) - 0.05,
    MID_Z
  );
  eaveVisor.material = eaveTrimMat;

  // Visor roof corrugated rib accents
  for (let rz = -VISOR_SPAN / 2 + 0.4; rz <= VISOR_SPAN / 2 - 0.4; rz += 0.45) {
    const rib = BABYLON.MeshBuilder.CreateCylinder(`visor_rib_${rz.toFixed(1)}`, {
      diameter: 0.07,
      height: VISOR_DEPTH - 0.05,
    }, scene);
    rib.parent = visorRoof;
    rib.rotation.y = Math.PI / 2;
    rib.position = new BABYLON.Vector3(0, 0.04, rz);
    rib.material = bubongVisorMat;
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
  canopySouth.material = bubongCanopyMat;

  // Scalloped wavy clay tile trim hanging down from front eave of south canopy
  const eaveSouth = BABYLON.MeshBuilder.CreatePlane('canopy_eave_south', {
    width: lenSouth,
    height: 0.12,
  }, scene);
  eaveSouth.parent = facadeRoot;
  eaveSouth.rotation.y = Math.PI / 2;
  eaveSouth.position = new BABYLON.Vector3(
    CANOPY_EDGE_X - 0.01,
    CANOPY_Y - CANOPY_DROP - 0.06,
    (Z_MIN + Z_PORT_S) / 2
  );
  eaveSouth.material = eaveTrimMat;

  // 3D Spanish corrugated barrel tile ribs running down south canopy slope
  for (let rz = Z_MIN + 0.4; rz <= Z_PORT_S - 0.2; rz += 0.48) {
    const rib = BABYLON.MeshBuilder.CreateCylinder(`canopy_rib_s_${rz.toFixed(1)}`, {
      diameter: 0.06,
      height: CANOPY_HYPOT - 0.04,
    }, scene);
    rib.parent = canopySouth;
    rib.rotation.y = Math.PI / 2;
    rib.position = new BABYLON.Vector3(0, 0.045, rz - (Z_MIN + Z_PORT_S) / 2);
    rib.material = bubongCanopyMat;
  }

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
  canopyNorth.material = bubongCanopyMat;

  // Scalloped wavy clay tile trim hanging down from front eave of north canopy
  const eaveNorth = BABYLON.MeshBuilder.CreatePlane('canopy_eave_north', {
    width: lenNorth,
    height: 0.12,
  }, scene);
  eaveNorth.parent = facadeRoot;
  eaveNorth.rotation.y = Math.PI / 2;
  eaveNorth.position = new BABYLON.Vector3(
    CANOPY_EDGE_X - 0.01,
    CANOPY_Y - CANOPY_DROP - 0.06,
    (Z_PORT_N + Z_MAX) / 2
  );
  eaveNorth.material = eaveTrimMat;

  // 3D Spanish corrugated barrel tile ribs running down north canopy slope
  for (let rz = Z_PORT_N + 0.2; rz <= Z_MAX - 0.4; rz += 0.48) {
    const rib = BABYLON.MeshBuilder.CreateCylinder(`canopy_rib_n_${rz.toFixed(1)}`, {
      diameter: 0.06,
      height: CANOPY_HYPOT - 0.04,
    }, scene);
    rib.parent = canopyNorth;
    rib.rotation.y = Math.PI / 2;
    rib.position = new BABYLON.Vector3(0, 0.045, rz - (Z_PORT_N + Z_MAX) / 2);
    rib.material = bubongCanopyMat;
  }

  // ── GABLED ENTRANCE PORTICO (Triangular Pediment over Entrance) ──
  const PORT_PEAK_Y = CANOPY_Y + 0.95; // 4.40m peak
  const portSlope = Math.atan2(PORT_PEAK_Y - CANOPY_Y, PORTICO_HALF_W);
  const portLen   = Math.hypot(PORTICO_HALF_W, PORT_PEAK_Y - CANOPY_Y);

  // South pitch of portico
  const portSouth = BABYLON.MeshBuilder.CreateBox('portico_pitch_south', {
    width: CANOPY_HYPOT,
    height: 0.08,
    depth: portLen + 0.1,
  }, scene);
  portSouth.parent = facadeRoot;
  portSouth.position = new BABYLON.Vector3(
    FACADE_X - CANOPY_OUT / 2,
    (CANOPY_Y + PORT_PEAK_Y) / 2 - CANOPY_DROP / 2,
    DOOR_Z - PORTICO_HALF_W / 2
  );
  portSouth.rotation.z = CANOPY_SLOPE;
  portSouth.rotation.x = -portSlope;
  portSouth.material = bubongPorticoMat;

  // North pitch of portico
  const portNorth = BABYLON.MeshBuilder.CreateBox('portico_pitch_north', {
    width: CANOPY_HYPOT,
    height: 0.08,
    depth: portLen + 0.1,
  }, scene);
  portNorth.parent = facadeRoot;
  portNorth.position = new BABYLON.Vector3(
    FACADE_X - CANOPY_OUT / 2,
    (CANOPY_Y + PORT_PEAK_Y) / 2 - CANOPY_DROP / 2,
    DOOR_Z + PORTICO_HALF_W / 2
  );
  portNorth.rotation.z = CANOPY_SLOPE;
  portNorth.rotation.x = portSlope;
  portNorth.material = bubongPorticoMat;

  // ── OPEN VAULTED GABLED ENTRANCE PORTICO (Unobstructed Entrance) ──
  const TRUSS_T = 0.08;
  const portBaseY = CANOPY_Y - CANOPY_DROP; // 2.90m
  const portApexY = PORT_PEAK_Y - CANOPY_DROP; // 3.85m

  // 1. South Pitched Rafter Beam
  const portRafterS = BABYLON.MeshBuilder.CreateBox('port_rafter_south', {
    width: TRUSS_T,
    height: 0.08,
    depth: portLen,
  }, scene);
  portRafterS.parent = facadeRoot;
  portRafterS.position = new BABYLON.Vector3(
    CANOPY_EDGE_X,
    (portBaseY + portApexY) / 2,
    DOOR_Z - PORTICO_HALF_W / 2
  );
  portRafterS.rotation.x = -portSlope;
  portRafterS.material = maroonMat;

  // 2. North Pitched Rafter Beam
  const portRafterN = BABYLON.MeshBuilder.CreateBox('port_rafter_north', {
    width: TRUSS_T,
    height: 0.08,
    depth: portLen,
  }, scene);
  portRafterN.parent = facadeRoot;
  portRafterN.position = new BABYLON.Vector3(
    CANOPY_EDGE_X,
    (portBaseY + portApexY) / 2,
    DOOR_Z + PORTICO_HALF_W / 2
  );
  portRafterN.rotation.x = portSlope;
  portRafterN.material = maroonMat;

  // 3. White / Cream Coping Trim along Portico Roof Slopes
  const portCopingS = BABYLON.MeshBuilder.CreateBox('port_coping_south', {
    width: 0.18,
    height: 0.08,
    depth: portLen + 0.2,
  }, scene);
  portCopingS.parent = facadeRoot;
  portCopingS.position = new BABYLON.Vector3(
    CANOPY_EDGE_X - 0.06,
    (portBaseY + portApexY) / 2 + 0.06,
    DOOR_Z - PORTICO_HALF_W / 2
  );
  portCopingS.rotation.x = -portSlope;
  portCopingS.material = trimMat;

  const portCopingN = BABYLON.MeshBuilder.CreateBox('port_coping_north', {
    width: 0.18,
    height: 0.08,
    depth: portLen + 0.2,
  }, scene);
  portCopingN.parent = facadeRoot;
  portCopingN.position = new BABYLON.Vector3(
    CANOPY_EDGE_X - 0.06,
    (portBaseY + portApexY) / 2 + 0.06,
    DOOR_Z + PORTICO_HALF_W / 2
  );
  portCopingN.rotation.x = portSlope;
  portCopingN.material = trimMat;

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

  // Longitudinal front header beam running along top of support columns
  const frontBeam = BABYLON.MeshBuilder.CreateBox('canopy_front_header_beam', {
    width: 0.12,
    height: 0.14,
    depth: SPAN_Z,
  }, scene);
  frontBeam.parent = facadeRoot;
  frontBeam.position = new BABYLON.Vector3(CANOPY_EDGE_X + 0.08, CANOPY_Y - CANOPY_DROP - 0.07, MID_Z);
  frontBeam.material = steelMat;

  // Underside canopy structural steel rafters (visible when looking up at the roof from walkway)
  for (let rz = Z_MIN + 0.8; rz <= Z_MAX - 0.8; rz += 2.4) {
    if (Math.abs(rz - DOOR_Z) < PORTICO_HALF_W - 0.2) continue; // Portico has its own vaulted framing
    const rafter = BABYLON.MeshBuilder.CreateBox(`canopy_rafter_${rz.toFixed(1)}`, {
      width: CANOPY_HYPOT,
      height: 0.08,
      depth: 0.08,
    }, scene);
    rafter.parent = facadeRoot;
    rafter.position = new BABYLON.Vector3(
      FACADE_X - CANOPY_OUT / 2,
      CANOPY_Y - CANOPY_DROP / 2 - 0.06,
      rz
    );
    rafter.rotation.z = CANOPY_SLOPE;
    rafter.material = steelMat;
  }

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
  // 7. FOOTBALL STADIUM GANG SEATING & HANGING ADMISSION BANNER
  // ══════════════════════════════════════════════════════════════════════════
  // South Wing Stadium Gang Chairs (13 bucket seats lining wall left of entrance)
  buildStadiumSeatingRow(
    'stadium_seats_south', scene, facadeRoot,
    6.4, 13.4, FACADE_X, 13,
    stadiumBlueMat, steelMat
  );

  // North Wing Stadium Gang Chairs (15 bucket seats lining wall right of entrance)
  buildStadiumSeatingRow(
    'stadium_seats_north', scene, facadeRoot,
    18.8, 26.8, FACADE_X, 15,
    stadiumBlueMat, steelMat
  );

  // Hanging Admission & Welcome Banner with wave graphics (exact match to photo!)
  const bannerW = 3.2;
  const bannerH = 1.1;
  const bannerMesh = BABYLON.MeshBuilder.CreatePlane('facade_admission_banner', {
    width: bannerW,
    height: bannerH,
  }, scene);
  bannerMesh.parent = facadeRoot;
  bannerMesh.rotation.y = Math.PI / 2;
  bannerMesh.position = new BABYLON.Vector3(
    FACADE_X - CANOPY_OUT * 0.42, // -18.91 (hanging under canopy beam)
    2.40,
    DOOR_Z - 5.5 // South wing (Z = 10.53)
  );

  const bannerTex = new BABYLON.DynamicTexture('facade_banner_dt', { width: 1024, height: 512 }, scene, true);
  const bnrCtx = bannerTex.getContext();

  // White top header background
  bnrCtx.fillStyle = '#ffffff';
  bnrCtx.fillRect(0, 0, 1024, 250);

  // University of Batangas Seal & Branding
  bnrCtx.fillStyle = '#6b1426'; // UB Maroon
  bnrCtx.font = 'bold 32px serif';
  bnrCtx.textAlign = 'left';
  bnrCtx.fillText('UNIVERSITY OF BATANGAS', 40, 65);

  bnrCtx.fillStyle = '#1e293b';
  bnrCtx.font = 'bold 44px sans-serif';
  bnrCtx.fillText('YOUR FUTURE STARTS HERE', 40, 130);

  bnrCtx.fillStyle = '#555555';
  bnrCtx.font = '500 22px sans-serif';
  bnrCtx.fillText('COLLEGE ADMISSIONS OPEN • A.Y. 2025-2026', 40, 185);

  // Circular cyan "APPLY NOW" badge on the right
  bnrCtx.beginPath();
  bnrCtx.arc(900, 115, 75, 0, Math.PI * 2);
  bnrCtx.fillStyle = '#00a8cc';
  bnrCtx.fill();
  bnrCtx.strokeStyle = '#ffffff';
  bnrCtx.lineWidth = 6;
  bnrCtx.stroke();

  bnrCtx.fillStyle = '#ffffff';
  bnrCtx.font = 'bold 24px sans-serif';
  bnrCtx.textAlign = 'center';
  bnrCtx.fillText('APPLY', 900, 105);
  bnrCtx.fillText('NOW!', 900, 135);

  // Blue / Cyan Ocean Wave graphic on bottom section (exact match to photo!)
  const waveGrad = bnrCtx.createLinearGradient(0, 250, 0, 512);
  waveGrad.addColorStop(0, '#0099cc');
  waveGrad.addColorStop(1, '#004488');
  bnrCtx.fillStyle = waveGrad;

  bnrCtx.beginPath();
  bnrCtx.moveTo(0, 260);
  bnrCtx.bezierCurveTo(250, 210, 500, 310, 750, 240);
  bnrCtx.bezierCurveTo(880, 200, 950, 230, 1024, 220);
  bnrCtx.lineTo(1024, 512);
  bnrCtx.lineTo(0, 512);
  bnrCtx.closePath();
  bnrCtx.fill();

  bnrCtx.fillStyle = '#ffffff';
  bnrCtx.font = 'bold 24px sans-serif';
  bnrCtx.textAlign = 'center';
  bnrCtx.fillText('COLLEGE OF INFORMATION & COMMUNICATIONS TECHNOLOGY', 512, 335);
  bnrCtx.fillText('COMPUTER SCIENCE • IT • MULTIMEDIA ARTS • ENGINEERING', 512, 385);

  bnrCtx.fillStyle = '#ffdf7f';
  bnrCtx.font = '600 20px sans-serif';
  bnrCtx.fillText('www.ub.edu.ph • Batangas City • Lipa City Campus', 512, 455);

  bannerTex.update();

  const bannerMat = new BABYLON.StandardMaterial('facade_banner_mat', scene);
  bannerMat.diffuseTexture = bannerTex;
  bannerMat.backFaceCulling = false;
  bannerMesh.material = bannerMat;

  // Hanging steel support rods from canopy ceiling
  [-1.3, 1.3].forEach((offsetZ, rIdx) => {
    const rod = BABYLON.MeshBuilder.CreateCylinder(`banner_rod_${rIdx}`, {
      diameter: 0.02,
      height: 0.70,
    }, scene);
    rod.parent = facadeRoot;
    rod.position = new BABYLON.Vector3(
      FACADE_X - CANOPY_OUT * 0.42,
      2.95 + 0.10,
      DOOR_Z - 5.5 + offsetZ
    );
    rod.material = steelMat;
  });

  // ══════════════════════════════════════════════════════════════════════════
  // 8. UB RED/MAROON CONCRETE WAINSCOTING & COURTYARD BENCH BARRIER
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
