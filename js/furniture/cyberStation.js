/**
 * cyberStation.js — Authentic & Spacious University of Batangas Internet Room (Computer Lab).
 *
 * Faithfully reproduces user photo 1 (media_1792074376456_d9a1a080.png)
 * and photo 2 (media_1792074390110_3e3a5396.png):
 *
 * 1. Geometry & Room Boundaries:
 *    - Room spans X: -11.33 to 0.47 (11.80m width) and Z: 5.15 to 10.65 (5.50m depth).
 *    - High-gloss white porcelain ceramic floor tiles (0.60m x 0.60m with gray grout seams).
 *
 * 2. South Wall Computer Carrels (Photo 1 Right Side - Carrels 9 through 16):
 *    - Mounted directly along the South Wall (Z = 5.15), fully visible from the room.
 *    - Continuous row of dark mahogany cubicles with white rectangular badges ("9" to "16").
 *    - Widescreen LCD monitors, keyboards, optical mice, CPU towers.
 *    - Solid dark wood library chairs with black padded leather cushions and vertical slats.
 *
 * 3. Two Center 4-Station Round Carrel Pods (Photo 1 & Photo 2 Center):
 *    - Pod 1 (X = -5.80, Z = 8.40) & Pod 2 (X = -2.20, Z = 8.40).
 *    - Scaled to authentic 1.30m diameter compact collegiate pods (radius = 0.65m).
 *    - 4 curved arched vertical privacy divider fins and under-desk PC enclosures.
 *    - Chairs tucked closely at 0.68m, leaving a generous 1.80m+ wide open walking aisle
 *      between the pods and the South wall carrels.
 *    - 2.30m of open walking clearance between Pod 1 and Pod 2.
 *
 * 4. West Wall 6-Station Computer Carrels & Solid Brown Door (Photo 2):
 *    - Row of 6 dark mahogany cubicles along West wall (X = -11.33, Z: 6.20 to 9.80).
 *    - White rectangular number badges "1" through "6".
 *    - Carrel 5 monitor features luminous Windows 10 default blue desktop wallpaper!
 *    - Grey ergonomic molded monobloc chairs with vertical cutout slots.
 *    - Framed paper wall notices ("SILENCE PLEASE", "NO FOOD & DRINK ALLOWED").
 *    - Solid dark mahogany interior door at Z = 5.60 with lever handle and switch conduit.
 *
 * 5. Glass-Top Logbook Reception Desk (Photo 2 Foreground Right):
 *    - Positioned at X = -6.80, Z = 10.15 flush against the north glass partition.
 *    - Modern frosted/clear glass tabletop with beveled edge and tubular chrome metal frame.
 *    - Green acrylic desktop standee: "PLEASE LOG IN ON THE LOGBOOK BEFORE USING THE COMPUTER".
 *    - Open student logbook ledger with lined column ruling and ballpoint pen.
 *
 * 6. Structural Column / Pillar (Photo 1 & Photo 2):
 *    - Positioned at X = -9.20, Z = 9.20 on the LEFT edge of the aisle.
 *    - West face has dual light switch gang box with vertical conduit running to ceiling.
 *    - Wrapped with dark mahogany crown molding and secondary decorative wood trim band.
 *    - Clipped blue networking cabling at ceiling corner.
 *
 * 7. North-West Nook Behind Pillar (Photo 1 Left):
 *    - Carrel #19 against North wall with white number badge.
 *    - Black cylindrical wastebasket on floor beside Carrel 19.
 *    - Vintage multi-drawer wooden card catalog cabinet (48 drawers with brass pulls).
 *
 * 8. East Wall & Stacks Window (Photo 1 Background):
 *    - 4-pane rectangular window looking into adjacent book stacks.
 *    - Tall white vertical floor-standing air conditioner (AC tower) with louvers and LED display.
 *    - Electrical breaker boxes and CCTV dome camera.
 *
 * 9. Ceiling & Fixtures:
 *    - Two oscillating ceiling fans with wire safety cages above Pod 1 and Pod 2.
 *    - Recessed fluorescent troffers with soft diffused collegiate lighting.
 *    - Dark mahogany crown molding along all perimeter walls.
 *
 * 10. STRICT CONSTRAINTS: Zero humanoid student meshes or avatars. Clean, spacious collegiate space.
 */

import { CH } from '../layout/anchors.js';

