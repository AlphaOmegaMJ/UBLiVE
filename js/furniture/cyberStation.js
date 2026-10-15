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

  // ─── 1. Architectural Walls & Perimeter Moldings ────────────────────────────
  const buildRoomEnclosure = () => {
    const wallNode = new BABYLON.TransformNode('ir_walls_node', scene);
    wallNode.parent = root;

    // A. South Solid Wall (Z = 5.15) — Front Face sits at Z = 5.15
    // Baseboard, crown molding & secondary trim band along the South Wall
    box('south_baseboard', ROOM_WIDTH, 0.10, 0.06, ROOM_MID_X, 0.05, ROOM_Z_MIN + 0.03, woodTrim, false, wallNode);
    box('south_crown',     ROOM_WIDTH, 0.12, 0.08, ROOM_MID_X, CH - 0.06, ROOM_Z_MIN + 0.04, woodTrim, false, wallNode);
    box('south_band',      ROOM_WIDTH, 0.04, 0.04, ROOM_MID_X, CH - 0.35, ROOM_Z_MIN + 0.02, woodTrim, false, wallNode);

    // B. North Wall from X = -5.33 to ROOM_X_MAX (Solid dividing wall to rear rooms)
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
    box('ir_ceiling', ROOM_WIDTH, 0.10, ROOM_DEPTH, ROOM_MID_X, CH + 0.05, ROOM_MID_Z, wallWhite, false, wallNode);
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

  // ─── 2. Structural Column / Pillar (Shifted to Left Edge: X = -9.20, Z = 9.20) ─
  const buildCentralPillar = () => {
    const colNode = new BABYLON.TransformNode('pillar_node', scene);
    colNode.parent = root;

    // Sits on the left edge of the aisle, keeping the entrance path wide open
    const pX = -9.20;
    const pZ = 9.20;
    const pSize = 0.50;

    box('column_main', pSize, CH, pSize, pX, CH / 2, pZ, wallWhite, true, colNode);

    // Dark mahogany crown molding wrapping around top
    box('col_molding_n', pSize + 0.08, 0.12, 0.04, pX, CH - 0.06, pZ + pSize / 2 + 0.02, woodTrim, false, colNode);
    box('col_molding_s', pSize + 0.08, 0.12, 0.04, pX, CH - 0.06, pZ - pSize / 2 - 0.02, woodTrim, false, colNode);
    box('col_molding_e', 0.04, 0.12, pSize + 0.08, pX + pSize / 2 + 0.02, CH - 0.06, pZ, woodTrim, false, colNode);
    box('col_molding_w', 0.04, 0.12, pSize + 0.08, pX - pSize / 2 - 0.02, CH - 0.06, pZ, woodTrim, false, colNode);

    const bandY = CH - 0.35;
    box('col_band_n', pSize + 0.05, 0.04, 0.025, pX, bandY, pZ + pSize / 2 + 0.012, woodTrim, false, colNode);
    box('col_band_s', pSize + 0.05, 0.04, 0.025, pX, bandY, pZ - pSize / 2 - 0.012, woodTrim, false, colNode);
    box('col_band_e', 0.025, 0.04, pSize + 0.05, pX + pSize / 2 + 0.012, bandY, pZ, woodTrim, false, colNode);
    box('col_band_w', 0.025, 0.04, pSize + 0.05, pX - pSize / 2 - 0.012, bandY, pZ, woodTrim, false, colNode);

    // Dual light switch gang box on the WEST FACE (Photo 1)
    const swY = 1.35;
    const faceX = pX - pSize / 2 - 0.008;
    box('col_switch_plate', 0.015, 0.14, 0.20, faceX, swY, pZ, whiteEnamel, false, colNode);
    box('col_sw_1', 0.01, 0.05, 0.03, faceX - 0.008, swY, pZ - 0.04, mat('sw1', 0.88, 0.85, 0.78), false, colNode);
    box('col_sw_2', 0.01, 0.05, 0.03, faceX - 0.008, swY, pZ + 0.04, mat('sw2', 0.88, 0.85, 0.78), false, colNode);

    cyl('col_conduit', 0.02, 0.02, CH - (swY + 0.07), faceX - 0.005, swY + 0.07 + (CH - swY - 0.07) / 2, pZ, whiteEnamel, false, colNode);

    const cableMat = mat('net_cables', 0.10, 0.35, 0.80);
    box('col_cables', 0.04, 0.04, 0.35, pX - pSize / 2 - 0.02, CH - 0.08, pZ, cableMat, false, colNode);
  };
  buildCentralPillar();

  // ─── 3. Glass-Top Logbook Reception Desk (Tucked along North Partition) ─────
  const buildLogbookReceptionDesk = () => {
    const deskNode = new BABYLON.TransformNode('logbook_desk_node', scene);
    deskNode.parent = root;

    // Sits flush against the glass partition wall to the East of the door opening
    const dX = -6.80;
    const dZ = 10.15;
    const dW = 1.10;
    const dD = 0.50;
    const dH = 0.74;

    deskNode.position = new BABYLON.Vector3(dX, 0, dZ);

    box('lb_glass_top', dW, 0.015, dD, 0, dH - 0.0075, 0, glassClear, true, deskNode);

    const frameMat = silverMetal;
    box('lb_frame_f', dW - 0.04, 0.025, 0.025, 0, dH - 0.025,  dD / 2 - 0.025, frameMat, false, deskNode);
    box('lb_frame_b', dW - 0.04, 0.025, 0.025, 0, dH - 0.025, -dD / 2 + 0.025, frameMat, false, deskNode);
    box('lb_frame_l', 0.025, 0.025, dD - 0.04, -dW / 2 + 0.025, dH - 0.025, 0, frameMat, false, deskNode);
    box('lb_frame_r', 0.025, 0.025, dD - 0.04,  dW / 2 - 0.025, dH - 0.025, 0, frameMat, false, deskNode);

    const legR = 0.016;
    cyl('lb_leg_fl', legR * 2, legR * 2, dH - 0.015, -dW / 2 + 0.035, (dH - 0.015) / 2,  dD / 2 - 0.035, frameMat, false, deskNode);
    cyl('lb_leg_fr', legR * 2, legR * 2, dH - 0.015,  dW / 2 - 0.035, (dH - 0.015) / 2,  dD / 2 - 0.035, frameMat, false, deskNode);
    cyl('lb_leg_bl', legR * 2, legR * 2, dH - 0.015, -dW / 2 + 0.035, (dH - 0.015) / 2, -dD / 2 + 0.035, frameMat, false, deskNode);
    cyl('lb_leg_br', legR * 2, legR * 2, dH - 0.015,  dW / 2 - 0.035, (dH - 0.015) / 2, -dD / 2 + 0.035, frameMat, false, deskNode);

    // Green Acrylic Standee Sign (Photo 2)
    const signW = 0.26;
    const signH = 0.16;
    const dtSign = new BABYLON.DynamicTexture('dt_logbook_sign', { width: 512, height: 320 }, scene, false);
    const sCtx = dtSign.getContext();

    sCtx.fillStyle = '#0f7b3e';
    sCtx.fillRect(0, 0, 512, 320);

    sCtx.lineWidth = 8;
    sCtx.strokeStyle = '#ffffff';
    sCtx.strokeRect(10, 10, 492, 300);

    sCtx.fillStyle = '#ffffff';
    sCtx.fillRect(36, 110, 80, 100);
    sCtx.fillStyle = '#0f7b3e';
    sCtx.fillRect(44, 118, 64, 84);
    sCtx.fillStyle = '#ffffff';
    for (let l = 0; l < 4; l++) sCtx.fillRect(52, 130 + l * 16, 48, 6);

    sCtx.fillStyle = '#ffffff';
    sCtx.beginPath();
    sCtx.moveTo(110, 85);
    sCtx.lineTo(135, 110);
    sCtx.lineTo(95, 150);
    sCtx.lineTo(70, 125);
    sCtx.closePath();
    sCtx.fill();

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

    const signPlane = BABYLON.MeshBuilder.CreatePlane('lb_sign_face', { width: signW, height: signH }, scene);
    signPlane.parent = deskNode;
    signPlane.position = new BABYLON.Vector3(-0.22, dH + signH / 2 + 0.02, -0.05);
    signPlane.rotation.x = -0.22;
    signPlane.rotation.y = Math.PI - 0.20;
    signPlane.material = signMat;

    box('lb_sign_base', signW, 0.008, 0.10, -0.22, dH + 0.004, -0.05, glassClear, false, deskNode);

    // Open Student Logbook Ledger Notebook (Photo 2)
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

    const bookPlane = BABYLON.MeshBuilder.CreatePlane('lb_book_face', { width: 0.32, height: 0.22 }, scene);
    bookPlane.parent = deskNode;
    bookPlane.position = new BABYLON.Vector3(0.16, dH + 0.008, 0.02);
    bookPlane.rotation.x = Math.PI / 2;
    bookPlane.rotation.y = 0.08;
    bookPlane.material = bookMat;

    box('lb_book_cover', 0.34, 0.006, 0.24, 0.16, dH + 0.003, 0.02, mat('lb_cover', 0.15, 0.12, 0.10), false, deskNode);
    cyl('lb_pen', 0.008, 0.008, 0.14, 0.36, dH + 0.005, 0.05, mat('lb_pen_m', 0.1, 0.2, 0.6), false, deskNode);

    // Reception Desk Chair
    const chMat = mat('lb_chair_m', 0.65, 0.45, 0.25, { spec: 0.2 });
    addMoldedPodChair('lb_chair', 0, 0.38, Math.PI, chMat, deskNode);
  };
  buildLogbookReceptionDesk();

  // ─── 4. West Wall 6-Station Computer Carrels & Solid Brown Door (Photo 2) ───
  const buildWestWallCarrelRow = () => {
    const westNode = new BABYLON.TransformNode('west_carrel_row_node', scene);
    westNode.parent = root;

    const wallX = ROOM_X_MIN; // -11.33
    const cW    = 0.60; // carrel width along Z
    const cD    = 0.55; // carrel depth along X
    const cH    = 0.74; // desktop height
    const divH  = 0.50; // divider height
    const carrelStartX = wallX + cD / 2; // -11.055

    // Windows 10 Default Blue Screen (Carrel 5)
    const dtWin10 = new BABYLON.DynamicTexture('dt_win10_screen', { width: 512, height: 288 }, scene, false);
    const wCtx = dtWin10.getContext();

    const winGrad = wCtx.createLinearGradient(0, 0, 512, 288);
    winGrad.addColorStop(0, '#001833');
    winGrad.addColorStop(0.4, '#003366');
    winGrad.addColorStop(0.7, '#005599');
    winGrad.addColorStop(1, '#002244');
    wCtx.fillStyle = winGrad;
    wCtx.fillRect(0, 0, 512, 288);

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

    drawWinPane(225, 105, 270, 95,  270, 138, 225, 140);
    drawWinPane(225, 148, 270, 146, 270, 189, 225, 179);
    drawWinPane(278, 93,  335, 80,  335, 136, 278, 138);
    drawWinPane(278, 146, 335, 148, 335, 204, 278, 191);

    wCtx.fillStyle = 'rgba(10, 15, 25, 0.85)';
    wCtx.fillRect(0, 260, 512, 28);
    wCtx.fillStyle = '#ffffff';
    wCtx.fillRect(10, 266, 14, 14);
    dtWin10.update();

    const win10Mat = new BABYLON.StandardMaterial('mat_win10_desktop', scene);
    win10Mat.diffuseTexture  = dtWin10;
    win10Mat.emissiveColor   = new BABYLON.Color3(0.20, 0.60, 0.98);
    win10Mat.disableLighting = true;

    // Row of 6 Carrels along West Wall: Z from 6.30 to 9.70
    const carrelZList = [6.40, 7.05, 7.70, 8.35, 9.00, 9.65];
    const carrelNums  = [1, 2, 3, 4, 5, 6];

    carrelNums.forEach((num, idx) => {
      const cz = carrelZList[idx];
      const cNode = new BABYLON.TransformNode(`west_carrel_${num}`, scene);
      cNode.parent = westNode;
      cNode.position = new BABYLON.Vector3(carrelStartX, 0, cz);

      box(`wc_desk_${num}`, cD, 0.03, cW - 0.04, 0, cH - 0.015, 0, darkWood, true, cNode);
      box(`wc_back_${num}`, 0.02, cH, cW - 0.04, -cD / 2 + 0.01, cH / 2, 0, darkWood, false, cNode);

      box(`wc_div_s_${num}`, cD + 0.04, cH + divH, 0.025, 0.02, (cH + divH) / 2, -cW / 2 + 0.012, darkWood, true, cNode);
      if (idx === carrelNums.length - 1) {
        box(`wc_div_n_${num}`, cD + 0.04, cH + divH, 0.025, 0.02, (cH + divH) / 2, cW / 2 - 0.012, darkWood, true, cNode);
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
      bMat.emissiveColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
      bMat.disableLighting = true;

      const badge = BABYLON.MeshBuilder.CreatePlane(`wbadge_p_${num}`, { width: 0.12, height: 0.08 }, scene);
      badge.parent = cNode;
      badge.position = new BABYLON.Vector3(cD / 2 + 0.01, cH + divH - 0.05, -cW / 2 + 0.025);
      badge.rotation.y = Math.PI / 2;
      badge.material = bMat;

      const scr = (num === 5) ? win10Mat : null;
      addComputerSetup(`wc_st_${num}`, -0.04, cH, 0, -Math.PI / 2, cNode, scr);

      addMoldedPodChair(`wc_ch_${num}`, carrelStartX + cD / 2 + 0.30, cz, -Math.PI / 2, grayPlastic, westNode);
    });

    // Wall Notices above Carrels 3 & 4 (Photo 2)
    const noticeY = 1.90;
    const noticeX = wallX + 0.01;

    // Notice 1: "SILENCE PLEASE"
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
    pNotice1.position = new BABYLON.Vector3(noticeX, noticeY, 7.70);
    pNotice1.rotation.y = Math.PI / 2;
    pNotice1.material = n1Mat;

    // Notice 2: "NO FOOD & DRINK ALLOWED"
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
    n2Ctx.strokeStyle = '#d92518';
    n2Ctx.lineWidth = 8;
    n2Ctx.beginPath();
    n2Ctx.arc(128, 150, 48, 0, Math.PI * 2);
    n2Ctx.stroke();
    n2Ctx.beginPath();
    n2Ctx.moveTo(94, 116);
    n2Ctx.lineTo(162, 184);
    n2Ctx.stroke();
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
    pNotice2.position = new BABYLON.Vector3(noticeX, noticeY, 8.25);
    pNotice2.rotation.y = Math.PI / 2;
    pNotice2.material = n2Mat;

    cyl('w_corner_conduit', 0.02, 0.02, CH, wallX + 0.03, CH / 2, 5.95, silverMetal, false, westNode);

    // Solid Brown Wooden Door (Photo 2 Left at Z = 5.60)
    const doorZ = 5.60;
    const doorW = 0.88;
    const doorH = 2.15;
    const doorFrameW = 0.05;

    box('w_door_frame_t', 0.08, doorFrameW, doorW + doorFrameW * 2, wallX + 0.02, doorH + doorFrameW / 2, doorZ, darkWood, false, westNode);
    box('w_door_frame_l', 0.08, doorH, doorFrameW, wallX + 0.02, doorH / 2, doorZ - doorW / 2 - doorFrameW / 2, darkWood, false, westNode);
    box('w_door_frame_r', 0.08, doorH, doorFrameW, wallX + 0.02, doorH / 2, doorZ + doorW / 2 + doorFrameW / 2, darkWood, false, westNode);

    box('w_door_leaf', 0.04, doorH, doorW, wallX + 0.02, doorH / 2, doorZ, darkWood, true, westNode);

    cyl('w_door_handle_rose', 0.06, 0.06, 0.015, wallX + 0.045, 1.00, doorZ + doorW / 2 - 0.12, silverMetal, false, westNode);
    box('w_door_handle_bar', 0.015, 0.02, 0.12, wallX + 0.06, 1.00, doorZ + doorW / 2 - 0.06, silverMetal, false, westNode);

    box('w_door_switch', 0.015, 0.12, 0.08, wallX + 0.01, 1.25, doorZ + doorW / 2 + 0.14, whiteEnamel, false, westNode);
    cyl('w_door_conduit', 0.015, 0.015, CH - 1.31, wallX + 0.01, 1.31 + (CH - 1.31) / 2, doorZ + doorW / 2 + 0.14, silverMetal, false, westNode);
  };
  buildWestWallCarrelRow();

  // ─── 5. North-West Nook Behind Pillar (Photo 1 Left) ────────────────────────
  const buildNorthWestArea = () => {
    const nwNode = new BABYLON.TransformNode('nw_area_node', scene);
    nwNode.parent = root;

    // Study Carrel #19 against North Wall
    const c19X = -10.30;
    const c19Z = 10.15;
    const cW = 0.80;
    const cD = 0.55;
    const cH = 0.74;
    const divH = 0.50;

    box('c19_desk', cW, 0.03, cD, c19X, cH - 0.015, c19Z, darkWood, true, nwNode);
    box('c19_back', cW, cH, 0.02, c19X, cH / 2, c19Z + cD / 2 - 0.01, darkWood, false, nwNode);
    box('c19_div_l', 0.025, cH + divH, cD, c19X - cW / 2 + 0.012, (cH + divH) / 2, c19Z, darkWood, true, nwNode);
    box('c19_div_r', 0.025, cH + divH, cD, c19X + cW / 2 - 0.012, (cH + divH) / 2, c19Z, darkWood, true, nwNode);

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
    b19.rotation.y = Math.PI;
    b19.material = m19;

    addComputerSetup('c19', c19X, cH, c19Z, Math.PI, nwNode);
    addMoldedPodChair('c19_ch', c19X, c19Z - 0.42, Math.PI, maroonPlastic, nwNode);

    cyl('wastebasket', 0.26, 0.20, 0.36, c19X + cW / 2 + 0.20, 0.18, c19Z - 0.30, blackPlastic, false, nwNode, 18);

    // Vintage Multi-Drawer Library Card Catalog Cabinet against wall (Photo 1 Background Left)
    const ccX = -10.80;
    const ccZ = 10.35;
    const ccW = 1.10;
    const ccD = 0.40;
    const ccH = 1.45;

    box('cc_body', ccW, ccH, ccD, ccX, ccH / 2, ccZ, oakWood, true, nwNode);
    box('cc_top_molding', ccW + 0.06, 0.05, ccD + 0.06, ccX, ccH + 0.025, ccZ, woodTrim, false, nwNode);

    const numRows = 6;
    const numCols = 6;
    const drawW = (ccW - 0.08) / numCols;
    const drawH = (ccH - 0.20) / numRows;

    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const dx = ccX - ccW / 2 + 0.04 + c * drawW + drawW / 2;
        const dy = 0.12 + r * drawH + drawH / 2;
        const dz = ccZ - ccD / 2 - 0.005;

        box(`cc_df_${r}_${c}`, drawW - 0.015, drawH - 0.015, 0.01, dx, dy, dz, oakWood, false, nwNode);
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

    const radius = 0.65; // Authentic 1.30m diameter compact collegiate study pod
    const tableH = 0.74;

    cyl(`pod_table_${podId}`, radius * 2, radius * 2, 0.04, 0, tableH - 0.02, 0, cherryWood, true, podNode, 32);
    cyl(`pod_base_${podId}`, 0.38, 0.38, tableH - 0.04, 0, (tableH - 0.04) / 2, 0, cherryWood, true, podNode, 24);

    const finThick = 0.025;
    const finH     = 0.48; // Rises to Y = 1.22m in center
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const fNode = new BABYLON.TransformNode(`pod_fin_node_${podId}_${i}`, scene);
      fNode.parent = podNode;
      fNode.rotation.y = angle;

      box(`pod_fin_in_${podId}_${i}`, 0.30, finH, finThick, 0.17, tableH + finH / 2, 0, cherryWood, true, fNode);
      box(`pod_fin_out_${podId}_${i}`, 0.32, finH * 0.70, finThick, 0.48, tableH + (finH * 0.70) / 2, 0, cherryWood, true, fNode);
      box(`pod_under_${podId}_${i}`, 0.44, tableH - 0.04, 0.025, 0.32, (tableH - 0.04) / 2, 0, cherryWood, true, fNode);
    }

    const chairColors = (podId === '1')
      ? [maroonPlastic, maroonPlastic, grayPlastic, grayPlastic]
      : [grayPlastic, maroonPlastic, grayPlastic, maroonPlastic];

    for (let q = 0; q < 4; q++) {
      const qAngle = (q * Math.PI) / 2 + Math.PI / 4;
      const compDist = 0.40;
      const cx = Math.sin(qAngle) * compDist;
      const cz = Math.cos(qAngle) * compDist;
      addComputerSetup(`pod_${podId}_st_${q}`, cx, tableH, cz, qAngle + Math.PI, podNode);

      const chairDist = 0.68;
      const chX = Math.sin(qAngle) * chairDist;
      const chZ = Math.cos(qAngle) * chairDist;
      addMoldedPodChair(`pod_${podId}_ch_${q}`, chX, chZ, qAngle, chairColors[q], podNode);
    }
  };

  // Build Pod 1 and Pod 2 shifted towards North at Z = 8.40
  // Leaves 1.80m+ of wide open floor clearance to the South Wall Carrels!
  buildRoundCarrelPod(-5.80, 8.40, '1');
  buildRoundCarrelPod(-2.20, 8.40, '2');

  // ─── 7. Perimeter Numbered Carrels along South Wall (Photo 1 Right Side) ───
  // Prominently placed right against South Wall at Z = 5.15, fully visible!
  const buildSouthWallCarrelRow = () => {
    const rowNode = new BABYLON.TransformNode('south_carrel_row_node', scene);
    rowNode.parent = root;

    const wallZ   = ROOM_Z_MIN; // Z = 5.15 (authentic South wall face)
    const deskW   = 0.82;
    const deskD   = 0.55;
    const deskH   = 0.74;
    const divH    = 0.50;
    const deskCZ  = wallZ + deskD / 2; // 5.425m

    // Carrels numbered 9 through 16:
    // Spans from X = -8.00 to -1.44 along the South wall
    const carrelNumbers = [9, 10, 11, 12, 13, 14, 15, 16];
    const startX = -8.00;

    carrelNumbers.forEach((num, idx) => {
      const cx = startX + idx * deskW;
      const cNode = new BABYLON.TransformNode(`wall_carrel_${num}`, scene);
      cNode.parent = rowNode;
      cNode.position = new BABYLON.Vector3(cx, 0, deskCZ);

      // Desktop surface
      box(`c_desk_${num}`, deskW - 0.04, 0.03, deskD, 0, deskH - 0.015, 0, darkWood, true, cNode);
      // Back panel against South wall
      box(`c_back_${num}`, deskW - 0.04, deskH, 0.02, 0, deskH / 2, -deskD / 2 + 0.01, darkWood, false, cNode);

      // Left divider partition
      box(`c_div_l_${num}`, 0.025, deskH + divH, deskD + 0.04, -deskW / 2 + 0.012, (deskH + divH) / 2, 0.02, darkWood, true, cNode);
      // Right divider partition on last unit
      if (idx === carrelNumbers.length - 1) {
        box(`c_div_r_${num}`, 0.025, deskH + divH, deskD + 0.04, deskW / 2 - 0.012, (deskH + divH) / 2, 0.02, darkWood, true, cNode);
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
      badgeMat.emissiveColor   = new BABYLON.Color3(0.95, 0.95, 0.95);
      badgeMat.disableLighting = true;

      // Badge faces North-West into the walkway so it is clearly legible
      const badgePlane = BABYLON.MeshBuilder.CreatePlane(`badge_p_${num}`, { width: numBadgeW, height: numBadgeH }, scene);
      badgePlane.parent = cNode;
      badgePlane.position = new BABYLON.Vector3(-deskW / 2 + 0.03, deskH + divH - 0.05, deskD / 2);
      badgePlane.rotation.y = Math.PI - 0.35;
      badgePlane.material = badgeMat;

      // Computer setup on desk (facing South into wall, screen visible from room)
      addComputerSetup(`wc_${num}`, 0, deskH, -0.05, 0, cNode);

      // Authentic solid wood library chair with black padded cushion & vertical slats (Photo 1)
      addWoodStudyChair(`wc_ch_${num}`, cx, deskCZ + deskD / 2 + 0.28, 0, rowNode);
    });
  };
  buildSouthWallCarrelRow();

  // ─── 8. East / Far Wall: 4-Pane Window & Standing AC Tower (Photo 1 Background) ─
  // ─── 8. East / Far Wall: Transparent Window into Book Stacks & Standing AC Tower (Photo 1) ─
  const buildEastWallAndACTower = () => {
    const eastNode = new BABYLON.TransformNode('east_wall_node', scene);
    eastNode.parent = root;

    const wallX      = ROOM_X_MAX; // 0.47m (center of 0.20m wall; inner face = 0.37m, outer = 0.57m)
    const wallLen    = ROOM_DEPTH; // 5.50m (Z: 5.15 to 10.65)
    const midZ       = ROOM_MID_Z; // 7.90m
    const wallThick  = 0.20;
    const innerFaceX = wallX - wallThick / 2; // 0.37m

    // ──────────────────────────────────────────────────────────────────────────
    // A. Wall Cutout Structure (Window opening Z: 6.80 to 9.80, Y: 1.15 to 2.45)
    // ──────────────────────────────────────────────────────────────────────────
    const winZ       = 8.30;
    const winW       = 3.00; // Spans Z from 6.80 to 9.80
    const winBottomY = 1.15;
    const winTopY    = 2.45;
    const winH       = winTopY - winBottomY; // 1.30m
    const winZStart  = winZ - winW / 2; // 6.80m
    const winZEnd    = winZ + winW / 2; // 9.80m

    // 1. Wall segment BELOW window (Y: 0 to 1.15, Z: 6.80 to 9.80)
    box('ir_east_wall_bottom', wallThick, winBottomY, winW, wallX, winBottomY / 2, winZ, wallWhite, true, eastNode);

    // 2. Wall segment ABOVE window (Y: 2.45 to CH=3.20, Z: 6.80 to 9.80)
    const topH = CH - winTopY; // 0.75m
    box('ir_east_wall_top', wallThick, topH, winW, wallX, winTopY + topH / 2, winZ, wallWhite, true, eastNode);

    // 3. Wall segment SOUTH of window (Z: 5.15 to 6.80, full height floor to ceiling)
    const southLen = winZStart - ROOM_Z_MIN; // 6.80 - 5.15 = 1.65m
    const southMidZ = (ROOM_Z_MIN + winZStart) / 2; // 5.975m
    box('ir_east_wall_south', wallThick, CH, southLen, wallX, CH / 2, southMidZ, wallWhite, true, eastNode);

    // 4. Wall segment NORTH of window (Z: 9.80 to 10.65, full height floor to ceiling)
    const northLen = ROOM_Z_MAX - winZEnd; // 10.65 - 9.80 = 0.85m
    const northMidZ = (winZEnd + ROOM_Z_MAX) / 2; // 10.225m
    box('ir_east_wall_north', wallThick, CH, northLen, wallX, CH / 2, northMidZ, wallWhite, true, eastNode);

    // ──────────────────────────────────────────────────────────────────────────
    // B. Architectural Moldings & Perimeter Trims (Photo 1 - Zero Z-Fighting)
    // Inner wall face is at X = 0.37. Trims sit at X < 0.37 protruding into room.
    // ──────────────────────────────────────────────────────────────────────────
    // Crown molding along ceiling (protrudes from X=0.37 to X=0.29, Y: 3.095 to 3.195)
    box('ir_east_molding', 0.08, 0.10, wallLen, innerFaceX - 0.04, CH - 0.055, midZ, woodTrim, false, eastNode);

    // Secondary decorative wood trim band ~35cm below ceiling (protrudes to X=0.33)
    box('ir_east_band', 0.04, 0.04, wallLen, innerFaceX - 0.02, CH - 0.35, midZ, woodTrim, false, eastNode);

    // Dark wood baseboard along bottom (protrudes to X=0.31)
    box('ir_east_baseboard', 0.06, 0.10, wallLen, innerFaceX - 0.03, 0.05, midZ, woodTrim, false, eastNode);

    // ──────────────────────────────────────────────────────────────────────────
    // C. Window Frame & 4-Bay Clear Glass Window (Photo 1 Background)
    // ──────────────────────────────────────────────────────────────────────────
    const frameWood = woodTrim;
    const frameDepth = 0.24; // Spans through wall thickness

    // Top frame header
    box('win_frame_t', frameDepth, 0.06, winW + 0.06, wallX, winTopY - 0.03, winZ, frameWood, false, eastNode);

    // Bottom window sill (authentic deep collegiate sill projecting 6cm into room)
    const sillW = frameDepth + 0.08; // 0.32m
    box('win_sill', sillW, 0.07, winW + 0.14, wallX - 0.04, winBottomY + 0.035, winZ, frameWood, false, eastNode);

    // Left stile (South jamb)
    box('win_frame_l', frameDepth, winH, 0.06, wallX, winBottomY + winH / 2, winZStart + 0.03, frameWood, false, eastNode);

    // Right stile (North jamb)
    box('win_frame_r', frameDepth, winH, 0.06, wallX, winBottomY + winH / 2, winZEnd - 0.03, frameWood, false, eastNode);

    // 3 Vertical mullions dividing the window into 4 equal panoramic bays (Photo 1)
    const bayW = winW / 4; // 0.75m
    for (let m = 1; m <= 3; m++) {
      const mulZ = winZStart + m * bayW;
      box(`win_mullion_${m}`, 0.12, winH - 0.07, 0.04, wallX, winBottomY + winH / 2, mulZ, frameWood, false, eastNode);
    }

    // Horizontal transom divider bar (matching Photo 1 upper line)
    box('win_transom_h', 0.10, 0.035, winW - 0.06, wallX, winTopY - 0.32, winZ, frameWood, false, eastNode);

    // Clear transparent glass panes
    const winGlassMat = mat('ir_window_glass_clear', 0.94, 0.97, 1.0, { alpha: 0.14, spec: 0.95 });
    box('win_glass_pane', 0.015, winH - 0.08, winW - 0.08, wallX, winBottomY + winH / 2, winZ, winGlassMat, false, eastNode);

    // ──────────────────────────────────────────────────────────────────────────
    // D. Library Book Stacks Alcove (Directly Visible Through Window, Photo 1)
    // Beautiful rows of bookshelves packed with colorful books and warm library light
    // ──────────────────────────────────────────────────────────────────────────
    const stacksNode = new BABYLON.TransformNode('stacks_alcove_node', scene);
    stacksNode.parent = eastNode;

    const alcoveBackX  = 2.45;
    const alcoveZMin   = 6.60;
    const alcoveZMax   = 10.00;
    const alcoveDepthZ = alcoveZMax - alcoveZMin; // 3.40m
    const alcoveMidZ   = (alcoveZMin + alcoveZMax) / 2; // 8.30m
    const alcoveW      = alcoveBackX - (wallX + wallThick / 2); // 1.88m
    const alcoveMidX   = (wallX + wallThick / 2 + alcoveBackX) / 2; // 1.51m

    const stacksWallMat = mat('stacks_wall_cream', 0.92, 0.90, 0.86);
    const stacksWoodMat = mat('stacks_wood_mahogany', 0.28, 0.14, 0.08, { spec: 0.20, power: 28 });
    const stacksFloorMat = mat('stacks_floor_tile', 0.88, 0.87, 0.84, { spec: 0.30 });

    // Alcove Enclosure
    box('stacks_floor', alcoveW, 0.02, alcoveDepthZ, alcoveMidX, 0.01, alcoveMidZ, stacksFloorMat, false, stacksNode);
    box('stacks_ceiling', alcoveW, 0.05, alcoveDepthZ, alcoveMidX, CH - 0.025, alcoveMidZ, stacksWallMat, false, stacksNode);
    box('stacks_back_wall', 0.15, CH, alcoveDepthZ + 0.20, alcoveBackX + 0.075, CH / 2, alcoveMidZ, stacksWallMat, true, stacksNode);
    box('stacks_south_wall', alcoveW, CH, 0.15, alcoveMidX, CH / 2, alcoveZMin - 0.075, stacksWallMat, true, stacksNode);
    box('stacks_north_wall', alcoveW, CH, 0.15, alcoveMidX, CH / 2, alcoveZMax + 0.075, stacksWallMat, true, stacksNode);

    // Warm overhead library troffer lights illuminating the book stacks
    box('stacks_light_troffer', 0.50, 0.03, 2.20, alcoveMidX, CH - 0.04, winZ,
      mat('stacks_light_mat', 1.0, 0.96, 0.88, { emi: [1.0, 0.94, 0.84] }), false, stacksNode);

    // Soft warm point light inside the stacks room spilling through the window
    const stacksPoint = new BABYLON.PointLight('stacks_point_light', new BABYLON.Vector3(alcoveMidX, 2.30, winZ), scene);
    stacksPoint.diffuse  = new BABYLON.Color3(1.0, 0.92, 0.80);
    stacksPoint.specular = new BABYLON.Color3(0.3, 0.25, 0.20);
    stacksPoint.range    = 6.5;
    stacksPoint.intensity = 0.85;
    stacksPoint.parent   = stacksNode;

    // 1. Primary Tall Bookcase against the back wall (facing window)
    const shelfX = alcoveBackX - 0.22; // 2.23m
    const shelfW = 0.32; // depth of bookcase along X
    const shelfL = 2.90; // length along Z (from 6.85 to 9.75)
    const shelfH = 2.45; // height of tall bookcase

    // Bookcase uprights & back
    box('bs_back', 0.02, shelfH, shelfL, shelfX + shelfW / 2 - 0.01, shelfH / 2, winZ, stacksWoodMat, false, stacksNode);
    box('bs_side_s', shelfW, shelfH, 0.03, shelfX, shelfH / 2, winZ - shelfL / 2 + 0.015, stacksWoodMat, false, stacksNode);
    box('bs_side_n', shelfW, shelfH, 0.03, shelfX, shelfH / 2, winZ + shelfL / 2 - 0.015, stacksWoodMat, false, stacksNode);
    box('bs_top', shelfW, 0.03, shelfL, shelfX, shelfH - 0.015, winZ, stacksWoodMat, false, stacksNode);

    // Vertical dividers dividing into 3 bays
    const baySpan = shelfL / 3; // 0.966m
    for (let d = 1; d <= 2; d++) {
      const divZ = winZ - shelfL / 2 + d * baySpan;
      box(`bs_div_${d}`, shelfW, shelfH, 0.025, shelfX, shelfH / 2, divZ, stacksWoodMat, false, stacksNode);
    }

    // 5 Horizontal shelf tiers
    const shelfYLevels = [0.25, 0.70, 1.15, 1.60, 2.05];
    shelfYLevels.forEach((sy, sIdx) => {
      box(`bs_shelf_${sIdx}`, shelfW, 0.025, shelfL, shelfX, sy, winZ, stacksWoodMat, false, stacksNode);
    });

    // Rich colorful book collections on eye-level and mid-level shelves (Photo 1)
    const bookColors = [
      mat('bk_maroon', 0.52, 0.09, 0.12, { spec: 0.25 }), // UB Crimson
      mat('bk_navy',   0.10, 0.18, 0.42, { spec: 0.25 }), // Academic Navy
      mat('bk_gold',   0.72, 0.50, 0.16, { spec: 0.30 }), // Tan / Leather
      mat('bk_green',  0.11, 0.32, 0.16, { spec: 0.25 }), // Forest Green
      mat('bk_rblue',  0.16, 0.30, 0.60, { spec: 0.25 }), // Royal Blue
      mat('bk_cream',  0.86, 0.83, 0.76, { spec: 0.15 }), // Off-white journals
      mat('bk_black',  0.12, 0.12, 0.14, { spec: 0.25 }), // Charcoal Black
      mat('bk_brown',  0.36, 0.18, 0.09, { spec: 0.20 }), // Classic Brown
    ];
    const foilMat = mat('bk_foil', 0.92, 0.80, 0.32, { spec: 0.85, emi: [0.15, 0.12, 0.05] });

    // Populate shelves at Y = 0.70, 1.15, 1.60, 2.05 with dense book rows
    [0.70, 1.15, 1.60, 2.05].forEach((baseY, rowIdx) => {
      const bY = baseY + 0.0125;
      let currZ = winZ - shelfL / 2 + 0.04;
      const endZ = winZ + shelfL / 2 - 0.04;
      let bIdx = 0;

      while (currZ < endZ) {
        // Skip over dividers
        const relZ = currZ - (winZ - shelfL / 2);
        if (Math.abs(relZ - baySpan) < 0.03 || Math.abs(relZ - baySpan * 2) < 0.03) {
          currZ += 0.04;
          continue;
        }

        const bThick = 0.035 + ((bIdx * 7) % 5) * 0.008; // 0.035 to 0.067m
        const bH = 0.26 + ((bIdx * 11) % 7) * 0.015; // 0.26 to 0.35m
        const bD = 0.22 + ((bIdx * 3) % 4) * 0.01;
        const colorMat = bookColors[(bIdx + rowIdx * 3) % bookColors.length];

        box(`bk_r${rowIdx}_${bIdx}`, bD, bH, bThick, shelfX - 0.02, bY + bH / 2, currZ + bThick / 2, colorMat, false, stacksNode);

        // Gold title foil band on book spine (faces West towards window)
        box(`bkf_r${rowIdx}_${bIdx}`, 0.004, 0.025, bThick * 0.75, shelfX - 0.02 - bD / 2 - 0.002, bY + bH * 0.70, currZ + bThick / 2, foilMat, false, stacksNode);

        currZ += bThick + 0.004;
        bIdx++;
      }
    });

    // 2. Secondary Bookcase along North Alcove Wall (perpendicular aisle view)
    const sideShelfZ = alcoveZMax - 0.20;
    const sideShelfX = 1.35;
    box('bs_side_panel', 0.75, 2.45, 0.03, sideShelfX, 1.225, sideShelfZ, stacksWoodMat, false, stacksNode);
    box('bs_side_panel_inner', 0.75, 2.45, 0.03, sideShelfX, 1.225, sideShelfZ - 0.30, stacksWoodMat, false, stacksNode);
    [0.70, 1.15, 1.60].forEach((sy, i) => {
      box(`bs_side_shelf_${i}`, 0.72, 0.025, 0.30, sideShelfX, sy, sideShelfZ - 0.15, stacksWoodMat, false, stacksNode);
      box(`bs_side_books_${i}`, 0.65, 0.28, 0.22, sideShelfX, sy + 0.15, sideShelfZ - 0.15, bookColors[(i * 2 + 1) % bookColors.length], false, stacksNode);
    });

    // ──────────────────────────────────────────────────────────────────────────
    // E. Standing Floor Air Conditioner Tower (Photo 1 Right Side of Window)
    // Sits against East wall (X=0.37) at Z=6.05, facing WEST directly into room!
    // ──────────────────────────────────────────────────────────────────────────
    const acNode = new BABYLON.TransformNode('ac_tower_node', scene);
    acNode.parent = eastNode;

    const acW_Z = 0.58; // Width along Z
    const acD_X = 0.42; // Depth along X
    const acH   = 1.95; // Height
    const acZ   = 6.05; // Positioned right of window (6.80)
    const acX   = innerFaceX - acD_X / 2; // 0.37 - 0.21 = 0.16m
    const acFrontX = acX - acD_X / 2; // -0.05m (faces West into room)

    const acWhiteMat = mat('ac_white_enamel', 0.95, 0.95, 0.96, { spec: 0.45, power: 42 });
    const acCharcoalMat = mat('ac_charcoal_housing', 0.14, 0.14, 0.16, { spec: 0.30, power: 30 });

    // 1. Sturdy molded base plinth
    box('ac_base_plinth', acD_X + 0.03, 0.06, acW_Z + 0.03, acX, 0.03, acZ, acWhiteMat, true, acNode);

    // 2. Main tower cabinet body
    box('ac_body_cabinet', acD_X, acH - 0.06, acW_Z, acX, 0.06 + (acH - 0.06) / 2, acZ, acWhiteMat, true, acNode);

    // 3. Lower Return Air Intake Grille (Y: 0.10 to 0.88)
    const grilleH = 0.78;
    const grilleW = acW_Z - 0.08;
    const grilleY = 0.10 + grilleH / 2;
    box('ac_grille_recess', 0.015, grilleH, grilleW, acFrontX + 0.008, grilleY, acZ, acCharcoalMat, false, acNode);

    // 12 Fine horizontal white intake louvers (slats)
    const slatCount = 12;
    for (let s = 0; s < slatCount; s++) {
      const slatY = 0.12 + s * (grilleH / slatCount);
      box(`ac_slat_${s}`, 0.012, 0.018, grilleW, acFrontX - 0.005, slatY, acZ, acWhiteMat, false, acNode);
    }

    // 4. Middle Panel (Y: 0.90 to 1.45) with Digital Control & Status Display
    // Smooth white front panel
    box('ac_mid_panel', 0.01, 0.55, acW_Z - 0.04, acFrontX - 0.003, 1.175, acZ, acWhiteMat, false, acNode);

    // Dark glossy acrylic display window
    box('ac_display_lens', 0.008, 0.09, 0.22, acFrontX - 0.007, 1.28, acZ, acCharcoalMat, false, acNode);

    // Glowing green LED readout "22°C" + status symbols
    const dtAC = new BABYLON.DynamicTexture('dt_ac_display', { width: 256, height: 128 }, scene, false);
    const acCtx = dtAC.getContext();
    acCtx.fillStyle = '#0f1412';
    acCtx.fillRect(0, 0, 256, 128);
    acCtx.fillStyle = '#10e87a';
    acCtx.font = 'bold 54px monospace';
    acCtx.textAlign = 'center';
    acCtx.textBaseline = 'middle';
    acCtx.fillText('22°C', 128, 54);
    acCtx.font = 'bold 24px sans-serif';
    acCtx.fillText('❄ COOL  AUTO', 128, 102);
    dtAC.update();

    const acDispMat = new BABYLON.StandardMaterial('mat_ac_live_display', scene);
    acDispMat.diffuseTexture  = dtAC;
    acDispMat.emissiveColor   = new BABYLON.Color3(0.12, 0.88, 0.48);
    acDispMat.disableLighting = true;

    const dispPlane = BABYLON.MeshBuilder.CreatePlane('ac_display_plane', { width: 0.20, height: 0.075 }, scene);
    dispPlane.parent = acNode;
    dispPlane.position = new BABYLON.Vector3(acFrontX - 0.012, 1.28, acZ);
    dispPlane.rotation.y = -Math.PI / 2; // Faces West into room
    dispPlane.material = acDispMat;

    // Metallic brand emblem badge ("Midea" / "Carrier" style)
    box('ac_brand_badge', 0.006, 0.02, 0.12, acFrontX - 0.007, 1.40, acZ, silverMetal, false, acNode);

    // 5. Upper Air Discharge Chamber (Y: 1.48 to 1.86)
    const ventH = 0.38;
    const ventW = acW_Z - 0.08;
    const ventY = 1.48 + ventH / 2;
    box('ac_vent_cavity', 0.035, ventH, ventW, acFrontX + 0.018, ventY, acZ, acCharcoalMat, false, acNode);

    // 5 Motorized horizontal deflection louvers (angled slightly downward)
    for (let l = 0; l < 5; l++) {
      const lY = 1.51 + l * 0.075;
      const louver = box(`ac_louver_bar_${l}`, 0.025, 0.012, ventW, acFrontX - 0.002, lY, acZ, acWhiteMat, false, acNode);
      louver.rotation.z = 0.22; // Angled downward directing cool airflow into room
    }

    // 6. Top Beveled Cap (Y: 1.86 to 1.95)
    box('ac_top_cap', acD_X + 0.02, 0.09, acW_Z + 0.02, acX, 1.905, acZ, acWhiteMat, false, acNode);

    // ──────────────────────────────────────────────────────────────────────────
    // F. Electrical Breaker Sub-Panel, Conduit & Security Camera (Photo 1)
    // Sits on East wall beside AC tower at Z = 5.40
    // ──────────────────────────────────────────────────────────────────────────
    const elecNode = new BABYLON.TransformNode('elec_panel_node', scene);
    elecNode.parent = eastNode;

    const elecZ = 5.40;
    const elecX = innerFaceX - 0.025; // 0.345m (mounted on wall)
    const elecMat = mat('elec_gray_enamel', 0.68, 0.70, 0.72, { spec: 0.35, power: 36 });

    // Main breaker distribution box
    box('elec_main_box', 0.05, 0.34, 0.26, elecX, 1.82, elecZ, elecMat, false, elecNode);
    box('elec_main_door', 0.01, 0.30, 0.22, elecX - 0.028, 1.82, elecZ, mat('elec_door', 0.62, 0.64, 0.66), false, elecNode);
    box('elec_main_latch', 0.015, 0.04, 0.02, elecX - 0.032, 1.82, elecZ + 0.09, silverMetal, false, elecNode);

    // Secondary junction / control switch box
    box('elec_sub_box', 0.045, 0.22, 0.18, elecX, 1.44, elecZ, elecMat, false, elecNode);
    box('elec_inter_conduit', 0.025, 0.08, 0.025, elecX, 1.61, elecZ, silverMetal, false, elecNode);

    // Vertical metal conduit running straight up from main box (Y=1.99) to ceiling molding (Y=3.15)
    const conduitH = (CH - 0.05) - 1.99; // 1.16m
    cyl('elec_vertical_conduit', 0.025, 0.025, conduitH, elecX, 1.99 + conduitH / 2, elecZ, silverMetal, false, elecNode);

    // High-angle white CCTV dome camera pointing into Internet Room
    cyl('ir_cctv_base', 0.10, 0.10, 0.03, innerFaceX - 0.06, CH - 0.12, ROOM_Z_MAX - 0.15, whiteEnamel, false, eastNode);
    const cctvBody = box('ir_cctv_body', 0.08, 0.08, 0.14, innerFaceX - 0.10, CH - 0.16, ROOM_Z_MAX - 0.15, whiteEnamel, false, eastNode);
    cctvBody.rotation.y = -0.45;
    cctvBody.rotation.z = 0.25;
    cyl('ir_cctv_lens', 0.035, 0.035, 0.02, innerFaceX - 0.14, CH - 0.18, ROOM_Z_MAX - 0.15, blackPlastic, false, eastNode);
  };
  buildEastWallAndACTower();

  // ─── 9. Ceiling Fans & Lighting Fixtures (Photo 1 & Photo 2) ────────────────
  const buildCeilingAndFans = () => {
    const addCeilingFan = (name, fX, fZ) => {
      const fanNode = new BABYLON.TransformNode('fan_' + name, scene);
      fanNode.parent = root;
      const fY = 2.70;

      cyl(name + '_rod',   0.03, 0.03, 0.35, fX, CH - 0.175, fZ, whiteEnamel, false, fanNode);
      cyl(name + '_motor', 0.18, 0.18, 0.12, fX, fY,          fZ, whiteEnamel, false, fanNode);
      const cage = cyl(name + '_cage',  0.55, 0.55, 0.08, fX, fY - 0.06, fZ, mat('fcage_' + name, 0.88, 0.88, 0.90, { spec: 0.5 }), false, fanNode, 24);
      cage.rotation.z = -0.15;
      cyl(name + '_hub',   0.08, 0.08, 0.04, fX, fY - 0.06,   fZ, mat('fhub_' + name, 0.35, 0.35, 0.40), false, fanNode);
      for (let b = 0; b < 3; b++) {
        const bl = box(`${name}_bl_${b}`, 0.22, 0.01, 0.06, fX, fY - 0.06, fZ, mat('fbl_' + name, 0.85, 0.88, 0.90), false, fanNode);
        bl.rotation.y = (b * Math.PI * 2) / 3;
      }
    };

    addCeilingFan('fan_pod_1', -5.80, 8.40);
    addCeilingFan('fan_pod_2', -2.20, 8.40);

    // Recessed Fluorescent Troffers in Ceiling (Photo 1 & Photo 2)
    const troffers = [
      { x: -4.00, z: 8.40 }, // Centered between ceiling fans
      { x: -6.80, z: 6.40 },
      { x: -3.40, z: 6.40 },
      { x: -6.80, z: 9.60 },
      { x: -3.40, z: 9.60 },
    ];
    troffers.forEach((tc, tIdx) => {
      box(`ir_troffer_bz_${tIdx}`, 1.24, 0.02, 0.64, tc.x, CH - 0.01, tc.z, silverMetal);
      box(`ir_troffer_df_${tIdx}`, 1.16, 0.01, 0.56, tc.x, CH - 0.02, tc.z, trofferLight);
    });
  };
  buildCeilingAndFans();

  console.log('[CyberStation] Successfully initialized authentic UB Internet Room with prominent South Carrel row.');
  return root;
}
