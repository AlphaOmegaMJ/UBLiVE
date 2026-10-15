/**
 * cyberStation.js — Authentic University of Batangas Internet Room (Computer Lab) Interior.
 *
 * Faithfully reproduces user photo 1 (media_1792074376456_d9a1a080.png)
 * and photo 2 (media_1792074390110_3e3a5396.png):
 *
 * 1. Perspective & Central Walkway:
 *    - Entrance sliding glass door at North wall (Z = 10.65, X = -8.33).
 *    - High-gloss porcelain white ceramic tile floor (0.60m x 0.60m tiles with gray grout seams).
 *
 * 2. Prominent Structural Column / Pillar (Photo 1 & Photo 2):
 *    - White square concrete column at X = -8.20, Z = 8.80 on the left side of the walkway.
 *    - Dark mahogany crown molding wrapping around top at ceiling (CH = 3.20m).
 *    - Secondary decorative wood trim band ~30cm below ceiling.
 *    - Dual light switch gang box on the WEST face (facing entrance) with vertical conduit to ceiling.
 *    - Blue network cabling bundle neatly clipped at ceiling.
 *
 * 3. Glass-Top Logbook Reception / Log-In Desk (Photo 2 Foreground Right):
 *    - Located at X = -7.10, Z = 9.75, immediately beside the entrance glass partition.
 *    - Modern frosted/clear glass tabletop with beveled edge and tubular chrome metal frame.
 *    - Desktop green acrylic standee sign:
 *      "PLEASE LOG IN ON THE LOGBOOK BEFORE USING THE COMPUTER"
 *      with logbook & pencil graphic.
 *    - Open student logbook ledger with lined column ruling and ballpoint pen.
 *    - Reception desk study chair.
 *
 * 4. West Wall 6-Station Computer Carrels & Solid Brown Door (Photo 2):
 *    - Continuous row of 6 dark mahogany computer cubicles along West wall (X = -11.33).
 *    - Number badges on divider tops: "1", "2", "3", "4", "5", "6" from South to North.
 *    - Carrel 5 monitor features luminous Windows 10 default blue desktop wallpaper!
 *    - Grey ergonomic molded plastic monobloc chairs with vertical cutout slot.
 *    - Framed paper wall notices above Carrels 3 & 4 ("SILENCE PLEASE", "NO FOOD & DRINK ALLOWED").
 *    - Solid dark mahogany interior door at Z = 5.60 with doorframe, lever handle, and switch conduit.
 *
 * 5. North-West Area Behind Pillar (Photo 1 Left):
 *    - Study carrels #18 and #19 with white number badges.
 *    - Black cylindrical wastebasket on floor beside Carrel 19.
 *    - Vintage multi-drawer wooden library card catalog cabinet (48 drawers with brass pulls).
 *
 * 6. Two Center 4-Station Computer Carrel Pods (Photo 1 & Photo 2 Center):
 *    - Pod 1 (foreground at X = -5.80, Z = 7.80) & Pod 2 (background at X = -2.20, Z = 7.80).
 *    - 2.0m diameter round cherry/mahogany tables with 4 arched vertical privacy divider fins.
 *    - Under-desk vertical wooden box enclosures for PC towers/legs.
 *    - 4 private workstations per pod with LCD monitors, keyboards, mice, and OPAC kiosks.
 *    - Molded ergonomic plastic monobloc chairs (Burgundy/Maroon and Grey).
 *
 * 7. Perimeter Numbered Carrel Cubicles along South Wall (Photo 1 Right Side):
 *    - Continuous row of dark mahogany study carrels facing South (into wall at Z = 5.15).
 *    - Number badges: "9", "10", "11", "12", "13", "14", "15", "16".
 *    - Authentic solid dark wood library chairs with black padded leather cushions & vertical slats.
 *
 * 8. East Wall / Far Background (Photo 1 Background):
 *    - Large 4-pane rectangular window looking into adjacent book stacks.
 *    - Tall white vertical floor-standing air conditioner (AC tower) with louvers, LED display, intake grille.
 *    - Electrical breaker / junction boxes on wall beside AC tower.
 *    - Corner security dome camera.
 *
 * 9. Ceiling & Fixtures:
 *    - Two oscillating ceiling fans with wire safety cages above Pod 1 and Pod 2.
 *    - Recessed fluorescent troffers with soft diffused collegiate lighting.
 *    - Dark mahogany crown molding along all perimeter walls.
 *
 * 10. STRICT CONSTRAINT: Zero humanoid student meshes or avatars. Clean, authentic collegiate space.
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

  const plane = (name, w, h, x, y, z, rotY, m, par = root) => {
    const p = BABYLON.MeshBuilder.CreatePlane('ir_' + name, { width: w, height: h }, scene);
    p.parent = par;
    p.position = new BABYLON.Vector3(x, y, z);
    p.rotation.y = rotY;
    p.material = m;
    return p;
  };

  // ─── 0. Polished White Ceramic Floor Tiles (Photo 1 & Photo 2) ──────────────
  const buildRoomFloor = () => {
    const floorNode = new BABYLON.TransformNode('ir_floor_node', scene);
    floorNode.parent = root;

    const res = 1024;
    const dtFloor = new BABYLON.DynamicTexture('dt_ir_floor', { width: res, height: res }, scene, false);
    const fCtx = dtFloor.getContext();

    // High-gloss porcelain tile base
    fCtx.fillStyle = '#f5f6f8';
    fCtx.fillRect(0, 0, res, res);

    // Subtle ceramic inner bevel
    fCtx.fillStyle = '#fafbfc';
    fCtx.fillRect(6, 6, res - 12, res - 12);

    // Clean distinct gray grout seams (3mm authentic joint)
    fCtx.fillStyle = '#b2b5bb';
    fCtx.fillRect(0, 0, res, 6);
    fCtx.fillRect(0, 0, 6, res);
    fCtx.fillRect(res - 6, 0, 6, res);
    fCtx.fillRect(0, res - 6, res, 6);
    dtFloor.update();

    dtFloor.uScale = ROOM_WIDTH / 0.60;
    dtFloor.vScale = ROOM_DEPTH / 0.60;

    const floorMat = new BABYLON.StandardMaterial('mat_ir_floor_tiles', scene);
    floorMat.diffuseTexture  = dtFloor;
    floorMat.specularColor   = new BABYLON.Color3(0.55, 0.55, 0.58);
    floorMat.specularPower   = 48;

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

  // ─── 1. Architectural Walls & Ceiling Crown Trim ────────────────────────────
  const buildRoomEnclosure = () => {
    const wallNode = new BABYLON.TransformNode('ir_walls_node', scene);
    wallNode.parent = root;

    // A. South Solid Wall (Z = ROOM_Z_MIN = 5.15)
    box('south_wall', ROOM_WIDTH, CH, 0.20, ROOM_MID_X, CH / 2, ROOM_Z_MIN - 0.10, wallWhite, true, wallNode);
    // South wall baseboard, crown molding & trim band
    box('south_baseboard', ROOM_WIDTH, 0.10, 0.06, ROOM_MID_X, 0.05, ROOM_Z_MIN + 0.03, woodTrim, false, wallNode);
    box('south_crown',     ROOM_WIDTH, 0.12, 0.08, ROOM_MID_X, CH - 0.06, ROOM_Z_MIN + 0.04, woodTrim, false, wallNode);
    box('south_band',      ROOM_WIDTH, 0.04, 0.04, ROOM_MID_X, CH - 0.35, ROOM_Z_MIN + 0.02, woodTrim, false, wallNode);

    // B. North Wall from X = -5.33 to 0.47 (Solid wall separating from Discussion Rooms)
    const northSolidW = ROOM_X_MAX - (-5.33); // 5.80m
    const northMidX   = (-5.33 + ROOM_X_MAX) / 2; // -2.43m
    box('north_solid_wall', northSolidW, CH, 0.20, northMidX, CH / 2, ROOM_Z_MAX + 0.10, wallWhite, true, wallNode);
    box('north_crown',      northSolidW, 0.12, 0.08, northMidX, CH - 0.06, ROOM_Z_MAX - 0.04, woodTrim, false, wallNode);
    box('north_band',       northSolidW, 0.04, 0.04, northMidX, CH - 0.35, ROOM_Z_MAX - 0.02, woodTrim, false, wallNode);

    // C. West Wall (X = ROOM_X_MIN = -11.33)
    box('west_wall', 0.20, CH, ROOM_DEPTH, ROOM_X_MIN - 0.10, CH / 2, ROOM_MID_Z, wallWhite, true, wallNode);
    box('west_baseboard', 0.06, 0.10, ROOM_DEPTH, ROOM_X_MIN + 0.03, 0.05, ROOM_MID_Z, woodTrim, false, wallNode);
    box('west_crown',     0.08, 0.12, ROOM_DEPTH, ROOM_X_MIN + 0.04, CH - 0.06, ROOM_MID_Z, woodTrim, false, wallNode);
    box('west_band',      0.04, 0.04, ROOM_DEPTH, ROOM_X_MIN + 0.02, CH - 0.35, ROOM_MID_Z, woodTrim, false, wallNode);

    // D. Ceiling Slab Overlay
    const ceil = box('ir_ceiling', ROOM_WIDTH, 0.10, ROOM_DEPTH, ROOM_MID_X, CH + 0.05, ROOM_MID_Z, wallWhite, false, wallNode);
  };
  buildRoomEnclosure();

  // ── Helper: Computer Setup (Monitor, Screen, Keyboard, Mouse, CPU) ──────────
  const addComputerSetup = (name, px, py, pz, rotY, par = root, customScreenMat = null) => {
    const cNode = new BABYLON.TransformNode('comp_' + name, scene);
    cNode.parent = par;
    cNode.position = new BABYLON.Vector3(px, py, pz);
    cNode.rotation.y = rotY;

    // Monitor stand
    box(name + '_mon_base', 0.22, 0.015, 0.16, 0, 0.0075, 0, blackPlastic, false, cNode);
    box(name + '_mon_pole', 0.04, 0.20, 0.03,  0, 0.10,   -0.02, blackPlastic, false, cNode);
    // Monitor screen (24" widescreen LCD)
    box(name + '_mon_body', 0.52, 0.32, 0.03,  0, 0.26,    0,    blackPlastic, false, cNode);
    box(name + '_mon_face', 0.48, 0.28, 0.01,  0, 0.26,    0.016, customScreenMat || screenGlow, false, cNode);
    // Keyboard
    box(name + '_kbd',      0.44, 0.015, 0.15, 0, 0.008,   0.24, blackPlastic, false, cNode);
    // Mouse & Pad
    box(name + '_pad',      0.20, 0.005, 0.20, 0.28, 0.003, 0.24, mat('mpad_' + name, 0.18, 0.18, 0.22), false, cNode);
    box(name + '_mouse',    0.06, 0.025, 0.10, 0.28, 0.015, 0.24, blackPlastic, false, cNode);

    // CPU Tower under desk (Photo 2)
    box(name + '_tower',    0.16, 0.36, 0.40, 0.26, -0.19, 0.05, blackPlastic, false, cNode);

    // OPAC Kiosk Interactivity Anchor
    const trigger = BABYLON.MeshBuilder.CreateBox('opac_trig_' + name, { width: 0.70, height: 1.0, depth: 0.70 }, scene);
    trigger.parent = cNode;
    trigger.position = new BABYLON.Vector3(0, 0.50, 0.20);
    trigger.isVisible = false;
    trigger.checkCollisions = false;
    trigger.metadata = {
      type: 'opac_kiosk',
      name: 'E-Library Workstation',
      prompt: '[E] Search OPAC & Academic Databases',
      position: trigger.getAbsolutePosition(),
    };
  };

  // ── Helper: Molded Ergonomic Monobloc Chair with Back Cutout Slot (Photo 1 & 2)
  const addMoldedPodChair = (name, px, pz, rotY, chairMat = grayPlastic, par = root) => {
    const chNode = new BABYLON.TransformNode('mchair_' + name, scene);
    chNode.parent = par;
    chNode.position = new BABYLON.Vector3(px, 0, pz);
    chNode.rotation.y = rotY;

    const seatY = 0.44;
    // Molded plastic contoured seat
    box(name + '_seat', 0.44, 0.04, 0.42, 0, seatY, 0, chairMat, true, chNode);
    // Ergonomic backrest with authentic vertical cutout slot (Photo 1 & Photo 2)
    box(name + '_back_l', 0.15, 0.40, 0.03, -0.14, seatY + 0.21, -0.19, chairMat, false, chNode);
    box(name + '_back_r', 0.15, 0.40, 0.03,  0.14, seatY + 0.21, -0.19, chairMat, false, chNode);
    box(name + '_back_t', 0.44, 0.08, 0.03,  0,     seatY + 0.37, -0.19, chairMat, false, chNode);
    // 4 tubular steel legs
    cyl(name + '_leg_fl', 0.02, 0.02, seatY, -0.18, seatY / 2,  0.16, silverMetal, false, chNode);
    cyl(name + '_leg_fr', 0.02, 0.02, seatY,  0.18, seatY / 2,  0.16, silverMetal, false, chNode);
    cyl(name + '_leg_bl', 0.02, 0.02, seatY, -0.18, seatY / 2, -0.16, silverMetal, false, chNode);
    cyl(name + '_leg_br', 0.02, 0.02, seatY,  0.18, seatY / 2, -0.16, silverMetal, false, chNode);
  };

  // ── Helper: Solid Wood Library Study Chair with Black Leatherette (Photo 1 Wall)
  const addWoodStudyChair = (name, px, pz, rotY, par = root) => {
    const wchNode = new BABYLON.TransformNode('wchair_' + name, scene);
    wchNode.parent = par;
    wchNode.position = new BABYLON.Vector3(px, 0, pz);
    wchNode.rotation.y = rotY;

    const seatY = 0.44;
    // Wood seat frame & black padded cushion
    box(name + '_wseat', 0.44, 0.03, 0.42, 0, seatY - 0.015, 0, darkWood, false, wchNode);
    box(name + '_cush',  0.42, 0.04, 0.40, 0, seatY + 0.02,  0, chairLeather, true, wchNode);

    // 4 solid wooden legs & stretchers
    box(name + '_leg_fl', 0.04, seatY, 0.04, -0.18, seatY / 2,  0.17, darkWood, false, wchNode);
    box(name + '_leg_fr', 0.04, seatY, 0.04,  0.18, seatY / 2,  0.17, darkWood, false, wchNode);
    box(name + '_leg_bl', 0.04, 0.85,  0.04, -0.18, 0.85 / 2,   -0.17, darkWood, false, wchNode);
    box(name + '_leg_br', 0.04, 0.85,  0.04,  0.18, 0.85 / 2,   -0.17, darkWood, false, wchNode);

    // Backrest with horizontal rails & vertical slats (Photo 1)
    box(name + '_back_top', 0.44, 0.06, 0.03, 0, 0.82, -0.17, darkWood, false, wchNode);
    box(name + '_back_mid', 0.44, 0.04, 0.03, 0, 0.65, -0.17, darkWood, false, wchNode);
    for (let s = -1; s <= 1; s++) {
      box(`${name}_slat_${s}`, 0.03, 0.16, 0.02, s * 0.10, seatY + 0.10, -0.17, darkWood, false, wchNode);
    }
  };

  // ─── 2. Central Structural Column / Pillar (Photo 1 & Photo 2) ──────────────
  const buildCentralPillar = () => {
    const colNode = new BABYLON.TransformNode('pillar_node', scene);
    colNode.parent = root;

    // Sits on the left side of the walkway between center pods and north wall
    const pX = -8.20;
    const pZ = 8.80;
    const pSize = 0.60;

    // Solid white column floor to ceiling
    box('column_main', pSize, CH, pSize, pX, CH / 2, pZ, wallWhite, true, colNode);

    // Dark mahogany crown molding wrapping around top
    box('col_molding_n', pSize + 0.10, 0.12, 0.05, pX, CH - 0.06, pZ + pSize / 2 + 0.025, woodTrim, false, colNode);
    box('col_molding_s', pSize + 0.10, 0.12, 0.05, pX, CH - 0.06, pZ - pSize / 2 - 0.025, woodTrim, false, colNode);
    box('col_molding_e', 0.05, 0.12, pSize + 0.10, pX + pSize / 2 + 0.025, CH - 0.06, pZ, woodTrim, false, colNode);
    box('col_molding_w', 0.05, 0.12, pSize + 0.10, pX - pSize / 2 - 0.025, CH - 0.06, pZ, woodTrim, false, colNode);

    // Secondary decorative wood trim band ~30cm below ceiling (Photo 1)
    const bandY = CH - 0.35;
    box('col_band_n', pSize + 0.06, 0.04, 0.03, pX, bandY, pZ + pSize / 2 + 0.015, woodTrim, false, colNode);
    box('col_band_s', pSize + 0.06, 0.04, 0.03, pX, bandY, pZ - pSize / 2 - 0.015, woodTrim, false, colNode);
    box('col_band_e', 0.03, 0.04, pSize + 0.06, pX + pSize / 2 + 0.015, bandY, pZ, woodTrim, false, colNode);
    box('col_band_w', 0.03, 0.04, pSize + 0.06, pX - pSize / 2 - 0.015, bandY, pZ, woodTrim, false, colNode);

    // Dual light switch gang box on the WEST FACE (facing the entrance / camera view in Photo 1)
    const swY = 1.35;
    const faceX = pX - pSize / 2 - 0.008;
    box('col_switch_plate', 0.015, 0.14, 0.20, faceX, swY, pZ, whiteEnamel, false, colNode);
    box('col_sw_1', 0.01, 0.05, 0.03, faceX - 0.008, swY, pZ - 0.04, mat('sw1', 0.88, 0.85, 0.78), false, colNode);
    box('col_sw_2', 0.01, 0.05, 0.03, faceX - 0.008, swY, pZ + 0.04, mat('sw2', 0.88, 0.85, 0.78), false, colNode);

    // Vertical white conduit going straight up from switches to ceiling (Photo 1)
    cyl('col_conduit', 0.02, 0.02, CH - (swY + 0.07), faceX - 0.005, swY + 0.07 + (CH - swY - 0.07) / 2, pZ, whiteEnamel, false, colNode);

    // Blue network cabling bundle neatly clipped at ceiling near pillar top (Photo 1)
    const cableMat = mat('net_cables', 0.10, 0.35, 0.80);
    box('col_cables', 0.04, 0.04, 0.40, pX - pSize / 2 - 0.02, CH - 0.08, pZ, cableMat, false, colNode);
  };
  buildCentralPillar();

  // ─── 3. Glass-Top Logbook Reception Desk (Photo 2 Foreground Right) ─────────
  const buildLogbookReceptionDesk = () => {
    const deskNode = new BABYLON.TransformNode('logbook_desk_node', scene);
    deskNode.parent = root;

    // Sits beside the glass partition immediately east of the sliding entrance
    const dX = -7.10;
    const dZ = 9.75;
    const dW = 1.20; // width along X
    const dD = 0.65; // depth along Z
    const dH = 0.74; // height

    deskNode.position = new BABYLON.Vector3(dX, 0, dZ);

    // 1. Frosted / Clear Glass Tabletop (Photo 2)
    const glassTop = box('lb_glass_top', dW, 0.015, dD, 0, dH - 0.0075, 0, glassClear, true, deskNode);

    // 2. Tubular Metal Frame Under Glass & 4 Legs (Photo 2)
    const frameMat = silverMetal;
    box('lb_frame_f', dW - 0.04, 0.03, 0.03, 0, dH - 0.03,  dD / 2 - 0.03, frameMat, false, deskNode);
    box('lb_frame_b', dW - 0.04, 0.03, 0.03, 0, dH - 0.03, -dD / 2 + 0.03, frameMat, false, deskNode);
    box('lb_frame_l', 0.03, 0.03, dD - 0.04, -dW / 2 + 0.03, dH - 0.03, 0, frameMat, false, deskNode);
    box('lb_frame_r', 0.03, 0.03, dD - 0.04,  dW / 2 - 0.03, dH - 0.03, 0, frameMat, false, deskNode);

    const legR = 0.018;
    cyl('lb_leg_fl', legR * 2, legR * 2, dH - 0.015, -dW / 2 + 0.04, (dH - 0.015) / 2,  dD / 2 - 0.04, frameMat, true, deskNode);
    cyl('lb_leg_fr', legR * 2, legR * 2, dH - 0.015,  dW / 2 - 0.04, (dH - 0.015) / 2,  dD / 2 - 0.04, frameMat, true, deskNode);
    cyl('lb_leg_bl', legR * 2, legR * 2, dH - 0.015, -dW / 2 + 0.04, (dH - 0.015) / 2, -dD / 2 + 0.04, frameMat, true, deskNode);
    cyl('lb_leg_br', legR * 2, legR * 2, dH - 0.015,  dW / 2 - 0.04, (dH - 0.015) / 2, -dD / 2 + 0.04, frameMat, true, deskNode);

    // 3. Green Acrylic Standee Sign: "PLEASE LOG IN ON THE LOGBOOK BEFORE USING THE COMPUTER" (Photo 2)
    const signW = 0.28;
    const signH = 0.18;
    const dtSign = new BABYLON.DynamicTexture('dt_logbook_sign', { width: 512, height: 320 }, scene, false);
    const sCtx = dtSign.getContext();

    // Vibrant green acrylic base
    sCtx.fillStyle = '#0f7b3e';
    sCtx.fillRect(0, 0, 512, 320);

    // White rounded inner border
    sCtx.lineWidth = 8;
    sCtx.strokeStyle = '#ffffff';
    sCtx.strokeRect(10, 10, 492, 300);

    // Logbook & Pencil graphic icon on left
    sCtx.fillStyle = '#ffffff';
    sCtx.fillRect(36, 110, 80, 100);
    sCtx.fillStyle = '#0f7b3e';
    sCtx.fillRect(44, 118, 64, 84);
    sCtx.fillStyle = '#ffffff';
    for (let l = 0; l < 4; l++) {
      sCtx.fillRect(52, 130 + l * 16, 48, 6);
    }
    // Pencil slant
    sCtx.fillStyle = '#ffffff';
    sCtx.beginPath();
    sCtx.moveTo(110, 85);
    sCtx.lineTo(135, 110);
    sCtx.lineTo(95, 150);
    sCtx.lineTo(70, 125);
    sCtx.closePath();
    sCtx.fill();

    // Bold all-caps lettering
    sCtx.fillStyle = '#ffffff';
    sCtx.font = '900 32px "Arial Black", Arial, sans-serif';
    sCtx.textAlign = 'left';
    sCtx.textBaseline = 'top';
    sCtx.fillText('PLEASE LOG IN ON THE', 140, 55);
    sCtx.font = '900 38px "Arial Black", Arial, sans-serif';
    sCtx.fillText('LOGBOOK', 140, 105);
    sCtx.font = '900 28px "Arial Black", Arial, sans-serif';
    sCtx.fillText('BEFORE USING', 140, 160);
    sCtx.fillText('THE COMPUTER', 140, 205);
    dtSign.update();

    const signMat = new BABYLON.StandardMaterial('mat_logbook_sign', scene);
    signMat.diffuseTexture  = dtSign;
    signMat.emissiveColor   = new BABYLON.Color3(0.85, 0.85, 0.85);
    signMat.disableLighting = true;

    // Angled acrylic standee face
    const signPlane = BABYLON.MeshBuilder.CreatePlane('lb_sign_face', { width: signW, height: signH }, scene);
    signPlane.parent = deskNode;
    signPlane.position = new BABYLON.Vector3(-0.25, dH + signH / 2 + 0.02, -0.05);
    signPlane.rotation.x = -0.25; // Angled slightly back
    signPlane.rotation.y = Math.PI - 0.20; // Facing south-west towards entrance
    signPlane.material = signMat;

    // Clear acrylic standee bracket base
    box('lb_sign_base', signW, 0.008, 0.12, -0.25, dH + 0.004, -0.05, glassClear, false, deskNode);

    // 4. Open Student Logbook Ledger Notebook (Photo 2)
    const dtBook = new BABYLON.DynamicTexture('dt_logbook_pages', { width: 512, height: 384 }, scene, false);
    const bCtx = dtBook.getContext();
    bCtx.fillStyle = '#f8f8fa';
    bCtx.fillRect(0, 0, 512, 384);
    // Center fold seam
    bCtx.fillStyle = '#d0d0d5';
    bCtx.fillRect(254, 0, 4, 384);
    // Ruling lines
    bCtx.strokeStyle = '#c4c8d0';
    bCtx.lineWidth = 2;
    for (let r = 30; r < 380; r += 24) {
      bCtx.beginPath();
      bCtx.moveTo(10, r);
      bCtx.lineTo(502, r);
      bCtx.stroke();
    }
    // Column headers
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
    bookPlane.position = new BABYLON.Vector3(0.18, dH + 0.008, 0.02);
    bookPlane.rotation.x = Math.PI / 2;
    bookPlane.rotation.y = 0.08;
    bookPlane.material = bookMat;

    // Hardcover leather backing under open book
    box('lb_book_cover', 0.36, 0.006, 0.26, 0.18, dH + 0.003, 0.02, mat('lb_cover', 0.15, 0.12, 0.10), false, deskNode);

    // Ballpoint pen resting beside logbook
    cyl('lb_pen', 0.008, 0.008, 0.14, 0.40, dH + 0.005, 0.05, mat('lb_pen_m', 0.1, 0.2, 0.6), false, deskNode);

    // 5. Reception Desk Study Chair (Photo 2)
    const chMat = mat('lb_chair_m', 0.65, 0.45, 0.25, { spec: 0.2 });
    addMoldedPodChair('lb_chair', 0, 0.45, Math.PI, chMat, deskNode);
  };
  buildLogbookReceptionDesk();

  // ─── 4. West Wall 6-Station Computer Carrels & Solid Brown Door (Photo 2) ───
  const buildWestWallCarrelRow = () => {
    const westNode = new BABYLON.TransformNode('west_carrel_row_node', scene);
    westNode.parent = root;

    const wallX = ROOM_X_MIN; // -11.33
    const cW    = 0.63; // carrel width along Z
    const cD    = 0.62; // carrel depth along X
    const cH    = 0.74; // desktop height
    const divH  = 0.52; // divider height
    const carrelStartX = wallX + cD / 2; // -11.02

    // DynamicTexture for the iconic Windows 10 Default Blue Screen (Carrel 5)
    const dtWin10 = new BABYLON.DynamicTexture('dt_win10_screen', { width: 512, height: 288 }, scene, false);
    const wCtx = dtWin10.getContext();

    // Windows 10 rich dark blue gradient
    const winGrad = wCtx.createLinearGradient(0, 0, 512, 288);
    winGrad.addColorStop(0, '#001833');
    winGrad.addColorStop(0.4, '#003366');
    winGrad.addColorStop(0.7, '#005599');
    winGrad.addColorStop(1, '#002244');
    wCtx.fillStyle = winGrad;
    wCtx.fillRect(0, 0, 512, 288);

    // Glowing cyan/blue volumetric light rays radiating from window logo
    wCtx.fillStyle = 'rgba(70, 180, 255, 0.25)';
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

    // 4-Pane Angled Windows Logo with luminous white/cyan fill
    const drawWinPane = (x1, y1, x2, y2, x3, y3, x4, y4) => {
      wCtx.fillStyle = '#ffffff';
      wCtx.beginPath();
      wCtx.moveTo(x1, y1);
      wCtx.lineTo(x2, y2);
      wCtx.lineTo(x3, y3);
      wCtx.lineTo(x4, y4);
      wCtx.closePath();
      wCtx.fill();
    };

    // Top-Left Pane
    drawWinPane(225, 105, 270, 95,  270, 138, 225, 140);
    // Bottom-Left Pane
    drawWinPane(225, 148, 270, 146, 270, 189, 225, 179);
    // Top-Right Pane
    drawWinPane(278, 93,  335, 80,  335, 136, 278, 138);
    // Bottom-Right Pane
    drawWinPane(278, 146, 335, 148, 335, 204, 278, 191);

    // Taskbar at bottom
    wCtx.fillStyle = 'rgba(10, 15, 25, 0.85)';
    wCtx.fillRect(0, 260, 512, 28);
    // Start button
    wCtx.fillStyle = '#ffffff';
    wCtx.fillRect(10, 266, 14, 14);

    dtWin10.update();

    const win10Mat = new BABYLON.StandardMaterial('mat_win10_desktop', scene);
    win10Mat.diffuseTexture  = dtWin10;
    win10Mat.emissiveColor   = new BABYLON.Color3(0.20, 0.60, 0.98);
    win10Mat.disableLighting = true;

    // Row of 6 Carrels along West Wall: Z from 6.30 to 10.08
    const carrelZList = [6.45, 7.15, 7.85, 8.55, 9.25, 9.95];
    const carrelNums  = [1, 2, 3, 4, 5, 6]; // 1 at South, 6 at North

    carrelNums.forEach((num, idx) => {
      const cz = carrelZList[idx];
      const cNode = new BABYLON.TransformNode(`west_carrel_${num}`, scene);
      cNode.parent = westNode;
      cNode.position = new BABYLON.Vector3(carrelStartX, 0, cz);

      // Desktop surface (faces West into wall)
      box(`wc_desk_${num}`, cD, 0.03, cW - 0.04, 0, cH - 0.015, 0, darkWood, true, cNode);
      // Back panel against West wall
      box(`wc_back_${num}`, 0.02, cH, cW - 0.04, -cD / 2 + 0.01, cH / 2, 0, darkWood, false, cNode);

      // Divider partition on South side
      box(`wc_div_s_${num}`, cD + 0.05, cH + divH, 0.03, 0.025, (cH + divH) / 2, -cW / 2 + 0.015, darkWood, true, cNode);
      // Divider partition on North side of last carrel
      if (idx === carrelNums.length - 1) {
        box(`wc_div_n_${num}`, cD + 0.05, cH + divH, 0.03, 0.025, (cH + divH) / 2, cW / 2 - 0.015, darkWood, true, cNode);
      }

      // White Rectangular Number Badge mounted on top of divider (Photo 2)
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
      bMat.emissiveColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
      bMat.disableLighting = true;

      const badge = BABYLON.MeshBuilder.CreatePlane(`wbadge_p_${num}`, { width: 0.12, height: 0.08 }, scene);
      badge.parent = cNode;
      badge.position = new BABYLON.Vector3(cD / 2 + 0.01, cH + divH - 0.05, -cW / 2 + 0.03);
      badge.rotation.y = Math.PI / 2; // Faces East into the room
      badge.material = bMat;

      // Computer setup (Carrel 5 gets Windows 10 blue screen!)
      const scr = (num === 5) ? win10Mat : null;
      addComputerSetup(`wc_st_${num}`, -0.05, cH, 0, -Math.PI / 2, cNode, scr);

      // Grey ergonomic monobloc chair tucked in front of carrel
      addMoldedPodChair(`wc_ch_${num}`, carrelStartX + cD / 2 + 0.40, cz, -Math.PI / 2, grayPlastic, westNode);
    });

    // Framed Notices Mounted on West Wall above Carrels 3 & 4 (Photo 2)
    const noticeY = 1.90;
    const noticeX = wallX + 0.01;

    // Notice 1: "SILENCE PLEASE" (Blue theme)
    const dtNotice1 = new BABYLON.DynamicTexture('dt_notice_silence', { width: 256, height: 256 }, scene, false);
    const n1Ctx = dtNotice1.getContext();
    n1Ctx.fillStyle = '#f8f9fa';
    n1Ctx.fillRect(0, 0, 256, 256);
    n1Ctx.fillStyle = '#0a4a82';
    n1Ctx.fillRect(8, 8, 240, 60);
    n1Ctx.fillStyle = '#ffffff';
    n1Ctx.font = '900 24px Arial, sans-serif';
    n1Ctx.textAlign = 'center';
    n1Ctx.fillText('SILENCE PLEASE', 128, 48);
    n1Ctx.strokeStyle = '#0a4a82';
    n1Ctx.lineWidth = 4;
    n1Ctx.strokeRect(8, 8, 240, 240);
    n1Ctx.fillStyle = '#202024';
    n1Ctx.font = 'bold 15px Arial, sans-serif';
    n1Ctx.fillText('OBSERVE PROPER', 128, 110);
    n1Ctx.fillText('LIBRARY DECORUM', 128, 140);
    n1Ctx.fillText('KEEP VOICES LOW', 128, 170);
    n1Ctx.fillText('AT ALL TIMES', 128, 200);
    dtNotice1.update();

    const n1Mat = new BABYLON.StandardMaterial('mat_n1_silence', scene);
    n1Mat.diffuseTexture = dtNotice1;

    const pNotice1 = BABYLON.MeshBuilder.CreatePlane('p_notice_silence', { width: 0.32, height: 0.32 }, scene);
    pNotice1.parent = westNode;
    pNotice1.position = new BABYLON.Vector3(noticeX, noticeY, 7.65);
    pNotice1.rotation.y = Math.PI / 2;
    pNotice1.material = n1Mat;

    // Notice 2: "NO FOOD & DRINK ALLOWED" (Yellow/Red border)
    const dtNotice2 = new BABYLON.DynamicTexture('dt_notice_nofood', { width: 256, height: 256 }, scene, false);
    const n2Ctx = dtNotice2.getContext();
    n2Ctx.fillStyle = '#fffdf0';
    n2Ctx.fillRect(0, 0, 256, 256);
    n2Ctx.fillStyle = '#d92518';
    n2Ctx.fillRect(8, 8, 240, 50);
    n2Ctx.fillStyle = '#ffffff';
    n2Ctx.font = '900 24px Arial, sans-serif';
    n2Ctx.textAlign = 'center';
    n2Ctx.fillText('NO FOOD OR DRINK', 128, 42);
    n2Ctx.strokeStyle = '#d92518';
    n2Ctx.lineWidth = 4;
    n2Ctx.strokeRect(8, 8, 240, 240);
    // Red prohibition circle and slash
    n2Ctx.strokeStyle = '#d92518';
    n2Ctx.lineWidth = 8;
    n2Ctx.beginPath();
    n2Ctx.arc(128, 150, 48, 0, Math.PI * 2);
    n2Ctx.stroke();
    n2Ctx.beginPath();
    n2Ctx.moveTo(94, 116);
    n2Ctx.lineTo(162, 184);
    n2Ctx.stroke();
    // Glass/cup icon
    n2Ctx.fillStyle = '#303038';
    n2Ctx.fillRect(116, 126, 24, 44);
    n2Ctx.fillStyle = '#d92518';
    n2Ctx.font = 'bold 16px Arial, sans-serif';
    n2Ctx.fillText('STRICTLY PROHIBITED', 128, 225);
    dtNotice2.update();

    const n2Mat = new BABYLON.StandardMaterial('mat_n2_nofood', scene);
    n2Mat.diffuseTexture = dtNotice2;

    const pNotice2 = BABYLON.MeshBuilder.CreatePlane('p_notice_nofood', { width: 0.32, height: 0.32 }, scene);
    pNotice2.parent = westNode;
    pNotice2.position = new BABYLON.Vector3(noticeX, noticeY, 8.10);
    pNotice2.rotation.y = Math.PI / 2;
    pNotice2.material = n2Mat;

    // Corner vertical metal conduit running from ceiling down wall (Photo 2)
    cyl('w_corner_conduit', 0.02, 0.02, CH, wallX + 0.03, CH / 2, 6.05, silverMetal, false, westNode);

    // Solid Brown Interior Wooden Door on Left (Photo 2 Left at Z = 5.60)
    const doorZ = 5.60;
    const doorW = 0.90;
    const doorH = 2.15;
    const doorFrameW = 0.06;

    // Door frame
    box('w_door_frame_t', 0.08, doorFrameW, doorW + doorFrameW * 2, wallX + 0.02, doorH + doorFrameW / 2, doorZ, darkWood, false, westNode);
    box('w_door_frame_l', 0.08, doorH, doorFrameW, wallX + 0.02, doorH / 2, doorZ - doorW / 2 - doorFrameW / 2, darkWood, false, westNode);
    box('w_door_frame_r', 0.08, doorH, doorFrameW, wallX + 0.02, doorH / 2, doorZ + doorW / 2 + doorFrameW / 2, darkWood, false, westNode);

    // Dark mahogany door leaf
    box('w_door_leaf', 0.04, doorH, doorW, wallX + 0.02, doorH / 2, doorZ, darkWood, true, westNode);

    // Silver lever handle
    cyl('w_door_handle_rose', 0.06, 0.06, 0.015, wallX + 0.045, 1.00, doorZ + doorW / 2 - 0.12, silverMetal, false, westNode);
    box('w_door_handle_bar', 0.015, 0.02, 0.12, wallX + 0.06, 1.00, doorZ + doorW / 2 - 0.06, silverMetal, false, westNode);

    // Light switch & conduit next to door (Photo 2)
    box('w_door_switch', 0.015, 0.12, 0.08, wallX + 0.01, 1.25, doorZ + doorW / 2 + 0.14, whiteEnamel, false, westNode);
    cyl('w_door_conduit', 0.015, 0.015, CH - 1.31, wallX + 0.01, 1.31 + (CH - 1.31) / 2, doorZ + doorW / 2 + 0.14, silverMetal, false, westNode);
  };
  buildWestWallCarrelRow();

  // ─── 5. North-West Area Behind Pillar (Photo 1 Left) ────────────────────────
  const buildNorthWestArea = () => {
    const nwNode = new BABYLON.TransformNode('nw_area_node', scene);
    nwNode.parent = root;

    // Study Carrel #19 facing South (Photo 1 Left)
    const c19X = -9.60;
    const c19Z = 9.80;
    const cW = 0.82;
    const cD = 0.62;
    const cH = 0.74;
    const divH = 0.52;

    box('c19_desk', cW, 0.03, cD, c19X, cH - 0.015, c19Z, darkWood, true, nwNode);
    box('c19_back', cW, cH, 0.02, c19X, cH / 2, c19Z + cD / 2 - 0.01, darkWood, false, nwNode);
    box('c19_div_l', 0.03, cH + divH, cD, c19X - cW / 2 + 0.015, (cH + divH) / 2, c19Z, darkWood, true, nwNode);
    box('c19_div_r', 0.03, cH + divH, cD, c19X + cW / 2 - 0.015, (cH + divH) / 2, c19Z, darkWood, true, nwNode);

    // White number badge "19" (Photo 1)
    const dt19 = new BABYLON.DynamicTexture('dt_cnum_19', { width: 128, height: 128 }, scene, false);
    const ctx19 = dt19.getContext();
    ctx19.fillStyle = '#ffffff';
    ctx19.fillRect(0, 0, 128, 128);
    ctx19.strokeStyle = '#202024';
    ctx19.lineWidth = 6;
    ctx19.strokeRect(4, 4, 120, 120);
    ctx19.fillStyle = '#101014';
    ctx19.font = '900 68px "Arial Black", Arial, sans-serif';
    ctx19.textAlign = 'center';
    ctx19.textBaseline = 'middle';
    ctx19.fillText('19', 64, 64);
    dt19.update();

    const m19 = new BABYLON.StandardMaterial('mat_nbadge_19', scene);
    m19.diffuseTexture  = dt19;
    m19.emissiveColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
    m19.disableLighting = true;

    const b19 = BABYLON.MeshBuilder.CreatePlane('badge_p_19', { width: 0.12, height: 0.08 }, scene);
    b19.parent = nwNode;
    b19.position = new BABYLON.Vector3(c19X + cW / 2, cH + divH - 0.05, c19Z - cD / 2 + 0.01);
    b19.rotation.y = Math.PI; // Faces south/camera
    b19.material = m19;

    addComputerSetup('c19', c19X, cH, c19Z, Math.PI, nwNode);
    addMoldedPodChair('c19_ch', c19X, c19Z - 0.50, Math.PI, maroonPlastic, nwNode);

    // Black cylindrical wastebasket on floor beside Carrel 19 (Photo 1)
    cyl('wastebasket', 0.28, 0.22, 0.38, c19X + cW / 2 + 0.20, 0.19, c19Z - 0.35, blackPlastic, true, nwNode, 18);

    // Vintage Multi-Drawer Library Card Catalog Cabinet against wall (Photo 1 Background Left)
    const ccX = -10.50;
    const ccZ = 10.35;
    const ccW = 1.30; // along X
    const ccD = 0.45; // along Z
    const ccH = 1.45;

    // Oak wood cabinet body
    box('cc_body', ccW, ccH, ccD, ccX, ccH / 2, ccZ, oakWood, true, nwNode);
    box('cc_top_molding', ccW + 0.06, 0.05, ccD + 0.06, ccX, ccH + 0.025, ccZ, woodTrim, false, nwNode);

    // 48 Card Drawers (6 rows x 8 cols)
    const numRows = 6;
    const numCols = 8;
    const drawW = (ccW - 0.08) / numCols;
    const drawH = (ccH - 0.20) / numRows;

    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const dx = ccX - ccW / 2 + 0.04 + c * drawW + drawW / 2;
        const dy = 0.12 + r * drawH + drawH / 2;
        const dz = ccZ - ccD / 2 - 0.005;

        // Drawer face frame
        box(`cc_df_${r}_${c}`, drawW - 0.015, drawH - 0.015, 0.01, dx, dy, dz, oakWood, false, nwNode);
        // Brass pull handle
        box(`cc_bh_${r}_${c}`, drawW * 0.45, 0.015, 0.015, dx, dy, dz - 0.01, brassMat, false, nwNode);
      }
    }
  };
  buildNorthWestArea();

  // ─── 6. Two Center 4-Station Round Carrel Pods (Photo 1 & Photo 2 Center) ───
  const buildRoundCarrelPod = (px, pz, podId) => {
    const podNode = new BABYLON.TransformNode('pod_' + podId, scene);
    podNode.parent = root;
    podNode.position = new BABYLON.Vector3(px, 0, pz);

    const radius = 1.00; // 2.0m diameter
    const tableH = 0.74;

    // Round wooden table surface
    cyl(`pod_table_${podId}`, radius * 2, radius * 2, 0.04, 0, tableH - 0.02, 0, cherryWood, true, podNode, 32);
    // Sturdy central cylindrical pedestal
    cyl(`pod_base_${podId}`, 0.45, 0.45, tableH - 0.04, 0, (tableH - 0.04) / 2, 0, cherryWood, true, podNode, 24);

    // 4 Curved Radial Vertical Dividers (radiating at 0, 90, 180, 270 deg)
    // Arched curved wooden fin profile rising in center (Photo 1 & Photo 2)
    const finThick = 0.03;
    const finH     = 0.55; // Rises to Y = 1.29m in center
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const fNode = new BABYLON.TransformNode(`pod_fin_node_${podId}_${i}`, scene);
      fNode.parent = podNode;
      fNode.rotation.y = angle;

      // Inner tall fin segment
      box(`pod_fin_in_${podId}_${i}`, 0.45, finH, finThick, 0.25, tableH + finH / 2, 0, cherryWood, true, fNode);
      // Outer tapered curved fin segment
      box(`pod_fin_out_${podId}_${i}`, 0.45, finH * 0.70, finThick, 0.70, tableH + (finH * 0.70) / 2, 0, cherryWood, true, fNode);

      // Under-desk vertical box panel enclosure for PC tower / privacy (Photo 1 & 2)
      box(`pod_under_${podId}_${i}`, 0.60, tableH - 0.04, 0.03, 0.45, (tableH - 0.04) / 2, 0, cherryWood, true, fNode);
    }

    // 4 Computer Workstations + Chairs (one at each quadrant: 45, 135, 225, 315 deg)
    // In Pod 1: Two Burgundy chairs on West side (Photo 2), two Grey chairs on East side (Photo 1)
    const chairColors = (podId === '1')
      ? [maroonPlastic, maroonPlastic, grayPlastic, grayPlastic]
      : [grayPlastic, maroonPlastic, grayPlastic, maroonPlastic];

    for (let q = 0; q < 4; q++) {
      const qAngle = (q * Math.PI) / 2 + Math.PI / 4;
      const compDist = 0.58;
      const cx = Math.sin(qAngle) * compDist;
      const cz = Math.cos(qAngle) * compDist;
      // Computer faces outward toward student
      addComputerSetup(`pod_${podId}_st_${q}`, cx, tableH, cz, qAngle + Math.PI, podNode);

      // Chair positioned outward from table
      const chairDist = 1.15;
      const chX = Math.sin(qAngle) * chairDist;
      const chZ = Math.cos(qAngle) * chairDist;
      addMoldedPodChair(`pod_${podId}_ch_${q}`, chX, chZ, qAngle, chairColors[q], podNode);
    }
  };

  // Build Pod 1 (Foreground Center) and Pod 2 (Rear Center) along room axis (West -> East)
  buildRoundCarrelPod(-5.80, 7.80, '1');
  buildRoundCarrelPod(-2.20, 7.80, '2');

  // ─── 7. Perimeter Numbered Carrels along South Wall (Photo 1 Right Side) ───
  const buildSouthWallCarrelRow = () => {
    const rowNode = new BABYLON.TransformNode('south_carrel_row_node', scene);
    rowNode.parent = root;

    const wallZ   = ROOM_Z_MIN; // Desk back against wall at Z = 5.15
    const deskW   = 0.82;
    const deskD   = 0.65;
    const deskH   = 0.74;
    const divH    = 0.52; // Divider top at Y = 1.26m
    const deskCZ  = wallZ + deskD / 2; // 5.475

    // Carrels numbered 9 through 16:
    // Carrel 9 closest to entrance/west, increasing towards East (Photo 1)
    const carrelNumbers = [9, 10, 11, 12, 13, 14, 15, 16];
    const startX = -8.40;

    carrelNumbers.forEach((num, idx) => {
      const cx = startX + idx * deskW;
      const cNode = new BABYLON.TransformNode(`wall_carrel_${num}`, scene);
      cNode.parent = rowNode;
      cNode.position = new BABYLON.Vector3(cx, 0, deskCZ);

      // Desktop surface
      box(`c_desk_${num}`, deskW - 0.04, 0.03, deskD, 0, deskH - 0.015, 0, darkWood, true, cNode);
      // Back panel against wall
      box(`c_back_${num}`, deskW - 0.04, deskH, 0.02, 0, deskH / 2, -deskD / 2 + 0.01, darkWood, false, cNode);

      // Left divider partition
      box(`c_div_l_${num}`, 0.03, deskH + divH, deskD + 0.05, -deskW / 2 + 0.015, (deskH + divH) / 2, 0.025, darkWood, true, cNode);
      // Right divider partition on last unit
      if (idx === carrelNumbers.length - 1) {
        box(`c_div_r_${num}`, 0.03, deskH + divH, deskD + 0.05, deskW / 2 - 0.015, (deskH + divH) / 2, 0.025, darkWood, true, cNode);
      }

      // Authentic White Rectangular Number Badge mounted on top of divider (Photo 1)
      const numBadgeW = 0.12;
      const numBadgeH = 0.08;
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
      badgeMat.emissiveColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
      badgeMat.disableLighting = true;

      // Badge faces North-West into the walkway so it is clearly legible from entrance
      const badgePlane = BABYLON.MeshBuilder.CreatePlane(`badge_p_${num}`, { width: numBadgeW, height: numBadgeH }, scene);
      badgePlane.parent = cNode;
      badgePlane.position = new BABYLON.Vector3(-deskW / 2 + 0.035, deskH + divH - 0.05, deskD / 2);
      badgePlane.rotation.y = Math.PI - 0.35; // Angled toward entrance
      badgePlane.material = badgeMat;

      // Computer setup on desk (facing South into wall)
      addComputerSetup(`wc_${num}`, 0, deskH, -0.05, 0, cNode);

      // Authentic solid wood library chair with black padded cushion & vertical slats (Photo 1)
      addWoodStudyChair(`wc_ch_${num}`, cx, deskCZ + deskD / 2 + 0.40, 0, rowNode);
    });
  };
  buildSouthWallCarrelRow();

  // ─── 8. East / Far Wall: 4-Pane Window & Standing AC Tower (Photo 1 Background) ─
  const buildEastWallAndACTower = () => {
    const eastNode = new BABYLON.TransformNode('east_wall_node', scene);
    eastNode.parent = root;

    const wallX = ROOM_X_MAX; // 0.47m
    const wallLen = ROOM_DEPTH; // 5.50m
    const midZ  = ROOM_MID_Z; // 7.90m

    // Solid white wall floor to ceiling
    box('ir_east_wall', 0.20, CH, wallLen, wallX, CH / 2, midZ, wallWhite, true, eastNode);

    // Dark mahogany crown molding at ceiling (Photo 1)
    box('ir_east_molding', 0.08, 0.12, wallLen, wallX - 0.06, CH - 0.06, midZ, woodTrim, false, eastNode);
    box('ir_east_band',    0.04, 0.04, wallLen, wallX - 0.08, CH - 0.35, midZ, woodTrim, false, eastNode);

    // A. Large 4-Pane Window looking into Book Stacks (Photo 1 Center Background)
    const winW = 2.40;
    const winH = 1.30;
    const winZ = 8.10;
    const winY = 1.80;

    // Window frame outer border
    box('win_frame_t', 0.10, 0.06, winW + 0.08, wallX - 0.06, winY + winH / 2, winZ, woodTrim, false, eastNode);
    box('win_frame_b', 0.12, 0.08, winW + 0.10, wallX - 0.06, winY - winH / 2, winZ, woodTrim, false, eastNode); // Wide sill
    box('win_frame_l', 0.10, winH, 0.06, wallX - 0.06, winY, winZ - winW / 2, woodTrim, false, eastNode);
    box('win_frame_r', 0.10, winH, 0.06, wallX - 0.06, winY, winZ + winW / 2, woodTrim, false, eastNode);

    // Mullions (center horizontal bar & center vertical bar)
    box('win_mul_h', 0.06, 0.04, winW, wallX - 0.06, winY, winZ, woodTrim, false, eastNode);
    box('win_mul_v', 0.06, winH, 0.04, wallX - 0.06, winY, winZ, woodTrim, false, eastNode);

    // Clear glass panes
    box('win_glass', 0.02, winH - 0.04, winW - 0.04, wallX - 0.06, winY, winZ, glassClear, false, eastNode);

    // B. Tall Standing Floor Air Conditioner (AC Tower, Photo 1 Far Right Corner)
    const acX = wallX - 0.35;
    const acZ = 5.65;
    const acW = 0.55;
    const acD = 0.45;
    const acH = 1.90;

    // White appliance vertical tower
    box('ac_body', acW, acH, acD, acX, acH / 2, acZ, whiteEnamel, true, eastNode);

    // Top motorized horizontal air discharge louvers
    box('ac_louver_recess', acW - 0.08, 0.35, 0.02, acX, acH - 0.25, acZ + acD / 2 + 0.005, blackPlastic, false, eastNode);
    for (let l = 0; l < 5; l++) {
      box(`ac_louver_${l}`, acW - 0.10, 0.015, 0.03, acX, acH - 0.38 + l * 0.06, acZ + acD / 2 + 0.015, whiteEnamel, false, eastNode);
    }

    // Digital LED temperature & control display
    box('ac_display', 0.18, 0.08, 0.01, acX, acH - 0.50, acZ + acD / 2 + 0.008, mat('ac_disp', 0.1, 0.1, 0.1, { emi: [0.2, 0.8, 0.4] }), false, eastNode);

    // Bottom air intake grille (horizontal slatted slots)
    box('ac_grille_bg', acW - 0.08, 0.65, 0.02, acX, 0.45, acZ + acD / 2 + 0.005, mat('ac_grille', 0.25, 0.25, 0.28), false, eastNode);
    for (let g = 0; g < 8; g++) {
      box(`ac_slot_${g}`, acW - 0.10, 0.015, 0.005, acX, 0.18 + g * 0.07, acZ + acD / 2 + 0.016, whiteEnamel, false, eastNode);
    }

    // Electrical breaker / junction boxes on the wall next to AC unit (Photo 1)
    box('elec_box_1', 0.04, 0.24, 0.18, wallX - 0.04, 1.85, 6.20, mat('elec_b1', 0.68, 0.70, 0.72), false, eastNode);
    box('elec_box_2', 0.04, 0.18, 0.14, wallX - 0.04, 1.55, 6.20, mat('elec_b2', 0.68, 0.70, 0.72), false, eastNode);

    // Security camera in upper corner (Photo 1)
    cyl('ir_cctv_base', 0.10, 0.10, 0.04, wallX - 0.10, CH - 0.15, ROOM_Z_MAX - 0.15, whiteEnamel, false, eastNode);
    box('ir_cctv_body', 0.08, 0.08, 0.14, wallX - 0.15, CH - 0.20, ROOM_Z_MAX - 0.15, whiteEnamel, false, eastNode);
  };
  buildEastWallAndACTower();

  // ─── 9. Ceiling Fans & Lighting Fixtures (Photo 1 & Photo 2) ────────────────
  const buildCeilingAndFans = () => {
    // Two Hanging Oscillating Ceiling Fans (Photo 1 & Photo 2)
    const addCeilingFan = (name, fX, fZ) => {
      const fanNode = new BABYLON.TransformNode('fan_' + name, scene);
      fanNode.parent = root;
      const fY = 2.70;

      cyl(name + '_rod',   0.03, 0.03, 0.35, fX, CH - 0.175, fZ, whiteEnamel, false, fanNode);
      cyl(name + '_motor', 0.18, 0.18, 0.12, fX, fY,          fZ, whiteEnamel, false, fanNode);
      // Circular wire safety cage angled slightly downward (Photo 1 & 2)
      const cage = cyl(name + '_cage',  0.55, 0.55, 0.08, fX, fY - 0.06, fZ, mat('fcage_' + name, 0.88, 0.88, 0.90, { spec: 0.5 }), false, fanNode, 24);
      cage.rotation.z = -0.15;
      cyl(name + '_hub',   0.08, 0.08, 0.04, fX, fY - 0.06,   fZ, mat('fhub_' + name, 0.35, 0.35, 0.40), false, fanNode);
      for (let b = 0; b < 3; b++) {
        const bl = box(`${name}_bl_${b}`, 0.22, 0.01, 0.06, fX, fY - 0.06, fZ, mat('fbl_' + name, 0.85, 0.88, 0.90), false, fanNode);
        bl.rotation.y = (b * Math.PI * 2) / 3;
      }
    };

    addCeilingFan('fan_pod_1', -5.80, 7.80);
    addCeilingFan('fan_pod_2', -2.20, 7.80);

    // Recessed Fluorescent Troffers in Ceiling (Photo 1 & Photo 2)
    const troffers = [
      { x: -4.00, z: 7.80 }, // Centered between ceiling fans
      { x: -7.50, z: 6.40 },
      { x: -3.50, z: 6.40 },
      { x: -7.50, z: 9.20 },
      { x: -3.50, z: 9.20 },
      { x: -1.00, z: 7.80 },
    ];
    troffers.forEach((tc, tIdx) => {
      box(`ir_troffer_bz_${tIdx}`, 1.24, 0.02, 0.64, tc.x, CH - 0.01, tc.z, silverMetal);
      box(`ir_troffer_df_${tIdx}`, 1.16, 0.01, 0.56, tc.x, CH - 0.02, tc.z, trofferLight);
    });
  };
  buildCeilingAndFans();

  console.log('[CyberStation] Successfully initialized authentic UB Internet Room matching Photo 1 & Photo 2.');
  return root;
}