export function initCyberCafeSection(scene, groundFloor) {
  const root = new BABYLON.TransformNode('internet_room_interior_root', scene);
  if (groundFloor) root.parent = groundFloor;

  // ── Room Boundaries ────────────────────────────────────────────────────────
  const ROOM_X_MIN = -11.33;
  const ROOM_X_MAX =   0.47;
  const ROOM_Z_MIN =   5.15;
  const ROOM_Z_MAX =  10.65;
  const ROOM_WIDTH = ROOM_X_MAX - ROOM_X_MIN; // 11.80m
  const ROOM_DEPTH = ROOM_Z_MAX - ROOM_Z_MIN; //  5.50m
  const ROOM_MID_X = (ROOM_X_MIN + ROOM_X_MAX) / 2; // -5.43m
  const ROOM_MID_Z = (ROOM_Z_MIN + ROOM_Z_MAX) / 2; //  7.90m

  // ── Material Helpers ────────────────────────────────────────────────────────
  const mat = (name, r, g, b, { spec = 0.08, power = 24, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_ir_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  const cherryWood    = mat('cherry_wood',    0.42, 0.22, 0.12, { spec: 0.22, power: 28 }); // Round carrel pods
  const darkWood      = mat('dark_wood',      0.28, 0.14, 0.08, { spec: 0.20, power: 32 }); // Wall carrels & chairs
  const oakWood       = mat('oak_wood',       0.55, 0.35, 0.18, { spec: 0.18, power: 24 }); // Card catalog
  const chairLeather  = mat('chair_leather',  0.12, 0.12, 0.14, { spec: 0.25, power: 32 }); // Black chair cushion
  const grayPlastic   = mat('gray_plastic',   0.55, 0.58, 0.62, { spec: 0.30, power: 24 }); // Round pod chairs
  const maroonPlastic = mat('maroon_plastic', 0.40, 0.08, 0.12, { spec: 0.25, power: 24 });
  const blackPlastic  = mat('black_plastic',  0.10, 0.10, 0.12, { spec: 0.35, power: 40 }); // Monitors, keyboards
  const silverMetal   = mat('silver_metal',   0.78, 0.80, 0.82, { spec: 0.70, power: 54 }); // Chair legs, conduits
  const screenGlow    = mat('screen_glow',    0.15, 0.35, 0.65, { emi: [0.18, 0.38, 0.68] });
  const brassMat      = mat('brass_pulls',    0.85, 0.68, 0.25, { spec: 0.85, power: 64 }); // Card drawer pulls
  const whiteEnamel   = mat('white_enamel',   0.95, 0.95, 0.96, { spec: 0.40, power: 40 }); // AC unit, switch plate
  const wallWhite     = mat('wall_white',     0.94, 0.94, 0.92);
  const woodTrim      = mat('wood_trim_ir',   0.30, 0.13, 0.06, { spec: 0.18, power: 32 }); // Crown molding
  const trofferLight  = mat('troffer_light_ir', 1.00, 0.98, 0.92, { emi: [0.95, 0.95, 0.90] });
  const glassClear    = mat('glass_clear_ir', 0.92, 0.96, 1.00, { alpha: 0.22, spec: 0.90 });

  // ── Primitive Helpers ───────────────────────────────────────────────────────
  const box = (name, w, h, d, x, y, z, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('ir_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(x, y, z);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, x, y, z, m, coll = false, par = root, tess = 20) => {
    const c = BABYLON.MeshBuilder.CreateCylinder('ir_' + name, {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(x, y, z);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  // ─── 0. Polished White Ceramic Floor Tiles (Photo 1 & Photo 2) ──────────────
  const buildRoomFloor = () => {
    const floorNode = new BABYLON.TransformNode('ir_floor_node', scene);
    floorNode.parent = root;

    const res = 256;
    const dtFloor = new BABYLON.DynamicTexture('dt_ir_floor', { width: res, height: res }, scene, false);
    const fCtx = dtFloor.getContext();

    // High-gloss porcelain tile base
    fCtx.fillStyle = '#f5f6f8';
    fCtx.fillRect(0, 0, res, res);

    // Subtle ceramic inner bevel
    fCtx.fillStyle = '#fafbfc';
    fCtx.fillRect(3, 3, res - 6, res - 6);

    // Clean distinct gray grout seams (3mm authentic joint)
    fCtx.fillStyle = '#b2b5bb';
    fCtx.fillRect(0, 0, res, 3);
    fCtx.fillRect(0, 0, 3, res);
    fCtx.fillRect(res - 3, 0, 3, res);
    fCtx.fillRect(0, res - 3, res, 3);
    dtFloor.update();

    dtFloor.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    dtFloor.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    dtFloor.uScale = ROOM_WIDTH / 0.60;
    dtFloor.vScale = ROOM_DEPTH / 0.60;

    const floorMat = new BABYLON.StandardMaterial('mat_ir_floor_tiles', scene);
    floorMat.diffuseTexture  = dtFloor;
    floorMat.diffuseColor    = new BABYLON.Color3(0.95, 0.95, 0.96);
    floorMat.emissiveColor   = new BABYLON.Color3(0.28, 0.28, 0.27);
    floorMat.specularColor   = new BABYLON.Color3(0.16, 0.16, 0.18);
    floorMat.specularPower   = 24;
    floorMat.maxSimultaneousLights = 4;

    const floor = BABYLON.MeshBuilder.CreateGround('ir_tile_floor', {
      width: ROOM_WIDTH, height: ROOM_DEPTH, subdivisions: 2
    }, scene);
    floor.parent = floorNode;
    floor.position = new BABYLON.Vector3(ROOM_MID_X, 0.005, ROOM_MID_Z);
    floor.material = floorMat;
    floor.receiveShadows = true;
    floor.checkCollisions = false;
  };
  buildRoomFloor();

  // ─── 1. Architectural Walls & Perimeter Moldings (Zero Z-Fighting) ──────────
  const buildRoomEnclosure = () => {
    const wallNode = new BABYLON.TransformNode('ir_walls_node', scene);
    wallNode.parent = root;

    // Inner wall faces of adjacent structural walls:
    // - South Wall (sw_h_gf in floors.js): North inner face is at Z = 5.15
    // - North Solid Wall (er_south_wall in eastRooms.js): South inner face is at Z = 10.54
    // - West Solid Wall (stair_concrete_wall_south in partitions.js): East inner face is at X = -11.22
    const southFaceZ = ROOM_Z_MIN; // 5.15m
    const northFaceZ = 10.54;      // South face of er_south_wall (centered at 10.65, thick 0.22)
    const westFaceX  = -11.22;     // East face of stair_concrete_wall_south (centered at -11.33, thick 0.22)
    const crownY     = CH - 0.06;  // 3.14m (height 0.10 -> top at 3.19m, safely below ceiling!)
    const bandY      = CH - 0.34;  // 2.86m (authentic secondary horizontal mahogany band)

    // A. South Solid Wall Moldings (Z = 5.15)
    box('south_baseboard', ROOM_WIDTH, 0.10, 0.05, ROOM_MID_X, 0.05,   southFaceZ + 0.025, woodTrim, false, wallNode);
    box('south_crown',     ROOM_WIDTH, 0.10, 0.08, ROOM_MID_X, crownY, southFaceZ + 0.04,  woodTrim, false, wallNode);
    box('south_band',      ROOM_WIDTH, 0.04, 0.04, ROOM_MID_X, bandY,  southFaceZ + 0.02,  woodTrim, false, wallNode);

    // B. North Solid Wall Moldings (from X = -5.33 to ROOM_X_MAX = 0.47, flush on Z = 10.54)
    const northSolidW = ROOM_X_MAX - (-5.33); // 5.80m
    const northMidX   = (-5.33 + ROOM_X_MAX) / 2; // -2.43m
    box('north_baseboard', northSolidW, 0.10, 0.05, northMidX, 0.05,   northFaceZ - 0.025, woodTrim, false, wallNode);
    box('north_crown',     northSolidW, 0.10, 0.08, northMidX, crownY, northFaceZ - 0.04,  woodTrim, false, wallNode);
    box('north_band',      northSolidW, 0.04, 0.04, northMidX, bandY,  northFaceZ - 0.02,  woodTrim, false, wallNode);

    // Structural Wall Pilaster & White Dome CCTV Camera next to North Glass Partition (Photo 2 Right)
    const pilX = -5.55;
    const pilW = 0.46;
    const pilD = 0.18;
    const pilZ = northFaceZ - pilD / 2; // 10.45m
    box('north_pilaster', pilW, CH, pilD, pilX, CH / 2, pilZ, wallWhite, true, wallNode);
    box('north_pil_crown_s', pilW + 0.08, 0.10, 0.05, pilX, crownY, pilZ - pilD / 2 - 0.025, woodTrim, false, wallNode);
    box('north_pil_crown_w', 0.05, 0.10, pilD + 0.06, pilX - pilW / 2 - 0.025, crownY, pilZ, woodTrim, false, wallNode);
    box('north_pil_crown_e', 0.05, 0.10, pilD + 0.06, pilX + pilW / 2 + 0.025, crownY, pilZ, woodTrim, false, wallNode);
    // White dome CCTV camera mounted at top-right of pilaster (Photo 2)
    cyl('north_cctv_base', 0.11, 0.11, 0.03, pilX - 0.12, CH - 0.02, pilZ - pilD / 2 - 0.08, whiteEnamel, false, wallNode);
    const domeCam = BABYLON.MeshBuilder.CreateSphere('ir_north_cctv_dome', { diameter: 0.09, segments: 16 }, scene);
    domeCam.parent = wallNode;
    domeCam.position = new BABYLON.Vector3(pilX - 0.12, CH - 0.05, pilZ - pilD / 2 - 0.08);
    domeCam.material = whiteEnamel;
    const domeLens = BABYLON.MeshBuilder.CreateSphere('ir_north_cctv_lens', { diameter: 0.045, segments: 12 }, scene);
    domeLens.parent = wallNode;
    domeLens.position = new BABYLON.Vector3(pilX - 0.13, CH - 0.07, pilZ - pilD / 2 - 0.095);
    domeLens.material = blackPlastic;

    // C. West Wall Moldings (protruding cleanly into room from westFaceX = -11.22)
    box('west_baseboard', 0.05, 0.10, ROOM_DEPTH, westFaceX + 0.025, 0.05,   ROOM_MID_Z, woodTrim, false, wallNode);
    box('west_crown',     0.08, 0.10, ROOM_DEPTH, westFaceX + 0.04,  crownY, ROOM_MID_Z, woodTrim, false, wallNode);
    box('west_band',      0.04, 0.04, ROOM_DEPTH, westFaceX + 0.02,  bandY,  ROOM_MID_Z, woodTrim, false, wallNode);

    // D. Clean Non-Coplanar Ceiling Slab Overlay (bottom at 3.192m, eliminating ceiling z-fighting)
    box('ir_ceiling', ROOM_WIDTH, 0.016, ROOM_DEPTH, ROOM_MID_X, CH - 0.008, ROOM_MID_Z, wallWhite, false, wallNode);
  };
  buildRoomEnclosure();

  // ── Helper: Computer Setup (Monitor, Screen, Keyboard, Mouse, CPU) ──────────
  const addComputerSetup = (name, px, py, pz, rotY, par = root, customScreenMat = null) => {
    const cNode = new BABYLON.TransformNode('comp_' + name, scene);
    cNode.parent = par;
    cNode.position = new BABYLON.Vector3(px, py, pz);
    cNode.rotation.y = rotY;

    // Monitor stand
    box(name + '_mon_base', 0.20, 0.015, 0.15, 0, 0.0075, 0, blackPlastic, false, cNode);
    box(name + '_mon_pole', 0.035, 0.18, 0.03, 0, 0.09, -0.02, blackPlastic, false, cNode);
    // Monitor screen (24" widescreen LCD)
    box(name + '_mon_body', 0.50, 0.30, 0.025, 0, 0.24, 0, blackPlastic, false, cNode);
    box(name + '_mon_face', 0.46, 0.26, 0.008, 0, 0.24, 0.014, customScreenMat || screenGlow, false, cNode);
    // Keyboard
    box(name + '_kbd',      0.40, 0.012, 0.14, 0, 0.006, 0.20, blackPlastic, false, cNode);
    // Mouse & Pad
    box(name + '_pad',      0.18, 0.004, 0.18, 0.25, 0.002, 0.20, mat('mpad_' + name, 0.18, 0.18, 0.22), false, cNode);
    box(name + '_mouse',    0.05, 0.022, 0.09, 0.25, 0.012, 0.20, blackPlastic, false, cNode);

    // CPU Tower under desk
    box(name + '_tower',    0.16, 0.34, 0.38, 0.24, -0.18, 0.05, blackPlastic, false, cNode);

    // OPAC Kiosk Interactivity Trigger
    const trigger = BABYLON.MeshBuilder.CreateBox('opac_trig_' + name, { width: 0.60, height: 0.80, depth: 0.60 }, scene);
    trigger.parent = cNode;
    trigger.position = new BABYLON.Vector3(0, 0.40, 0.15);
    trigger.isVisible = false;
    trigger.checkCollisions = false;
    trigger.metadata = {
      type: 'opac_kiosk',
      name: 'E-Library Workstation',
      prompt: '[E] Search OPAC & Academic Databases',
    };
  };

  // ── Helper: Molded Ergonomic Monobloc Chair with Back Cutout Slot (Photo 1 & 2)
  const addMoldedPodChair = (name, px, pz, rotY, chairMat = grayPlastic, par = root) => {
    const chNode = new BABYLON.TransformNode('mchair_' + name, scene);
    chNode.parent = par;
    chNode.position = new BABYLON.Vector3(px, 0, pz);
    chNode.rotation.y = rotY;

    const seatY = 0.44;
    box(name + '_seat', 0.42, 0.035, 0.40, 0, seatY, 0, chairMat, false, chNode);
    box(name + '_back_l', 0.14, 0.38, 0.025, -0.13, seatY + 0.20, -0.18, chairMat, false, chNode);
    box(name + '_back_r', 0.14, 0.38, 0.025,  0.13, seatY + 0.20, -0.18, chairMat, false, chNode);
    box(name + '_back_t', 0.42, 0.07, 0.025,  0,     seatY + 0.35, -0.18, chairMat, false, chNode);

    cyl(name + '_leg_fl', 0.02, 0.02, seatY, -0.17, seatY / 2,  0.15, silverMetal, false, chNode);
    cyl(name + '_leg_fr', 0.02, 0.02, seatY,  0.17, seatY / 2,  0.15, silverMetal, false, chNode);
    cyl(name + '_leg_bl', 0.02, 0.02, seatY, -0.17, seatY / 2, -0.15, silverMetal, false, chNode);
    cyl(name + '_leg_br', 0.02, 0.02, seatY,  0.17, seatY / 2, -0.15, silverMetal, false, chNode);
  };

  // ── Helper: Solid Wood Library Study Chair with Black Leatherette (Photo 1 Wall)
  const addWoodStudyChair = (name, px, pz, rotY, par = root) => {
    const wchNode = new BABYLON.TransformNode('wchair_' + name, scene);
    wchNode.parent = par;
    wchNode.position = new BABYLON.Vector3(px, 0, pz);
    wchNode.rotation.y = rotY;

    const seatY = 0.44;
    box(name + '_wseat', 0.42, 0.03, 0.40, 0, seatY - 0.015, 0, darkWood, false, wchNode);
    box(name + '_cush',  0.40, 0.035, 0.38, 0, seatY + 0.018, 0, chairLeather, false, wchNode);

    box(name + '_leg_fl', 0.035, seatY, 0.035, -0.17, seatY / 2,  0.16, darkWood, false, wchNode);
    box(name + '_leg_fr', 0.035, seatY, 0.035,  0.17, seatY / 2,  0.16, darkWood, false, wchNode);
    box(name + '_leg_bl', 0.035, 0.82,  0.035, -0.17, 0.82 / 2,   -0.16, darkWood, false, wchNode);
    box(name + '_leg_br', 0.035, 0.82,  0.035,  0.17, 0.82 / 2,   -0.16, darkWood, false, wchNode);

    box(name + '_back_top', 0.42, 0.05, 0.025, 0, 0.80, -0.16, darkWood, false, wchNode);
    box(name + '_back_mid', 0.42, 0.035, 0.025, 0, 0.63, -0.16, darkWood, false, wchNode);
    for (let s = -1; s <= 1; s++) {
      box(`${name}_slat_${s}`, 0.025, 0.15, 0.02, s * 0.10, seatY + 0.10, -0.16, darkWood, false, wchNode);
    }
  };

  // Shared Screen Materials: Windows 10 Blue Wallpaper & Bright White Document Window (00:04, 00:08, 00:14)
  const dtWin10 = new BABYLON.DynamicTexture('dt_win10_screen', { width: 512, height: 288 }, scene, false);
  const wCtx = dtWin10.getContext();
  const winGrad = wCtx.createLinearGradient(0, 0, 512, 288);
  winGrad.addColorStop(0, '#001838');
  winGrad.addColorStop(0.4, '#003b7a');
  winGrad.addColorStop(0.7, '#0068c8');
  winGrad.addColorStop(1, '#002654');
  wCtx.fillStyle = winGrad;
  wCtx.fillRect(0, 0, 512, 288);
  wCtx.fillStyle = 'rgba(85, 195, 255, 0.30)';
  wCtx.beginPath();
  wCtx.moveTo(280, 144);
  wCtx.lineTo(512, 0);
  wCtx.lineTo(512, 288);
  wCtx.closePath();
  wCtx.fill();
  wCtx.beginPath();
  wCtx.moveTo(280, 144);
  wCtx.lineTo(0, 0);
  wCtx.lineTo(0, 288);
  wCtx.closePath();
  wCtx.fill();
  const drawWinPane = (x1, y1, x2, y2, x3, y3, x4, y4) => {
    wCtx.fillStyle = '#e8f6ff';
    wCtx.beginPath();
    wCtx.moveTo(x1, y1);
    wCtx.lineTo(x2, y2);
    wCtx.lineTo(x3, y3);
    wCtx.lineTo(x4, y4);
    wCtx.closePath();
    wCtx.fill();
  };
  drawWinPane(225, 105, 270, 95,  270, 138, 225, 140);
  drawWinPane(225, 148, 270, 146, 270, 189, 225, 179);
  drawWinPane(278, 93,  335, 80,  335, 136, 278, 138);
  drawWinPane(278, 146, 335, 148, 335, 204, 278, 191);
  const iconColors = ['#4fc3f7', '#ffd54f', '#81c784', '#e57373', '#64b5f6', '#ffb74d', '#ba68c8'];
  for (let ic = 0; ic < 7; ic++) {
    wCtx.fillStyle = iconColors[ic];
    wCtx.fillRect(14, 16 + ic * 32, 16, 16);
    wCtx.fillStyle = 'rgba(255,255,255,0.75)';
    wCtx.fillRect(10, 35 + ic * 32, 24, 4);
  }
  for (let ic = 0; ic < 4; ic++) {
    wCtx.fillStyle = iconColors[(ic + 3) % iconColors.length];
    wCtx.fillRect(46, 16 + ic * 32, 16, 16);
    wCtx.fillStyle = 'rgba(255,255,255,0.75)';
    wCtx.fillRect(42, 35 + ic * 32, 24, 4);
  }
  wCtx.fillStyle = 'rgba(10, 15, 25, 0.90)';
  wCtx.fillRect(0, 260, 512, 28);
  wCtx.fillStyle = '#ffffff';
  wCtx.fillRect(12, 267, 14, 14);
  wCtx.fillStyle = '#4fc3f7';
  wCtx.fillRect(40, 267, 14, 14);
  wCtx.fillStyle = '#ffd54f';
  wCtx.fillRect(68, 267, 14, 14);
  dtWin10.update();

  const win10Mat = new BABYLON.StandardMaterial('mat_win10_desktop', scene);
  win10Mat.diffuseTexture  = dtWin10;
  win10Mat.emissiveTexture = dtWin10;
  win10Mat.emissiveColor   = new BABYLON.Color3(0.85, 0.92, 1.0);
  win10Mat.disableLighting = true;

  // Bright White Document / Browser Screen (visible on active monitors in 00:04, 00:07, 00:14)
  const dtDocScreen = new BABYLON.DynamicTexture('dt_doc_screen', { width: 512, height: 288 }, scene, false);
  const dsCtx = dtDocScreen.getContext();
  dsCtx.fillStyle = '#1e293b';
  dsCtx.fillRect(0, 0, 512, 288);
  dsCtx.fillStyle = '#f8fafc';
  dsCtx.fillRect(36, 18, 440, 244);
  dsCtx.fillStyle = '#2563eb';
  dsCtx.fillRect(36, 18, 440, 26);
  dsCtx.fillStyle = '#94a3b8';
  for (let r = 64; r < 236; r += 18) {
    dsCtx.fillRect(64, r, 360 - (r % 54), 6);
  }
  dtDocScreen.update();
  const docScreenMat = new BABYLON.StandardMaterial('mat_doc_screen', scene);
  docScreenMat.diffuseTexture  = dtDocScreen;
  docScreenMat.emissiveTexture = dtDocScreen;
  docScreenMat.emissiveColor   = new BABYLON.Color3(0.92, 0.95, 1.0);
  docScreenMat.disableLighting = true;

  // Dark Sleek Monitor Off/Standby Screen (00:04, 00:05, 00:08)
  const screenOffMat = mat('screen_off', 0.06, 0.07, 0.08, { spec: 0.55, power: 48 });

  // ─── 2. Structural Column / Pillar (00:16–00:17: X = -6.00, Z = 8.85) ──────
  const buildCentralPillar = () => {
    const colNode = new BABYLON.TransformNode('pillar_node', scene);
    colNode.parent = root;

    // Sits just South-East of the open doorway (00:16-00:17)
    const pX = -6.00;
    const pZ = 8.85;
    const pSize = 0.48;

    box('column_main', pSize, CH - 0.01, pSize, pX, (CH - 0.01) / 2, pZ, wallWhite, true, colNode);

    // Dark mahogany baseboard trim wrapping around bottom of pillar (prominent in 00:16-00:17!)
    box('col_base_n', pSize + 0.04, 0.10, 0.025, pX, 0.05, pZ + pSize / 2 + 0.012, woodTrim, false, colNode);
    box('col_base_s', pSize + 0.04, 0.10, 0.025, pX, 0.05, pZ - pSize / 2 - 0.012, woodTrim, false, colNode);
    box('col_base_e', 0.025, 0.10, pSize + 0.04, pX + pSize / 2 + 0.012, 0.05, pZ, woodTrim, false, colNode);
    box('col_base_w', 0.025, 0.10, pSize + 0.04, pX - pSize / 2 - 0.012, 0.05, pZ, woodTrim, false, colNode);

    // Dark mahogany flared crown molding wrapping around top (00:16-00:17)
    const colCrownY = CH - 0.06;
    box('col_molding_n', pSize + 0.10, 0.10, 0.05, pX, colCrownY, pZ + pSize / 2 + 0.025, woodTrim, false, colNode);
    box('col_molding_s', pSize + 0.10, 0.10, 0.05, pX, colCrownY, pZ - pSize / 2 - 0.025, woodTrim, false, colNode);
    box('col_molding_e', 0.05, 0.10, pSize + 0.10, pX + pSize / 2 + 0.025, colCrownY, pZ, woodTrim, false, colNode);
    box('col_molding_w', 0.05, 0.10, pSize + 0.10, pX - pSize / 2 - 0.025, colCrownY, pZ, woodTrim, false, colNode);

    // Authentic Side-by-Side Beige Utility Switch Boxes on West Face (00:16-00:17)
    const swY   = 1.38;
    const faceX = pX - pSize / 2;
    const swBeigeMat  = mat('sw_beige_box', 0.84, 0.80, 0.65, { spec: 0.25 });
    const swBorderMat = mat('sw_border_dk', 0.55, 0.50, 0.38);
    const swRockerMat = mat('sw_rocker_wh', 0.94, 0.92, 0.86);

    [-0.052, 0.052].forEach((zOff, idx) => {
      const bz = pZ + zOff;
      box(`col_sw_box_${idx}`, 0.028, 0.135, 0.085, faceX - 0.014, swY, bz, swBeigeMat, false, colNode);
      box(`col_sw_rim_${idx}`, 0.006, 0.105, 0.062, faceX - 0.029, swY, bz, swBorderMat, false, colNode);
      box(`col_sw_btn_t_${idx}`, 0.008, 0.036, 0.042, faceX - 0.033, swY + 0.022, bz, swRockerMat, false, colNode);
      box(`col_sw_btn_b_${idx}`, 0.008, 0.036, 0.042, faceX - 0.033, swY - 0.022, bz, swRockerMat, false, colNode);
    });

    // Vertical white PVC twin conduit channel running straight up pillar West face center to crown molding (00:16)
    const condTopY = CH - 0.10;
    const condBotY = swY + 0.068;
    const condH    = condTopY - condBotY;
    box('col_conduit_channel_l', 0.018, condH, 0.018, faceX - 0.009, condBotY + condH / 2, pZ - 0.010, whiteEnamel, false, colNode);
    box('col_conduit_channel_r', 0.018, condH, 0.018, faceX - 0.009, condBotY + condH / 2, pZ + 0.010, whiteEnamel, false, colNode);
    box('col_conduit_seam',      0.020, condH, 0.003, faceX - 0.010, condBotY + condH / 2, pZ,         swBorderMat, false, colNode);
  };
  buildCentralPillar();

  // ─── 3. Glass-Top Logbook Reception Desk (00:02 & 00:07–00:12) ──────────────
  const buildLogbookReceptionDesk = () => {
    const deskNode = new BABYLON.TransformNode('logbook_desk_node', scene);
    deskNode.parent = root;

    // Sits directly behind the right (West) glass partition (00:02 & 00:07-00:12)
    const dX = -9.65;
    const dZ = 9.95;
    const dW = 1.15;
    const dD = 0.54;
    const dH = 0.75;

    deskNode.position = new BABYLON.Vector3(dX, 0, dZ);

    // Authentic seafoam/green-tinted beveled tempered glass tabletop on silver standoffs (00:07-00:12)
    const temperedGlass = mat('lb_tempered_glass', 0.68, 0.88, 0.80, { alpha: 0.46, spec: 0.95, power: 64 });
    box('lb_glass_top', dW, 0.016, dD, 0, dH - 0.008, 0, temperedGlass, true, deskNode);

    const frameMat = silverMetal;
    const panelMat = mat('lb_modesty_panel', 0.72, 0.74, 0.76, { spec: 0.45, power: 36 });

    // 4 Chrome glass-top standoff pucks
    [[-dW / 2 + 0.08, dD / 2 - 0.06], [dW / 2 - 0.08, dD / 2 - 0.06],
     [-dW / 2 + 0.08, -dD / 2 + 0.06], [dW / 2 - 0.08, -dD / 2 + 0.06]].forEach(([sx, sz], i) => {
      cyl(`lb_standoff_${i}`, 0.035, 0.035, 0.03, sx, dH - 0.03, sz, frameMat, false, deskNode);
    });

    // Sub-top frame rails
    const subY = dH - 0.055;
    box('lb_frame_f', dW - 0.06, 0.028, 0.028, 0, subY,  dD / 2 - 0.035, frameMat, false, deskNode);
    box('lb_frame_b', dW - 0.06, 0.028, 0.028, 0, subY, -dD / 2 + 0.035, frameMat, false, deskNode);
    box('lb_frame_l', 0.028, 0.028, dD - 0.06, -dW / 2 + 0.035, subY, 0, frameMat, false, deskNode);
    box('lb_frame_r', 0.028, 0.028, dD - 0.06,  dW / 2 - 0.035, subY, 0, frameMat, false, deskNode);

    // Brushed metallic-grey front modesty apron & side panels
    box('lb_modesty_front', dW - 0.08, 0.34, 0.015, 0, subY - 0.18, -dD / 2 + 0.04, panelMat, false, deskNode);
    box('lb_modesty_left',  0.015, 0.34, dD - 0.08, -dW / 2 + 0.035, subY - 0.18, 0, panelMat, false, deskNode);
    box('lb_modesty_right', 0.015, 0.34, dD - 0.08,  dW / 2 - 0.035, subY - 0.18, 0, panelMat, false, deskNode);

    // Sturdy square metallic legs
    const legH = subY;
    box('lb_leg_fl', 0.035, legH, 0.035, -dW / 2 + 0.035, legH / 2,  dD / 2 - 0.035, frameMat, false, deskNode);
    box('lb_leg_fr', 0.035, legH, 0.035,  dW / 2 - 0.035, legH / 2,  dD / 2 - 0.035, frameMat, false, deskNode);
    box('lb_leg_bl', 0.035, legH, 0.035, -dW / 2 + 0.035, legH / 2, -dD / 2 + 0.035, frameMat, false, deskNode);
    box('lb_leg_br', 0.035, legH, 0.035,  dW / 2 - 0.035, legH / 2, -dD / 2 + 0.035, frameMat, false, deskNode);

    // Green-tinted laminated guideline sheet on left of glass top (visible in 00:07-00:08)
    box('lb_lam_sheet', 0.24, 0.002, 0.30, -0.32, dH + 0.001, 0.04, mat('lb_lam_grn', 0.78, 0.90, 0.80), false, deskNode);

    // Green-Bordered Desktop Standee Sign (00:08-00:11)
    const signW = 0.26;
    const signH = 0.18;
    const dtSign = new BABYLON.DynamicTexture('dt_logbook_sign', { width: 512, height: 350 }, scene, false);
    const sCtx = dtSign.getContext();

    sCtx.fillStyle = '#146b3a';
    sCtx.fillRect(0, 0, 512, 350);
    sCtx.fillStyle = '#f4f7f4';
    sCtx.fillRect(18, 18, 476, 314);
    sCtx.strokeStyle = '#146b3a';
    sCtx.lineWidth = 4;
    sCtx.strokeRect(26, 26, 460, 298);

    sCtx.fillStyle = '#1c3b2b';
    sCtx.textAlign = 'center';
    sCtx.font = 'bold 28px Arial, sans-serif';
    sCtx.fillText('PLEASE LOG IN ON THE', 256, 68);
    sCtx.font = '900 34px "Arial Black", Arial, sans-serif';
    sCtx.fillText('LOGBOOK BEFORE', 256, 112);
    sCtx.font = 'bold 28px Arial, sans-serif';
    sCtx.fillText('USING THE COMPUTER', 256, 154);

    sCtx.fillStyle = '#d8cbb8';
    sCtx.fillRect(150, 200, 212, 95);
    sCtx.fillStyle = '#ffffff';
    sCtx.fillRect(162, 208, 188, 78);
    sCtx.strokeStyle = '#90a498';
    sCtx.lineWidth = 2;
    for (let r = 222; r < 280; r += 14) {
      sCtx.beginPath();
      sCtx.moveTo(172, r);
      sCtx.lineTo(340, r);
      sCtx.stroke();
    }
    sCtx.fillStyle = '#d49b72';
    sCtx.beginPath();
    sCtx.arc(285, 245, 22, 0, Math.PI * 2);
    sCtx.fill();
    sCtx.strokeStyle = '#1a3c70';
    sCtx.lineWidth = 6;
    sCtx.beginPath();
    sCtx.moveTo(245, 262);
    sCtx.lineTo(295, 215);
    sCtx.stroke();
    dtSign.update();

    const signMat = new BABYLON.StandardMaterial('mat_logbook_sign', scene);
    signMat.diffuseTexture  = dtSign;
    signMat.emissiveColor   = new BABYLON.Color3(0.90, 0.90, 0.90);
    signMat.disableLighting = true;
    signMat.backFaceCulling = false;

    const signBox = box('lb_sign_stand', signW + 0.015, signH + 0.015, 0.015, 0.30, dH + signH / 2 + 0.01, -0.06, mat('lb_sframe', 0.12, 0.42, 0.22), false, deskNode);
    signBox.rotation.x = 0.10;
    signBox.rotation.y = 0.22;

    const signPlane = BABYLON.MeshBuilder.CreatePlane('lb_sign_face', { width: signW, height: signH }, scene);
    signPlane.parent = signBox;
    signPlane.position = new BABYLON.Vector3(0, 0, -0.009);
    signPlane.material = signMat;

    const signPlaneNorth = BABYLON.MeshBuilder.CreatePlane('lb_sign_face_n', { width: signW, height: signH }, scene);
    signPlaneNorth.parent = signBox;
    signPlaneNorth.position = new BABYLON.Vector3(0, 0, 0.009);
    signPlaneNorth.rotation.y = Math.PI;
    signPlaneNorth.material = signMat;

    box('lb_sign_base', signW + 0.02, 0.012, 0.09, 0.30, dH + 0.006, -0.06, whiteEnamel, false, deskNode);

    // Yellow Manila Folder + Open Student Logbook Ledger Notebook + Black Pen (00:07-00:08)
    box('lb_yellow_folder', 0.38, 0.004, 0.28, -0.02, dH + 0.002, -0.04, mat('lb_y_folder', 0.94, 0.84, 0.36), false, deskNode);

    const dtBook = new BABYLON.DynamicTexture('dt_logbook_pages', { width: 512, height: 384 }, scene, false);
    const bCtx = dtBook.getContext();
    bCtx.fillStyle = '#f8f8fa';
    bCtx.fillRect(0, 0, 512, 384);
    bCtx.fillStyle = '#d0d0d5';
    bCtx.fillRect(254, 0, 4, 384);
    bCtx.strokeStyle = '#c4c8d0';
    bCtx.lineWidth = 2;
    for (let r = 30; r < 380; r += 24) {
      bCtx.beginPath();
      bCtx.moveTo(10, r);
      bCtx.lineTo(502, r);
      bCtx.stroke();
    }
    bCtx.fillStyle = '#303038';
    bCtx.font = 'bold 16px Arial, sans-serif';
    bCtx.fillText('DATE', 20, 22);
    bCtx.fillText('STUDENT ID', 70, 22);
    bCtx.fillText('NAME', 160, 22);
    bCtx.fillText('PC NO.', 270, 22);
    bCtx.fillText('TIME IN', 335, 22);
    bCtx.fillText('TIME OUT', 415, 22);
    dtBook.update();

    const bookMat = new BABYLON.StandardMaterial('mat_logbook_pages', scene);
    bookMat.diffuseTexture = dtBook;

    const bookPlane = BABYLON.MeshBuilder.CreatePlane('lb_book_face', { width: 0.34, height: 0.24 }, scene);
    bookPlane.parent = deskNode;
    bookPlane.position = new BABYLON.Vector3(-0.04, dH + 0.010, -0.03);
    bookPlane.rotation.x = Math.PI / 2;
    bookPlane.rotation.y = 0.16;
    bookPlane.material = bookMat;

    box('lb_book_cover', 0.36, 0.006, 0.26, -0.04, dH + 0.006, -0.03, mat('lb_cover', 0.15, 0.12, 0.10), false, deskNode);
    const pen = cyl('lb_pen', 0.008, 0.008, 0.15, 0.02, dH + 0.012, -0.08, blackPlastic, false, deskNode);
    pen.rotation.z = Math.PI / 2;
    pen.rotation.y = -0.35;

    // Authentic Arched-Frame Oval-Back Reception Chair (00:08-00:11 Behind Glass Desk)
    const rchNode = new BABYLON.TransformNode('lb_oval_chair_node', scene);
    rchNode.parent = deskNode;
    rchNode.position = new BABYLON.Vector3(0.08, 0, 0.34);
    const camelPadMat = mat('lb_camel_pad', 0.66, 0.48, 0.28, { spec: 0.22 });
    const seatH = 0.44;
    cyl('lb_ch_seat', 0.40, 0.40, 0.04, 0, seatH, 0, camelPadMat, false, rchNode, 20);
    [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].forEach(([lx, lz], i) => {
      cyl(`lb_ch_leg_${i}`, 0.022, 0.022, seatH, lx, seatH / 2, lz, blackPlastic, false, rchNode);
    });
    // Black metal arched backrest hoop + vertical camel backrest pad (00:09-00:11)
    cyl('lb_ch_post_l', 0.02, 0.02, 0.46, -0.17, seatH + 0.23, 0.17, blackPlastic, false, rchNode);
    cyl('lb_ch_post_r', 0.02, 0.02, 0.46,  0.17, seatH + 0.23, 0.17, blackPlastic, false, rchNode);
    const archTop = BABYLON.MeshBuilder.CreateTorus('lb_ch_arch', { diameter: 0.34, thickness: 0.02, tessellation: 24 }, scene);
    archTop.parent = rchNode;
    archTop.position = new BABYLON.Vector3(0, seatH + 0.44, 0.17);
    archTop.rotation.x = Math.PI / 2;
    archTop.material = blackPlastic;
    const ovalPad = box('lb_ch_oval_pad', 0.14, 0.36, 0.035, 0, seatH + 0.26, 0.17, camelPadMat, false, rchNode);
  };
  buildLogbookReceptionDesk();

  // ─── 4. West Wall 5-Station Computer Carrels, Maroon Chairs & Brown Door (00:06–00:13) ─
  const buildWestWallCarrelRow = () => {
    const westNode = new BABYLON.TransformNode('west_carrel_row_node', scene);
    westNode.parent = root;

    const wallX = -11.22;
    const cW    = 0.70; // carrel width along Z
    const cD    = 0.56; // carrel depth along X
    const cH    = 0.74; // desktop height
    const divH  = 0.50; // divider height
    const carrelStartX = wallX + cD / 2; // -10.94m

    // White Structural Corner Wall Pilaster in NW Corner (00:09-00:10, where West wall meets North glass partition)
    box('nw_corner_pilaster', 0.34, CH, 0.36, wallX + 0.17, CH / 2, 10.42, wallWhite, true, westNode);
    box('nw_corner_pil_base', 0.36, 0.10, 0.38, wallX + 0.17, 0.05, 10.42, woodTrim, false, westNode);
    box('nw_corner_pil_crown', 0.38, 0.10, 0.40, wallX + 0.17, CH - 0.06, 10.42, woodTrim, false, westNode);

    // Row of 5 Carrels along West Wall from Z = 6.95 (right beside brown door conduit) to Z = 9.75 (flush against NW pilaster)
    const carrelZList = [6.95, 7.65, 8.35, 9.05, 9.75];
    const carrelNums  = [1, 2, 3, 4, 5];

    carrelNums.forEach((num, idx) => {
      const cz = carrelZList[idx];
      const cNode = new BABYLON.TransformNode(`west_carrel_${num}`, scene);
      cNode.parent = westNode;
      cNode.position = new BABYLON.Vector3(carrelStartX, 0, cz);

      // Desktop & under-desk keyboard shelf slot (00:07-00:09)
      box(`wc_desk_${num}`, cD, 0.03, cW - 0.03, 0, cH - 0.015, 0, cherryWood, true, cNode);
      box(`wc_ktray_${num}`, cD - 0.06, 0.02, cW - 0.06, 0.02, cH - 0.10, 0, cherryWood, false, cNode);
      box(`wc_back_${num}`, 0.02, cH, cW - 0.03, -cD / 2 + 0.01, cH / 2, 0, cherryWood, false, cNode);

      box(`wc_div_s_${num}`, cD + 0.04, cH + divH, 0.025, 0.02, (cH + divH) / 2, -cW / 2 + 0.012, cherryWood, true, cNode);
      if (idx === carrelNums.length - 1) {
        box(`wc_div_n_${num}`, cD + 0.04, cH + divH, 0.025, 0.02, (cH + divH) / 2, cW / 2 - 0.012, cherryWood, true, cNode);
      }

      const dtBadge = new BABYLON.DynamicTexture(`dt_wnum_${num}`, { width: 128, height: 128 }, scene, false);
      const bCtx = dtBadge.getContext();
      bCtx.fillStyle = '#ffffff';
      bCtx.fillRect(0, 0, 128, 128);
      bCtx.strokeStyle = '#202024';
      bCtx.lineWidth = 6;
      bCtx.strokeRect(4, 4, 120, 120);
      bCtx.fillStyle = '#101014';
      bCtx.font = '900 76px "Arial Black", Arial, sans-serif';
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillText(String(num), 64, 64);
      dtBadge.update();

      const bMat = new BABYLON.StandardMaterial(`mat_wnbadge_${num}`, scene);
      bMat.diffuseTexture  = dtBadge;
      bMat.emissiveColor   = new BABYLON.Color3(0.92, 0.92, 0.92);
      bMat.disableLighting = true;

      const badge = BABYLON.MeshBuilder.CreatePlane(`wbadge_p_${num}`, { width: 0.10, height: 0.07 }, scene);
      badge.parent = cNode;
      badge.position = new BABYLON.Vector3(cD / 2 - 0.04, cH + divH - 0.06, -cW / 2 + 0.028);
      badge.rotation.y = Math.PI;
      badge.material = bMat;

      // Screen states matching 00:07-00:09:
      // Carrel 3 = bright white document screen; Carrel 4 = glowing Windows 10 blue wallpaper + white extension bar; Carrel 5 = dark/standby screen
      let scr = screenOffMat;
      if (num === 3) scr = docScreenMat;
      else if (num === 4) {
        scr = win10Mat;
        box('wc_ext_cord_4', 0.06, 0.025, 0.18, -0.06, cH + 0.012, -0.22, whiteEnamel, false, cNode);
      }
      addComputerSetup(`wc_st_${num}`, -0.02, cH, 0, -Math.PI / 2, cNode, scr);

      // Authentic Maroon/Burgundy Molded Monobloc Chairs at all West Wall Carrels (00:07-00:09 & 00:11-00:12!)
      addMoldedPodChair(`wc_ch_${num}`, carrelStartX + cD / 2 + 0.24, cz, -Math.PI / 2, maroonPlastic, westNode);
    });

    // Framed Wall Notices above Carrels 3 & 4 (00:07-00:08)
    const noticeY = 1.82;
    const noticeX = wallX + 0.015;

    // Notice 1: "SILENCE PLEASE" (Blue Border)
    const dtNotice1 = new BABYLON.DynamicTexture('dt_notice_silence', { width: 256, height: 256 }, scene, false);
    const n1Ctx = dtNotice1.getContext();
    n1Ctx.fillStyle = '#f8f9fa';
    n1Ctx.fillRect(0, 0, 256, 256);
    n1Ctx.fillStyle = '#1d5a96';
    n1Ctx.fillRect(8, 8, 240, 56);
    n1Ctx.fillStyle = '#ffffff';
    n1Ctx.font = '900 24px Arial, sans-serif';
    n1Ctx.textAlign = 'center';
    n1Ctx.fillText('SILENCE PLEASE', 128, 44);
    n1Ctx.strokeStyle = '#1d5a96';
    n1Ctx.lineWidth = 6;
    n1Ctx.strokeRect(8, 8, 240, 240);
    n1Ctx.fillStyle = '#202024';
    n1Ctx.font = 'bold 16px Arial, sans-serif';
    n1Ctx.fillText('OBSERVE PROPER', 128, 108);
    n1Ctx.fillText('LIBRARY DECORUM', 128, 138);
    n1Ctx.fillText('KEEP VOICES LOW', 128, 168);
    n1Ctx.fillText('AT ALL TIMES', 128, 198);
    dtNotice1.update();

    const n1Mat = new BABYLON.StandardMaterial('mat_n1_silence', scene);
    n1Mat.diffuseTexture  = dtNotice1;
    n1Mat.emissiveColor   = new BABYLON.Color3(0.85, 0.85, 0.85);
    n1Mat.disableLighting = true;

    box('notice_1_backing', 0.012, 0.26, 0.32, wallX + 0.006, noticeY, 8.20, mat('n1_frm', 0.18, 0.42, 0.68), false, westNode);
    const pNotice1 = BABYLON.MeshBuilder.CreatePlane('p_notice_silence', { width: 0.30, height: 0.24 }, scene);
    pNotice1.parent = westNode;
    pNotice1.position = new BABYLON.Vector3(noticeX, noticeY, 8.20);
    pNotice1.rotation.y = Math.PI / 2;
    pNotice1.material = n1Mat;

    // Notice 2: "NO FOOD & DRINK ALLOWED" (Yellow & Red Frame)
    const dtNotice2 = new BABYLON.DynamicTexture('dt_notice_nofood', { width: 256, height: 256 }, scene, false);
    const n2Ctx = dtNotice2.getContext();
    n2Ctx.fillStyle = '#fffdf0';
    n2Ctx.fillRect(0, 0, 256, 256);
    n2Ctx.fillStyle = '#d92518';
    n2Ctx.fillRect(12, 12, 232, 48);
    n2Ctx.fillStyle = '#ffffff';
    n2Ctx.font = '900 22px Arial, sans-serif';
    n2Ctx.textAlign = 'center';
    n2Ctx.fillText('NO FOOD OR DRINK', 128, 44);
    n2Ctx.strokeStyle = '#d49a18';
    n2Ctx.lineWidth = 10;
    n2Ctx.strokeRect(5, 5, 246, 246);
    n2Ctx.strokeStyle = '#d92518';
    n2Ctx.lineWidth = 8;
    n2Ctx.beginPath();
    n2Ctx.arc(128, 146, 44, 0, Math.PI * 2);
    n2Ctx.stroke();
    n2Ctx.beginPath();
    n2Ctx.moveTo(96, 114);
    n2Ctx.lineTo(160, 178);
    n2Ctx.stroke();
    n2Ctx.fillStyle = '#303038';
    n2Ctx.fillRect(116, 124, 24, 42);
    n2Ctx.fillStyle = '#d92518';
    n2Ctx.font = 'bold 16px Arial, sans-serif';
    n2Ctx.fillText('STRICTLY PROHIBITED', 128, 224);
    dtNotice2.update();

    const n2Mat = new BABYLON.StandardMaterial('mat_n2_nofood', scene);
    n2Mat.diffuseTexture  = dtNotice2;
    n2Mat.emissiveColor   = new BABYLON.Color3(0.85, 0.85, 0.85);
    n2Mat.disableLighting = true;

    box('notice_2_backing', 0.012, 0.26, 0.32, wallX + 0.006, noticeY, 8.58, mat('n2_frm', 0.82, 0.62, 0.12), false, westNode);
    const pNotice2 = BABYLON.MeshBuilder.CreatePlane('p_notice_nofood', { width: 0.30, height: 0.24 }, scene);
    pNotice2.parent = westNode;
    pNotice2.position = new BABYLON.Vector3(noticeX, noticeY, 8.58);
    pNotice2.rotation.y = Math.PI / 2;
    pNotice2.material = n2Mat;

    // Vertical corrugated electrical conduit pipes flanking the brown door (00:06 & 00:13)
    cyl('w_corner_conduit_n', 0.028, 0.028, CH - 0.10, wallX + 0.02, (CH - 0.10) / 2, 6.52, silverMetal, false, westNode);
    cyl('w_corner_conduit_s', 0.028, 0.028, CH - 0.10, wallX + 0.02, (CH - 0.10) / 2, 5.26, silverMetal, false, westNode);

    // Solid Brown Wooden Door (00:06 & 00:13 at Z = 5.95, flush on wallX = -11.22)
    const doorZ = 5.95;
    const doorW = 0.82;
    const doorH = 2.12;
    const doorFrameW = 0.05;

    box('w_door_frame_t', 0.06, doorFrameW, doorW + doorFrameW * 2, wallX + 0.03, doorH + doorFrameW / 2, doorZ, darkWood, false, westNode);
    box('w_door_frame_l', 0.06, doorH, doorFrameW, wallX + 0.03, doorH / 2, doorZ - doorW / 2 - doorFrameW / 2, darkWood, false, westNode);
    box('w_door_frame_r', 0.06, doorH, doorFrameW, wallX + 0.03, doorH / 2, doorZ + doorW / 2 + doorFrameW / 2, darkWood, false, westNode);

    const doorPanelMat = mat('w_door_panel_brown', 0.36, 0.19, 0.10, { spec: 0.22, power: 28 });
    box('w_door_leaf', 0.04, doorH, doorW, wallX + 0.02, doorH / 2, doorZ, doorPanelMat, true, westNode);

    cyl('w_door_handle_rose', 0.055, 0.055, 0.015, wallX + 0.045, 1.00, doorZ - doorW / 2 + 0.10, silverMetal, false, westNode);
    box('w_door_handle_bar', 0.015, 0.02, 0.11, wallX + 0.06, 1.00, doorZ - doorW / 2 + 0.14, silverMetal, false, westNode);
  };
  buildWestWallCarrelRow();

  // ─── 5. North Wall Computer Carrel Row Behind Pillar, Trash Bin & Card Catalog (00:16–00:17) ─
  const buildNorthWestArea = () => {
    const nwNode = new BABYLON.TransformNode('nw_area_node', scene);
    nwNode.parent = root;

    // 4 Contiguous Study Carrels (#19 to #22) lined up along the North Partition/Wall behind the Pillar (00:16-00:17)
    // Spans X = -7.15 to -4.15 along Z = 10.12 (safely East of the doorway at X = -7.48)
    const cW   = 0.74;
    const cD   = 0.54;
    const cH   = 0.74;
    const divH = 0.50;
    const northCarrelZ = 10.12;
    const northCarrelNums = [19, 20, 21, 22];

    northCarrelNums.forEach((num, idx) => {
      const cx = -6.95 + idx * cW;
      box(`nc_desk_${num}`,  cW - 0.025, 0.03, cD, cx, cH - 0.015, northCarrelZ, cherryWood, true, nwNode);
      box(`nc_tray_${num}`,  0.46, 0.018, 0.26, cx, cH - 0.085, northCarrelZ - 0.06, cherryWood, false, nwNode);
      box(`nc_back_${num}`,  cW - 0.025, cH + divH, 0.02, cx, (cH + divH) / 2, northCarrelZ + cD / 2 - 0.01, cherryWood, false, nwNode);
      box(`nc_div_l_${num}`, 0.025, cH + divH, cD, cx - cW / 2 + 0.012, (cH + divH) / 2, northCarrelZ, cherryWood, true, nwNode);
      if (idx === northCarrelNums.length - 1) {
        box(`nc_div_r_${num}`, 0.025, cH + divH, cD, cx + cW / 2 - 0.012, (cH + divH) / 2, northCarrelZ, cherryWood, true, nwNode);
      }

      const dtN = new BABYLON.DynamicTexture(`dt_cnum_${num}`, { width: 128, height: 128 }, scene, false);
      const ctxN = dtN.getContext();
      ctxN.fillStyle = '#ffffff';
      ctxN.fillRect(0, 0, 128, 128);
      ctxN.strokeStyle = '#202024';
      ctxN.lineWidth = 6;
      ctxN.strokeRect(4, 4, 120, 120);
      ctxN.fillStyle = '#101014';
      ctxN.font = '900 68px "Arial Black", Arial, sans-serif';
      ctxN.textAlign = 'center';
      ctxN.textBaseline = 'middle';
      ctxN.fillText(String(num), 64, 64);
      dtN.update();

      const mN = new BABYLON.StandardMaterial(`mat_nbadge_${num}`, scene);
      mN.diffuseTexture  = dtN;
      mN.emissiveColor   = new BABYLON.Color3(0.92, 0.92, 0.92);
      mN.disableLighting = true;

      const bN = BABYLON.MeshBuilder.CreatePlane(`badge_p_${num}`, { width: 0.10, height: 0.07 }, scene);
      bN.parent = nwNode;
      bN.position = new BABYLON.Vector3(cx - cW / 2 + 0.025, cH + divH - 0.05, northCarrelZ - cD / 2 - 0.005);
      bN.rotation.y = Math.PI;
      bN.material = mN;

      addComputerSetup(`nc_pc_${num}`, cx, cH, northCarrelZ + 0.04, Math.PI, nwNode, screenOffMat);
      addMoldedPodChair(`nc_ch_${num}`, cx, northCarrelZ - 0.42, Math.PI, (idx % 2 === 0) ? maroonPlastic : grayPlastic, nwNode);
    });

    // Black plastic wastebasket on floor at the West end of Carrel #19 (prominent in 00:16-00:17 bottom-left!)
    cyl('wastebasket_rim', 0.25, 0.24, 0.025, -7.42, 0.33, 9.82, blackPlastic, false, nwNode, 20);
    cyl('wastebasket', 0.24, 0.18, 0.34, -7.42, 0.17, 9.82, blackPlastic, false, nwNode, 20);

    // Vintage Multi-Drawer Library Card Catalog Cabinet along the North Wall behind the carrels (00:17 background)
    const ccX = -3.65;
    const ccZ = 10.22;
    const ccW = 0.88;
    const ccD = 0.42;
    const ccH = 1.44;

    box('cc_body', ccW, ccH, ccD, ccX, ccH / 2, ccZ, oakWood, true, nwNode);
    box('cc_top_molding', ccW + 0.04, 0.045, ccD + 0.04, ccX, ccH + 0.022, ccZ, woodTrim, false, nwNode);

    const numRows = 6;
    const numCols = 5;
    const drawW = (ccW - 0.06) / numCols;
    const drawH = (ccH - 0.22) / numRows;

    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const dx = ccX - ccW / 2 + 0.03 + c * drawW + drawW / 2;
        const dy = 0.14 + r * drawH + drawH / 2;
        const dz = ccZ - ccD / 2 - 0.006;

        box(`cc_df_${r}_${c}`, drawW - 0.012, drawH - 0.012, 0.01, dx, dy, dz, oakWood, false, nwNode);
        box(`cc_bh_${r}_${c}`, drawW * 0.44, 0.022, 0.012, dx, dy + 0.01, dz - 0.008, brassMat, false, nwNode);
        box(`cc_lbl_${r}_${c}`, drawW * 0.36, 0.014, 0.014, dx, dy + 0.01, dz - 0.010, whiteEnamel, false, nwNode);
      }
    }
  };
  buildNorthWestArea();

  // ─── 6. Three 4-Quadrant Round Wooden Carrel Pods (00:04–00:06 & 00:13–00:16) ─
  const buildRoundCarrelPod = (px, pz, podId, hasMonitors = false) => {
    const podNode = new BABYLON.TransformNode('pod_' + podId, scene);
    podNode.parent = root;
    podNode.position = new BABYLON.Vector3(px, 0, pz);

    const radius = 0.65; // Authentic 1.30m diameter compact collegiate study pod
    const tableH = 0.74;

    // Circular golden-cherry wood tabletop
    cyl(`pod_table_${podId}`, radius * 2, radius * 2, 0.036, 0, tableH - 0.018, 0, cherryWood, true, podNode, 36);
    // Center white/silver cable grommet cap on tabletop (visible in 00:06 & 00:13)
    cyl(`pod_grommet_${podId}`, 0.07, 0.07, 0.012, 0, tableH + 0.004, 0, whiteEnamel, false, podNode, 16);

    // Center slatted wooden hub column under tabletop (visible through knee-space in 00:06 & 00:13)
    for (let s = -2; s <= 2; s++) {
      box(`pod_hub_slat_${podId}_${s}`, 0.02, tableH - 0.04, 0.24, s * 0.04, (tableH - 0.04) / 2, 0, whiteEnamel, false, podNode);
    }

    const finThick = 0.024;
    const finH     = 0.50; // Quarter-circle arch rises smoothly to Y = 1.24m at center (00:06, 00:13, 00:15)
    const numSegs  = 10;
    const segW     = (radius - 0.02) / numSegs;

    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2 + Math.PI / 4; // Aligned at 45° diagonals so quadrants face N, S, E, W (00:06 & 00:13!)
      const fNode = new BABYLON.TransformNode(`pod_fin_node_${podId}_${i}`, scene);
      fNode.parent = podNode;
      fNode.rotation.y = angle;

      // Smooth quarter-circle arch fin from center (r=0) to outer rim (r=radius-0.02)
      for (let s = 0; s < numSegs; s++) {
        const rMid = (s + 0.5) * segW;
        const ratio = Math.min(1, rMid / (radius - 0.01));
        const hSeg = Math.max(0.04, finH * Math.sqrt(Math.max(0, 1 - ratio * ratio)));
        box(`pod_fin_arch_${podId}_${i}_${s}`, segW + 0.004, hSeg, finThick, rMid, tableH + hSeg / 2, 0, cherryWood, (s < 3), fNode);
      }

      // Under-table radial wooden leg panel & side storage shelf cubby (00:06 & 00:13)
      box(`pod_under_${podId}_${i}`, radius - 0.04, tableH - 0.04, 0.026, (radius - 0.04) / 2, (tableH - 0.04) / 2, 0, cherryWood, true, fNode);
      box(`pod_cubby_side_${podId}_${i}`, 0.22, tableH - 0.04, 0.16, radius - 0.14, (tableH - 0.04) / 2, 0.08, cherryWood, false, fNode);
      box(`pod_cubby_sh_${podId}_${i}`, 0.20, 0.02, 0.15, radius - 0.14, 0.36, 0.08, cherryWood, false, fNode);
    }

    for (let q = 0; q < 4; q++) {
      const qAngle = (q * Math.PI) / 2; // Chairs at N, E, S, W quadrants (matching 00:06 & 00:13!)
      if (hasMonitors && (q === 1 || q === 3)) {
        const compDist = 0.36;
        const cx = Math.sin(qAngle) * compDist;
        const cz = Math.cos(qAngle) * compDist;
        addComputerSetup(`pod_${podId}_st_${q}`, cx, tableH, cz, qAngle + Math.PI, podNode, screenOffMat);
      }

      const chairDist = 0.66;
      const chX = Math.sin(qAngle) * chairDist;
      const chZ = Math.cos(qAngle) * chairDist;
      const cMat = (podId === '2' && q === 2) ? maroonPlastic : grayPlastic;
      addMoldedPodChair(`pod_${podId}_ch_${q}`, chX, chZ, qAngle, cMat, podNode);
    }
  };

  // Three authentic 4-quadrant round wooden carrel pods across the room (00:04-00:06 & 00:13-00:16):
  // 1. West Pod (-9.15, 7.75): right between the Logbook Desk, West brown door & South carrels (00:06 & 00:13, no monitors)
  // 2. Center Pod (-5.15, 7.65): just South-East of the white pillar (00:04 & 00:15-00:16)
  // 3. East Pod (-2.15, 7.80): in front of the East 4-bay window & white standing AC tower (00:15-00:16)
  buildRoundCarrelPod(-9.15, 7.75, '1', false);
  buildRoundCarrelPod(-5.15, 7.65, '2', false);
  buildRoundCarrelPod(-2.15, 7.80, '3', true);

  // ─── 7. Perimeter Numbered Carrels along South Wall (00:04–00:06 & 00:13–00:15) ─
  const buildSouthWallCarrelRow = () => {
    const rowNode = new BABYLON.TransformNode('south_carrel_row_node', scene);
    rowNode.parent = root;

    const wallZ   = ROOM_Z_MIN; // Z = 5.15 (authentic South wall face)
    const deskW   = 0.78;
    const deskD   = 0.55;
    const deskH   = 0.74;
    const divH    = 0.50;
    const deskCZ  = wallZ + deskD / 2; // 5.425m

    // South-West Corner Utility Carrel next to Brown Door (00:06 & 00:13 Far Left shows vertical black ATX CPU Tower on desk)
    const swCornerX = -10.78;
    box('sw_desk', 0.78, 0.03, deskD, swCornerX, deskH - 0.015, deskCZ, cherryWood, true, rowNode);
    box('sw_back', 0.78, deskH + divH, 0.02, swCornerX, (deskH + divH) / 2, wallZ + 0.01, cherryWood, false, rowNode);
    box('sw_div_r', 0.025, deskH + divH, deskD, swCornerX + 0.39, (deskH + divH) / 2, deskCZ, cherryWood, true, rowNode);
    // Vertical black ATX CPU Tower + Monitor with white document screen on SW desk (00:06 & 00:13)
    box('sw_atx_tower', 0.19, 0.41, 0.40, swCornerX + 0.24, deskH + 0.205, deskCZ - 0.02, blackPlastic, false, rowNode);
    box('sw_atx_front_bezel', 0.17, 0.38, 0.01, swCornerX + 0.24, deskH + 0.205, deskCZ + 0.182, silverMetal, false, rowNode);
    addComputerSetup('sw_pc', swCornerX - 0.08, deskH, deskCZ - 0.05, 0, rowNode, docScreenMat);
    addWoodStudyChair('sw_ch', swCornerX - 0.06, deskCZ + deskD / 2 + 0.26, 0, rowNode);

    // Continuous Row of 9 Carrels (numbered 9 through 17) along the South Wall (X = -9.90 to -3.66)
    const carrelNumbers = [9, 10, 11, 12, 13, 14, 15, 16, 17];
    const startX = -9.90;

    carrelNumbers.forEach((num, idx) => {
      const cx = startX + idx * deskW;
      const cNode = new BABYLON.TransformNode(`wall_carrel_${num}`, scene);
      cNode.parent = rowNode;
      cNode.position = new BABYLON.Vector3(cx, 0, deskCZ);

      box(`c_desk_${num}`, deskW - 0.03, 0.03, deskD, 0, deskH - 0.015, 0, cherryWood, true, cNode);
      box(`c_kbtray_${num}`, 0.48, 0.018, 0.26, 0, deskH - 0.085, 0.08, cherryWood, false, cNode);
      box(`c_back_${num}`, deskW - 0.03, deskH + divH, 0.02, 0, (deskH + divH) / 2, -deskD / 2 + 0.01, cherryWood, false, cNode);

      box(`c_div_l_${num}`, 0.025, deskH + divH, deskD + 0.04, -deskW / 2 + 0.012, (deskH + divH) / 2, 0.02, cherryWood, true, cNode);
      if (idx === carrelNumbers.length - 1) {
        box(`c_div_r_${num}`, 0.025, deskH + divH, deskD + 0.04, deskW / 2 - 0.012, (deskH + divH) / 2, 0.02, cherryWood, true, cNode);
      }

      const numBadgeW = 0.11;
      const numBadgeH = 0.075;
      const dtBadge = new BABYLON.DynamicTexture(`dt_cnum_${num}`, { width: 128, height: 128 }, scene, false);
      const bCtx = dtBadge.getContext();
      bCtx.fillStyle = '#ffffff';
      bCtx.fillRect(0, 0, 128, 128);
      bCtx.strokeStyle = '#202024';
      bCtx.lineWidth = 6;
      bCtx.strokeRect(4, 4, 120, 120);
      bCtx.fillStyle = '#101014';
      bCtx.font = '900 72px "Arial Black", Arial, sans-serif';
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillText(String(num), 64, 64);
      dtBadge.update();

      const badgeMat = new BABYLON.StandardMaterial(`mat_nbadge_${num}`, scene);
      badgeMat.diffuseTexture  = dtBadge;
      badgeMat.emissiveColor   = new BABYLON.Color3(0.95, 0.95, 0.95);
      badgeMat.disableLighting = true;

      const badgePlane = BABYLON.MeshBuilder.CreatePlane(`badge_p_${num}`, { width: numBadgeW, height: numBadgeH }, scene);
      badgePlane.parent = cNode;
      badgePlane.position = new BABYLON.Vector3(-deskW / 2 + 0.03, deskH + divH - 0.05, deskD / 2);
      badgePlane.rotation.y = Math.PI - 0.35;
      badgePlane.material = badgeMat;

      // Screen states matching 00:04-00:05 & 00:13-00:14:
      // Carrel 10 = Windows 10 blue wallpaper; Carrels 11 & 12 = white document screens; others = sleek dark standby screens
      let scr = screenOffMat;
      if (num === 10) scr = win10Mat;
      else if (num === 11 || num === 12) scr = docScreenMat;

      addComputerSetup(`wc_${num}`, 0, deskH, -0.05, 0, cNode, scr);

      // Authentic solid wood library chair with black padded cushion & vertical slats (00:04-00:05 & 00:14)
      addWoodStudyChair(`wc_ch_${num}`, cx, deskCZ + deskD / 2 + 0.28, 0, rowNode);
    });

    // Two Framed Wall Notices mounted side-by-side on the white South Wall above Carrels 11 & 12 (visible in 00:04 & 00:14!)
    const sNoticeY = 1.84;
    const sNoticeZ = wallZ + 0.016;
    box('s_notice_1_frm', 0.30, 0.24, 0.012, -7.82, sNoticeY, wallZ + 0.008, mat('sn1_f', 0.18, 0.42, 0.68), false, rowNode);
    const sp1 = BABYLON.MeshBuilder.CreatePlane('sp_notice_1', { width: 0.28, height: 0.22 }, scene);
    sp1.parent = rowNode;
    sp1.position = new BABYLON.Vector3(-7.82, sNoticeY, sNoticeZ);
    sp1.rotation.y = Math.PI;
    sp1.material = docScreenMat;

    box('s_notice_2_frm', 0.30, 0.24, 0.012, -7.46, sNoticeY, wallZ + 0.008, mat('sn2_f', 0.82, 0.62, 0.12), false, rowNode);
    const sp2 = BABYLON.MeshBuilder.CreatePlane('sp_notice_2', { width: 0.28, height: 0.22 }, scene);
    sp2.parent = rowNode;
    sp2.position = new BABYLON.Vector3(-7.46, sNoticeY, sNoticeZ);
    sp2.rotation.y = Math.PI;
    sp2.material = docScreenMat;
  };
  buildSouthWallCarrelRow();

  // ─── 8. East / Far Wall: Transparent 4-Bay Window into Reference Book Stacks & Standing AC Tower (Photo 1) ─
  const buildEastWallAndACTower = () => {
    const eastNode = new BABYLON.TransformNode('east_wall_node', scene);
    eastNode.parent = root;

    const wallX      = ROOM_X_MAX; // 0.47m (center of 0.20m wall; inner face = 0.37m, outer = 0.57m)
    const wallLen    = ROOM_DEPTH; // 5.50m (Z: 5.15 to 10.65)
    const midZ       = ROOM_MID_Z; // 7.90m
    const wallThick  = 0.20;
    const innerFaceX = wallX - wallThick / 2; // 0.37m

    // ──────────────────────────────────────────────────────────────────────────
    // A. Wall Cutout Structure (Window opening Z: 6.75 to 9.85, Y: 1.15 to 2.45)
    // ──────────────────────────────────────────────────────────────────────────
    const winZ       = 8.30;
    const winW       = 3.10; // Spans Z from 6.75 to 9.85
    const winBottomY = 1.15;
    const winTopY    = 2.45;
    const winH       = winTopY - winBottomY; // 1.30m
    const winZStart  = winZ - winW / 2; // 6.75m
    const winZEnd    = winZ + winW / 2; // 9.85m

    // 1. Wall segment BELOW window (Y: 0 to 1.15, Z: 6.75 to 9.85)
    box('ir_east_wall_bottom', wallThick, winBottomY, winW, wallX, winBottomY / 2, winZ, wallWhite, true, eastNode);

    // 2. Wall segment ABOVE window (Y: 2.45 to CH=3.20, Z: 6.75 to 9.85)
    const topH = CH - winTopY; // 0.75m
    box('ir_east_wall_top', wallThick, topH, winW, wallX, winTopY + topH / 2, winZ, wallWhite, true, eastNode);

    // 3. Wall segment SOUTH of window (Z: 5.15 to 6.75, full height floor to ceiling)
    const southLen = winZStart - ROOM_Z_MIN; // 6.75 - 5.15 = 1.60m
    const southMidZ = (ROOM_Z_MIN + winZStart) / 2; // 5.95m
    box('ir_east_wall_south', wallThick, CH, southLen, wallX, CH / 2, southMidZ, wallWhite, true, eastNode);

    // 4. Wall segment NORTH of window (Z: 9.85 to 10.65, full height floor to ceiling)
    const northLen = ROOM_Z_MAX - winZEnd; // 10.65 - 9.85 = 0.80m
    const northMidZ = (winZEnd + ROOM_Z_MAX) / 2; // 10.25m
    box('ir_east_wall_north', wallThick, CH, northLen, wallX, CH / 2, northMidZ, wallWhite, true, eastNode);

    // ──────────────────────────────────────────────────────────────────────────
    // B. Architectural Moldings & Perimeter Trims (Photo 1 - Zero Z-Fighting)
    // Inner wall face is at X = 0.37. Trims sit at X < 0.37 protruding into room.
    // ──────────────────────────────────────────────────────────────────────────
    // Crown molding along ceiling (protrudes from X=0.37 to X=0.29, Y: 3.09 to 3.19)
    box('ir_east_molding', 0.08, 0.10, wallLen, innerFaceX - 0.04, CH - 0.06, midZ, woodTrim, false, eastNode);

    // Secondary decorative wood trim band ~35cm below ceiling (protrudes to X=0.33)
    box('ir_east_band', 0.04, 0.04, wallLen, innerFaceX - 0.02, CH - 0.35, midZ, woodTrim, false, eastNode);

    // Dark wood baseboard along bottom (protrudes to X=0.31)
    box('ir_east_baseboard', 0.06, 0.10, wallLen, innerFaceX - 0.03, 0.05, midZ, woodTrim, false, eastNode);

    // ──────────────────────────────────────────────────────────────────────────
    // C. Window Frame & 4-Bay Clear Glass Window (Photo 1 Background)
    // ──────────────────────────────────────────────────────────────────────────
    const frameWood  = woodTrim;
    const frameDepth = 0.24; // Spans cleanly through 0.20m wall thickness

    // Top frame header
    box('win_frame_t', frameDepth, 0.06, winW + 0.06, wallX, winTopY - 0.03, winZ, frameWood, false, eastNode);

    // Bottom window sill (authentic deep collegiate sill projecting into room)
    const sillW = frameDepth + 0.08; // 0.32m
    box('win_sill', sillW, 0.065, winW + 0.12, wallX - 0.04, winBottomY + 0.032, winZ, frameWood, false, eastNode);

    // Left stile (South jamb)
    box('win_frame_l', frameDepth, winH, 0.06, wallX, winBottomY + winH / 2, winZStart + 0.03, frameWood, false, eastNode);

    // Right stile (North jamb)
    box('win_frame_r', frameDepth, winH, 0.06, wallX, winBottomY + winH / 2, winZEnd - 0.03, frameWood, false, eastNode);

    // 3 Flush Vertical Mullions dividing the window into 4 equal bays (Photo 1)
    // Note: No horizontal mid-window bar! In Photo 1, the horizontal line near the top
    // of the glass is the top cornice of the 2.15m Reference Bookcase right behind the window.
    const bayW = winW / 4; // 0.775m
    for (let m = 1; m <= 3; m++) {
      const mulZ = winZStart + m * bayW;
      box(`win_mullion_${m}`, frameDepth - 0.01, winH - 0.06, 0.048, wallX, winBottomY + winH / 2, mulZ, frameWood, false, eastNode);
    }

    // Clear transparent glass pane with subtle reflection
    const winGlassMat = mat('ir_window_glass_clear', 0.94, 0.98, 1.0, { alpha: 0.14, spec: 0.95 });
    box('win_glass_pane', 0.014, winH - 0.08, winW - 0.08, wallX, winBottomY + winH / 2, winZ, winGlassMat, false, eastNode);

    // ──────────────────────────────────────────────────────────────────────────
    // D. Window-Facing Library Reference Bookcase (Directly Behind Window, Photo 1)
    // Open freestanding bookcases (NO solid alcove enclosure walls so referenceSection.js
    // on the East side is never collided with!). Positioned at X = 0.82m with height 2.15m
    // so the upper 30cm of the window shows the bright white ceiling and lighting above!
    // ──────────────────────────────────────────────────────────────────────────
    const stacksNode = new BABYLON.TransformNode('stacks_alcove_node', scene);
    stacksNode.parent = eastNode;

    const stacksWoodMat = mat('stacks_wood_mahogany', 0.28, 0.14, 0.08, { spec: 0.22, power: 28 });
    const stacksBackMat = mat('stacks_back_panel', 0.22, 0.11, 0.06, { spec: 0.15 });

    // Overhead fluorescent troffer just behind the window illuminating the book spines and upper window gap
    box('stacks_light_troffer_frame', 0.56, 0.025, 2.40, 1.15, CH - 0.015, winZ, woodTrim, false, stacksNode);
    box('stacks_light_troffer', 0.48, 0.02, 2.32, 1.15, CH - 0.025, winZ,
      mat('stacks_light_mat', 1.0, 0.98, 0.92, { emi: [1.0, 0.96, 0.88] }), false, stacksNode);

    const stacksPoint = new BABYLON.PointLight('stacks_point_light', new BABYLON.Vector3(0.66, 2.25, winZ), scene);
    stacksPoint.diffuse   = new BABYLON.Color3(1.0, 0.95, 0.86);
    stacksPoint.specular  = new BABYLON.Color3(0.35, 0.30, 0.25);
    stacksPoint.range     = 5.5;
    stacksPoint.intensity = 0.80;
    stacksPoint.parent    = stacksNode;

    // Book palette matching Photo 1 (grey/white reference sets, UB maroon bindings, navy, tan, forest green)
    const bookColors = [
      mat('bk_grey',   0.62, 0.64, 0.66, { spec: 0.20 }), // Grey Reference Volumes (prominent in Photo 1)
      mat('bk_cream',  0.86, 0.84, 0.78, { spec: 0.18 }), // Off-white / Cream Encyclopedias
      mat('bk_maroon', 0.48, 0.09, 0.12, { spec: 0.25 }), // UB Crimson / Maroon Theses
      mat('bk_navy',   0.11, 0.18, 0.38, { spec: 0.25 }), // Academic Navy
      mat('bk_gold',   0.70, 0.48, 0.18, { spec: 0.28 }), // Tan / Law Buckram
      mat('bk_green',  0.12, 0.30, 0.18, { spec: 0.22 }), // Forest Green Periodicals
      mat('bk_charc',  0.16, 0.17, 0.20, { spec: 0.25 }), // Charcoal Hardcover
      mat('bk_rblue',  0.18, 0.34, 0.58, { spec: 0.25 }), // Slate Blue
    ];
    const foilMat     = mat('bk_foil', 0.92, 0.80, 0.32, { spec: 0.85, emi: [0.15, 0.12, 0.05] });
    const callTagMat  = mat('bk_call_tag', 0.96, 0.96, 0.96, { emi: [0.25, 0.25, 0.25] });

    // Helper to build a stocked library bookcase facing West towards the window
    const buildStockedBookcase = (prefix, shelfX, shelfL, shelfH, shelfYLevels) => {
      const shelfW = 0.30; // depth along X
      // Back panel (on East side of bookcase so books face West into the window)
      box(`${prefix}_back`, 0.02, shelfH, shelfL, shelfX + shelfW / 2 - 0.01, shelfH / 2, winZ, stacksBackMat, false, stacksNode);
      box(`${prefix}_side_s`, shelfW, shelfH, 0.03, shelfX, shelfH / 2, winZ - shelfL / 2 + 0.015, stacksWoodMat, false, stacksNode);
      box(`${prefix}_side_n`, shelfW, shelfH, 0.03, shelfX, shelfH / 2, winZ + shelfL / 2 - 0.015, stacksWoodMat, false, stacksNode);
      // Top cornice board (at Y = 2.15m, visible across all 4 window bays in Photo 1!)
      box(`${prefix}_top_cornice`, shelfW + 0.04, 0.045, shelfL + 0.04, shelfX - 0.01, shelfH - 0.022, winZ, stacksWoodMat, false, stacksNode);

      // 3 Vertical bay dividers matching the window bays
      const baySpan = shelfL / 4;
      for (let d = 1; d <= 3; d++) {
        const divZ = winZ - shelfL / 2 + d * baySpan;
        box(`${prefix}_div_${d}`, shelfW, shelfH - 0.04, 0.025, shelfX, (shelfH - 0.04) / 2, divZ, stacksWoodMat, false, stacksNode);
      }

      // Horizontal shelf tiers
      shelfYLevels.forEach((sy, sIdx) => {
        box(`${prefix}_shelf_${sIdx}`, shelfW, 0.028, shelfL, shelfX, sy, winZ, stacksWoodMat, false, stacksNode);
      });

      // Populate visible shelves with dense library books + white call-number spine labels
      shelfYLevels.forEach((baseY, rowIdx) => {
        if (baseY < 0.90) return; // Below window sill (1.15m), keep lightweight
        const bY = baseY + 0.014;
        let currZ = winZ - shelfL / 2 + 0.04;
        const endZ = winZ + shelfL / 2 - 0.04;
        let bIdx = 0;

        while (currZ < endZ) {
          const relZ = currZ - (winZ - shelfL / 2);
          if (
            Math.abs(relZ - baySpan) < 0.032 ||
            Math.abs(relZ - baySpan * 2) < 0.032 ||
            Math.abs(relZ - baySpan * 3) < 0.032
          ) {
            currZ += 0.042;
            continue;
          }

          const bThick = 0.034 + ((bIdx * 7) % 5) * 0.007; // 0.034 to 0.062m
          const bH     = 0.25 + ((bIdx * 11) % 6) * 0.014; // 0.25 to 0.32m
          const bD     = 0.22 + ((bIdx * 3) % 3) * 0.01;
          const colorMat = bookColors[(bIdx + rowIdx * 2) % bookColors.length];
          const spineX = shelfX - 0.015 - bD / 2;

          box(`${prefix}_bk_r${rowIdx}_${bIdx}`, bD, bH, bThick, shelfX - 0.015, bY + bH / 2, currZ + bThick / 2, colorMat, false, stacksNode);

          // Gold title band near upper spine
          box(`${prefix}_bkf_r${rowIdx}_${bIdx}`, 0.004, 0.022, bThick * 0.76, spineX - 0.002, bY + bH * 0.74, currZ + bThick / 2, foilMat, false, stacksNode);

          // White library call-number sticker near bottom of spine (authentic detail in Photo 1!)
          if (bIdx % 2 === 0) {
            box(`${prefix}_bkl_r${rowIdx}_${bIdx}`, 0.005, 0.034, bThick * 0.68, spineX - 0.0025, bY + 0.042, currZ + bThick / 2, callTagMat, false, stacksNode);
          }

          currZ += bThick + 0.003;
          bIdx++;
        }
      });
    };

    // Primary Reference Bookcase immediately behind the East window at X = 0.82m (height 2.15m)
    buildStockedBookcase('bs1', 0.82, 3.04, 2.15, [0.30, 0.72, 1.14, 1.48, 1.80]);

    // ──────────────────────────────────────────────────────────────────────────
    // E. Standing Floor Air Conditioner Tower (Photo 1 Right Side of Window)
    // Sits against East wall (X=0.37) at Z=6.20, facing WEST directly into room!
    // ──────────────────────────────────────────────────────────────────────────
    const acNode = new BABYLON.TransformNode('ac_tower_node', scene);
    acNode.parent = eastNode;

    const acW_Z    = 0.56; // Width along Z
    const acD_X    = 0.40; // Depth along X
    const acH      = 1.94; // Height
    const acZ      = 6.20; // Positioned right next to South window jamb (6.75) as in Photo 1
    const acX      = innerFaceX - acD_X / 2; // 0.37 - 0.20 = 0.17m
    const acFrontX = acX - acD_X / 2; // -0.03m (faces West into room)

    const acWhiteMat    = mat('ac_white_enamel', 0.95, 0.95, 0.96, { spec: 0.45, power: 42 });
    const acSubtleGray  = mat('ac_subtle_gray', 0.86, 0.87, 0.89, { spec: 0.30 });
    const acCharcoalMat = mat('ac_charcoal_housing', 0.12, 0.12, 0.14, { spec: 0.35, power: 32 });

    // 1. Sturdy molded base plinth
    box('ac_base_plinth', acD_X + 0.02, 0.06, acW_Z + 0.02, acX, 0.03, acZ, acWhiteMat, true, acNode);

    // 2. Main tower cabinet body
    box('ac_body_cabinet', acD_X, acH - 0.06, acW_Z, acX, 0.06 + (acH - 0.06) / 2, acZ, acWhiteMat, true, acNode);

    // 3. Lower Return Air Section (Y: 0.10 to 0.92)
    // In Photo 1, the left 2/3 of the lower front has horizontal intake louvers,
    // while the right 1/3 is a clean vertical white service panel with a seam line!
    const grilleH = 0.80;
    const grilleW = acW_Z * 0.62; // Left two-thirds (North side of front face)
    const grilleZ = acZ + acW_Z * 0.14;
    const grilleY = 0.10 + grilleH / 2;
    box('ac_grille_recess', 0.012, grilleH, grilleW, acFrontX + 0.005, grilleY, grilleZ, acSubtleGray, false, acNode);

    const slatCount = 16;
    for (let s = 0; s < slatCount; s++) {
      const slatY = 0.12 + s * (grilleH / slatCount);
      box(`ac_slat_${s}`, 0.010, 0.016, grilleW - 0.02, acFrontX - 0.004, slatY, grilleZ, acWhiteMat, false, acNode);
    }
    // Vertical seam dividing the lower intake grille from the right-hand vertical panel
    box('ac_lower_v_seam', 0.008, grilleH + 0.04, 0.008, acFrontX - 0.003, grilleY, acZ - acW_Z * 0.18, acSubtleGray, false, acNode);

    // 4. Middle Panel (Y: 0.94 to 1.56) with Authentic Vertical Black Pill Indicator Strip (Photo 1)
    box('ac_mid_panel', 0.01, 0.62, acW_Z - 0.03, acFrontX - 0.003, 1.25, acZ, acWhiteMat, false, acNode);

    // Vertical black pill display strip in the center of the upper-middle white face (Photo 1)
    box('ac_vertical_pill_strip', 0.010, 0.16, 0.036, acFrontX - 0.007, 1.34, acZ, acCharcoalMat, false, acNode);
    // Subtle glowing green power indicator dot near the top of the vertical black pill
    box('ac_pill_led_dot', 0.012, 0.018, 0.018, acFrontX - 0.009, 1.39, acZ,
      mat('ac_led_green', 0.15, 0.95, 0.45, { emi: [0.15, 0.95, 0.45] }), false, acNode);

    // Subtle metallic brand badge above the black pill
    box('ac_brand_badge', 0.006, 0.016, 0.09, acFrontX - 0.007, 1.48, acZ, silverMetal, false, acNode);

    // 5. Upper Air Discharge Chamber (Y: 1.58 to 1.85) — Dark horizontal rectangular vent at top (Photo 1)
    const ventH = 0.25;
    const ventW = acW_Z - 0.07;
    const ventY = 1.59 + ventH / 2;
    box('ac_vent_cavity', 0.035, ventH, ventW, acFrontX + 0.016, ventY, acZ, acCharcoalMat, false, acNode);

    for (let l = 0; l < 4; l++) {
      const lY = 1.62 + l * 0.058;
      const louver = box(`ac_louver_bar_${l}`, 0.022, 0.010, ventW - 0.02, acFrontX - 0.002, lY, acZ, acSubtleGray, false, acNode);
      louver.rotation.z = 0.18;
    }

    // 6. Top Cap (Y: 1.85 to 1.94)
    box('ac_top_cap', acD_X + 0.01, 0.08, acW_Z + 0.01, acX, 1.90, acZ, acWhiteMat, false, acNode);

    // ──────────────────────────────────────────────────────────────────────────
    // F. Electrical Breaker Sub-Panel, Conduits & South-East Corner CCTV Camera (Photo 1)
    // Sits on East wall between AC tower and South-East corner (Z = 5.52)
    // ──────────────────────────────────────────────────────────────────────────
    const elecNode = new BABYLON.TransformNode('elec_panel_node', scene);
    elecNode.parent = eastNode;

    const elecZ   = 5.52;
    const elecX   = innerFaceX - 0.025; // 0.345m (mounted on East wall)
    const elecMat = mat('elec_gray_enamel', 0.68, 0.70, 0.72, { spec: 0.35, power: 36 });

    // Main grey steel breaker distribution box with dark red/black breaker label plate (Photo 1)
    box('elec_main_box', 0.055, 0.36, 0.26, elecX, 1.82, elecZ, elecMat, false, elecNode);
    box('elec_main_door', 0.01, 0.32, 0.22, elecX - 0.029, 1.82, elecZ, mat('elec_door', 0.62, 0.64, 0.66), false, elecNode);
    box('elec_warn_plate', 0.012, 0.06, 0.09, elecX - 0.031, 1.86, elecZ, mat('elec_warn_red', 0.55, 0.12, 0.12), false, elecNode);
    box('elec_main_latch', 0.015, 0.04, 0.02, elecX - 0.032, 1.78, elecZ + 0.08, blackPlastic, false, elecNode);

    // Secondary smaller utility box beside/below main box
    box('elec_sub_box', 0.045, 0.20, 0.16, elecX, 1.46, elecZ - 0.04, elecMat, false, elecNode);
    box('elec_inter_conduit', 0.02, 0.10, 0.02, elecX, 1.60, elecZ - 0.04, silverMetal, false, elecNode);

    // Twin vertical conduits running straight up from breaker box to ceiling molding
    const conduitH = (CH - 0.06) - 2.00; // 1.14m
    cyl('elec_vertical_conduit_1', 0.022, 0.022, conduitH, elecX, 2.00 + conduitH / 2, elecZ - 0.04, silverMetal, false, elecNode);
    cyl('elec_vertical_conduit_2', 0.018, 0.018, conduitH, elecX, 2.00 + conduitH / 2, elecZ + 0.04, silverMetal, false, elecNode);

    // South-East Corner High-Angle CCTV Camera (Photo 1 Top-Right Corner, right below the secondary wood band!)
    const seCamZ = 5.34;
    const seCamY = CH - 0.44; // Y = 2.76m (just below the secondary wood trim band at Y = 2.85m)
    box('ir_cctv_se_bracket', 0.08, 0.06, 0.06, innerFaceX - 0.04, seCamY, seCamZ, whiteEnamel, false, eastNode);
    const cctvBody = cyl('ir_cctv_se_dome', 0.11, 0.09, 0.09, innerFaceX - 0.09, seCamY - 0.02, seCamZ, whiteEnamel, false, eastNode);
    cctvBody.rotation.z = Math.PI / 2 - 0.30;
    cctvBody.rotation.y = 0.45; // Angled North-West across the Internet Room
    const cctvLens = cyl('ir_cctv_se_lens', 0.055, 0.055, 0.02, innerFaceX - 0.13, seCamY - 0.035, seCamZ + 0.02, blackPlastic, false, eastNode);
    cctvLens.rotation.z = Math.PI / 2 - 0.30;
    cctvLens.rotation.y = 0.45;
  };
  buildEastWallAndACTower();

  // ─── 9. Ceiling Fans & Wood-Framed Fluorescent Troffer Fixtures (Photo 1 & Photo 2) ───
  const buildCeilingAndFans = () => {
    const fanBladesToSpin = [];

    const addCeilingFan = (name, fX, fZ) => {
      const fanNode = new BABYLON.TransformNode('fan_' + name, scene);
      fanNode.parent = root;
      const fY = 2.72;

      cyl(name + '_canopy', 0.14, 0.10, 0.05, fX, CH - 0.03, fZ, whiteEnamel, false, fanNode);
      cyl(name + '_rod',    0.03, 0.03, 0.42, fX, CH - 0.24, fZ, whiteEnamel, false, fanNode);
      cyl(name + '_motor',  0.18, 0.18, 0.11, fX, fY,        fZ, whiteEnamel, false, fanNode);

      const cage = cyl(name + '_cage', 0.52, 0.52, 0.09, fX, fY - 0.06, fZ,
        mat('fcage_' + name, 0.90, 0.90, 0.92, { spec: 0.45 }), false, fanNode, 24);
      cage.rotation.z = -0.12;

      const rotorNode = new BABYLON.TransformNode(name + '_rotor', scene);
      rotorNode.parent = fanNode;
      rotorNode.position = new BABYLON.Vector3(fX, fY - 0.06, fZ);
      rotorNode.rotation.z = -0.12;

      cyl(name + '_hub', 0.08, 0.08, 0.04, 0, 0, 0, mat('fhub_' + name, 0.30, 0.32, 0.36), false, rotorNode);
      for (let b = 0; b < 3; b++) {
        const bl = box(`${name}_bl_${b}`, 0.21, 0.008, 0.065, 0, 0, 0, mat('fbl_' + name, 0.88, 0.90, 0.92), false, rotorNode);
        bl.rotation.y = (b * Math.PI * 2) / 3;
      }
      fanBladesToSpin.push(rotorNode);
    };

    addCeilingFan('fan_pod_1', -7.55, 7.80);
    addCeilingFan('fan_pod_2', -3.20, 8.10);

    scene.onBeforeRenderObservable.add(() => {
      const dt = scene.getEngine().getDeltaTime() * 0.001;
      for (let i = 0; i < fanBladesToSpin.length; i++) {
        fanBladesToSpin[i].rotation.y += dt * 8.5;
      }
    });

    // Dark Mahogany-Framed Recessed Fluorescent Troffers in Ceiling (Photo 1 & Photo 2)
    // In both photos, the ceiling lights have prominent dark brown wooden perimeter frames!
    const troffers = [
      { x: -2.80, z: 8.30 }, // Centered between ceiling fans (Photo 1 Top Center)
      { x: -7.40, z: 8.30 }, // West-Center ceiling troffer (Photo 2 Top Center)
      { x: -6.80, z: 6.35 },
      { x: -2.80, z: 6.35 },
      { x: -9.60, z: 7.40 },
    ];
    const tubeGlow = mat('ir_tube_glow', 1.0, 1.0, 1.0, { emi: [1.0, 1.0, 0.98] });
    troffers.forEach((tc, tIdx) => {
      // Dark wood outer frame protruding down from ceiling overlay (Y = 3.192)
      box(`ir_troffer_frame_${tIdx}`, 1.26, 0.035, 0.64, tc.x, CH - 0.022, tc.z, woodTrim);
      // Recessed white reflective pan
      box(`ir_troffer_df_${tIdx}`, 1.16, 0.015, 0.54, tc.x, CH - 0.032, tc.z, trofferLight);
      // Twin bright fluorescent tubes + center louver bar inside each fixture
      box(`ir_troffer_tube1_${tIdx}`, 1.12, 0.012, 0.14, tc.x, CH - 0.038, tc.z - 0.13, tubeGlow);
      box(`ir_troffer_tube2_${tIdx}`, 1.12, 0.012, 0.14, tc.x, CH - 0.038, tc.z + 0.13, tubeGlow);
      box(`ir_troffer_midbar_${tIdx}`, 1.16, 0.025, 0.04, tc.x, CH - 0.030, tc.z, woodTrim);
    });
  };
  buildCeilingAndFans();

  console.log('[CyberStation] Successfully initialized authentic UB Internet Room (Photo 1 & Photo 2 forensic polish).');
  return root;
}
