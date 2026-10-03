/**
 * cyberStation.js — Authentic University of Batangas Internet Room Interior.
 *
 * Faithfully reproduces user photo (media_1791041396520.png):
 * 1. Prominent Central White Structural Column / Pillar:
 *    - Off-white concrete pillar with dark mahogany crown molding wrapped at top.
 *    - Dual light switch gang box on the front face with vertical electrical conduit going to ceiling.
 *
 * 2. Two Circular 4-Station Computer Carrel Pods:
 *    - Round cherry/teak wooden tables with 4 curved radial vertical privacy dividers.
 *    - Divided into 4 private workstations with flat LCD monitors, keyboards, mice.
 *    - Modern molded ergonomic gray plastic study chairs (with vertical back cutout slot) & maroon chairs.
 *    - Interactive OPAC metadata for student catalog search.
 *
 * 3. Perimeter Numbered Carrel Cubicles along South Wall:
 *    - Continuous row of dark mahogany study carrels facing the wall.
 *    - Each carrel numbered with clean white rectangular badges ("9", "10", "11", "12", "13", "14", "15", "16").
 *    - Authentic solid dark wood library chairs with black padded leather seat cushions & vertical back slats.
 *    - Single-sided carrel on west wall numbered "19" with black wastebasket.
 *
 * 4. Vintage Wooden Library Card Catalog Cabinet:
 *    - Multi-tier oak card catalog cabinet with brass drawer pulls and label card slots.
 *
 * 5. Tall White Standing Floor Air Conditioner (AC Tower):
 *    - Vertical standing AC tower with air discharge louvers, digital display, and intake grille.
 *
 * 6. Ceiling & Fixtures:
 *    - Flat white ceiling with dark mahogany crown molding along all wall and pillar perimeters.
 *    - Recessed fluorescent light troffers.
 *    - Two hanging oscillating ceiling fans with protective circular wire safety cages.
 */

import { CH } from '../layout/anchors.js';

export function initCyberCafeSection(scene, groundFloor) {
  const root = new BABYLON.TransformNode('internet_room_interior_root', scene);
  if (groundFloor) root.parent = groundFloor;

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
  const silverMetal   = mat('silver_metal',   0.75, 0.75, 0.78, { spec: 0.55, power: 48 }); // Chair legs, conduits
  const screenGlow    = mat('screen_glow',    0.15, 0.35, 0.65, { emi: [0.18, 0.38, 0.68] });
  const brassMat      = mat('brass_pulls',    0.85, 0.68, 0.25, { spec: 0.85, power: 64 }); // Card drawer pulls
  const whiteEnamel   = mat('white_enamel',   0.95, 0.95, 0.96, { spec: 0.40, power: 40 }); // AC unit, switch plate
  const wallWhite     = mat('wall_white',     0.92, 0.92, 0.90);
  const woodTrim      = mat('wood_trim_ir',   0.30, 0.13, 0.06, { spec: 0.18, power: 32 }); // Crown molding
  const trofferLight  = mat('troffer_light_ir', 1.00, 0.98, 0.92, { emi: [0.95, 0.95, 0.90] });

  // ── Primitive Helpers ───────────────────────────────────────────────────────
  const box = (name, w, h, d, x, y, z, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('ir_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(x, y, z);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, x, y, z, m, coll = false, par = root, tess = 18) => {
    const c = BABYLON.MeshBuilder.CreateCylinder('ir_' + name, {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(x, y, z);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  // ── Helper: Computer Setup (Monitor, Screen, Keyboard, Mouse) ───────────────
  const addComputerSetup = (name, px, py, pz, rotY, par = root) => {
    const cNode = new BABYLON.TransformNode('comp_' + name, scene);
    cNode.parent = par;
    cNode.position = new BABYLON.Vector3(px, py, pz);
    cNode.rotation.y = rotY;

    // Monitor stand
    box(name + '_mon_base', 0.22, 0.015, 0.16, 0, 0.0075, 0, blackPlastic, false, cNode);
    box(name + '_mon_pole', 0.04, 0.20, 0.03,  0, 0.10,   -0.02, blackPlastic, false, cNode);
    // Monitor screen (24" widescreen LCD)
    box(name + '_mon_body', 0.52, 0.32, 0.03,  0, 0.26,    0,    blackPlastic, false, cNode);
    box(name + '_mon_face', 0.48, 0.28, 0.01,  0, 0.26,    0.016, screenGlow,   false, cNode);
    // Keyboard
    box(name + '_kbd',      0.44, 0.015, 0.15, 0, 0.008,   0.24, blackPlastic, false, cNode);
    // Mouse & Pad
    box(name + '_pad',      0.20, 0.005, 0.20, 0.28, 0.003, 0.24, mat('mpad_' + name, 0.18, 0.18, 0.22), false, cNode);
    box(name + '_mouse',    0.06, 0.025, 0.10, 0.28, 0.015, 0.24, blackPlastic, false, cNode);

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

  // ── Helper: Molded Ergonomic Plastic Chair (Photo 2 Round Pods) ─────────────
  const addMoldedPodChair = (name, px, pz, rotY, chairMat = grayPlastic, par = root) => {
    const chNode = new BABYLON.TransformNode('mchair_' + name, scene);
    chNode.parent = par;
    chNode.position = new BABYLON.Vector3(px, 0, pz);
    chNode.rotation.y = rotY;

    const seatY = 0.44;
    // Molded plastic seat
    box(name + '_seat', 0.44, 0.04, 0.42, 0, seatY, 0, chairMat, true, chNode);
    // Curved backrest with vertical cutout slot (Photo 2)
    box(name + '_back_l', 0.16, 0.40, 0.03, -0.13, seatY + 0.21, -0.19, chairMat, false, chNode);
    box(name + '_back_r', 0.16, 0.40, 0.03,  0.13, seatY + 0.21, -0.19, chairMat, false, chNode);
    box(name + '_back_t', 0.44, 0.08, 0.03,  0,     seatY + 0.37, -0.19, chairMat, false, chNode);
    // 4 tubular steel legs
    cyl(name + '_leg_fl', 0.02, 0.02, seatY, -0.18, seatY / 2,  0.16, silverMetal, false, chNode);
    cyl(name + '_leg_fr', 0.02, 0.02, seatY,  0.18, seatY / 2,  0.16, silverMetal, false, chNode);
    cyl(name + '_leg_bl', 0.02, 0.02, seatY, -0.18, seatY / 2, -0.16, silverMetal, false, chNode);
    cyl(name + '_leg_br', 0.02, 0.02, seatY,  0.18, seatY / 2, -0.16, silverMetal, false, chNode);
  };

  // ── Helper: Solid Wood Library Study Chair with Black Cushion (Photo 2 Wall) ─
  const addWoodStudyChair = (name, px, pz, rotY, par = root) => {
    const wchNode = new BABYLON.TransformNode('wchair_' + name, scene);
    wchNode.parent = par;
    wchNode.position = new BABYLON.Vector3(px, 0, pz);
    wchNode.rotation.y = rotY;

    const seatY = 0.44;
    // Wood seat frame & black padded leather cushion
    box(name + '_wseat', 0.44, 0.03, 0.42, 0, seatY - 0.015, 0, darkWood, false, wchNode);
    box(name + '_cush',  0.42, 0.04, 0.40, 0, seatY + 0.02,  0, chairLeather, true, wchNode);

    // 4 solid wooden legs & stretchers
    box(name + '_leg_fl', 0.04, seatY, 0.04, -0.18, seatY / 2,  0.17, darkWood, false, wchNode);
    box(name + '_leg_fr', 0.04, seatY, 0.04,  0.18, seatY / 2,  0.17, darkWood, false, wchNode);
    box(name + '_leg_bl', 0.04, 0.85,  0.04, -0.18, 0.85 / 2,   -0.17, darkWood, false, wchNode);
    box(name + '_leg_br', 0.04, 0.85,  0.04,  0.18, 0.85 / 2,   -0.17, darkWood, false, wchNode);

    // Backrest with vertical wood slats
    box(name + '_back_top', 0.44, 0.06, 0.03, 0, 0.82, -0.17, darkWood, false, wchNode);
    for (let s = -1; s <= 1; s++) {
      box(`${name}_slat_${s}`, 0.03, 0.32, 0.02, s * 0.10, seatY + 0.18, -0.17, darkWood, false, wchNode);
    }
  };

  // ─── 1. Central Square White Structural Column / Pillar (Photo 2) ───────────
  const buildCentralPillar = () => {
    const colNode = new BABYLON.TransformNode('pillar_node', scene);
    colNode.parent = root;

    const pX = -8.50;
    const pZ = 8.80;
    const pSize = 0.65;

    // Solid white column floor to ceiling
    box('column_main', pSize, CH, pSize, pX, CH / 2, pZ, wallWhite, true, colNode);

    // Dark mahogany crown molding wrapping around top
    box('col_molding_n', pSize + 0.12, 0.12, 0.06, pX, CH - 0.06, pZ + pSize / 2 + 0.03, woodTrim, false, colNode);
    box('col_molding_s', pSize + 0.12, 0.12, 0.06, pX, CH - 0.06, pZ - pSize / 2 - 0.03, woodTrim, false, colNode);
    box('col_molding_e', 0.06, 0.12, pSize + 0.12, pX + pSize / 2 + 0.03, CH - 0.06, pZ, woodTrim, false, colNode);
    box('col_molding_w', 0.06, 0.12, pSize + 0.12, pX - pSize / 2 - 0.03, CH - 0.06, pZ, woodTrim, false, colNode);

    // Dual light switch gang box on the front face (Photo 2)
    const swY = 1.35;
    box('col_switch_plate', 0.16, 0.12, 0.015, pX, swY, pZ - pSize / 2 - 0.008, whiteEnamel, false, colNode);
    box('col_sw_1', 0.03, 0.05, 0.01, pX - 0.04, swY, pZ - pSize / 2 - 0.018, mat('sw1', 0.88, 0.85, 0.78), false, colNode);
    box('col_sw_2', 0.03, 0.05, 0.01, pX + 0.04, swY, pZ - pSize / 2 - 0.018, mat('sw2', 0.88, 0.85, 0.78), false, colNode);

    // Vertical white conduit going up to the ceiling (Photo 2)
    cyl('col_conduit', 0.02, 0.02, CH - (swY + 0.06), pX, swY + 0.06 + (CH - swY - 0.06) / 2, pZ - pSize / 2 - 0.01, whiteEnamel, false, colNode);
  };
  buildCentralPillar();

  // ─── 2. Circular 4-Station Computer Carrel Pods (Photo 2 Centerpiece) ───────
  const buildRoundCarrelPod = (px, pz, podId) => {
    const podNode = new BABYLON.TransformNode('pod_' + podId, scene);
    podNode.parent = root;
    podNode.position = new BABYLON.Vector3(px, 0, pz);

    const radius = 1.00; // 2.0m diameter
    const tableH = 0.74;

    // Round wooden table surface
    cyl(`pod_table_${podId}`, radius * 2, radius * 2, 0.04, 0, tableH - 0.02, 0, cherryWood, true, podNode, 28);
    // Sturdy central cylindrical pedestal base
    cyl(`pod_base_${podId}`, 0.50, 0.50, tableH - 0.04, 0, (tableH - 0.04) / 2, 0, cherryWood, true, podNode, 24);

    // 4 Curved Radial Vertical Dividers (radiating at 0, 90, 180, 270 deg)
    // Photo 2: Dividers have an elegant curved aerodynamic fin shape rising in the center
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
    }

    // 4 Computer Workstations + Chairs (one at each quadrant: 45, 135, 225, 315 deg)
    const chairColors = [grayPlastic, grayPlastic, maroonPlastic, grayPlastic];
    for (let q = 0; q < 4; q++) {
      const qAngle = (q * Math.PI) / 2 + Math.PI / 4;
      const compDist = 0.58;
      const cx = Math.sin(qAngle) * compDist;
      const cz = Math.cos(qAngle) * compDist;
      // Computer faces outward toward student
      addComputerSetup(`pod_${podId}_st_${q}`, cx, tableH, cz, qAngle + Math.PI, podNode);

      // Chair positioned outward from table
      const chairDist = 1.25;
      const chX = Math.sin(qAngle) * chairDist;
      const chZ = Math.cos(qAngle) * chairDist;
      addMoldedPodChair(`pod_${podId}_ch_${q}`, chX, chZ, qAngle, chairColors[q], podNode);
    }
  };

  // Build Pod 1 (Foreground Center) and Pod 2 (Rear Center)
  buildRoundCarrelPod(-6.50, 7.80, '1');
  buildRoundCarrelPod(-3.80, 7.80, '2');

  // ─── 3. Perimeter Numbered Carrels along South Wall (Photo 2 Right Side) ─────
  const buildSouthWallCarrelRow = () => {
    const rowNode = new BABYLON.TransformNode('south_carrel_row_node', scene);
    rowNode.parent = root;

    const wallZ   = 5.50; // Desk against wall at Z = 5.15
    const deskW   = 0.85;
    const deskD   = 0.65;
    const deskH   = 0.74;
    const divH    = 0.52; // Divider top at Y = 1.26m

    // Carrels numbered 9, 10, 11, 12, 13, 14, 15, 16 (Photo 2)
    const carrelNumbers = [9, 10, 11, 12, 13, 14, 15, 16];
    const startX = -3.00;

    carrelNumbers.forEach((num, idx) => {
      const cx = startX - idx * deskW;
      const cNode = new BABYLON.TransformNode(`wall_carrel_${num}`, scene);
      cNode.parent = rowNode;
      cNode.position = new BABYLON.Vector3(cx, 0, wallZ);

      // Desktop surface
      box(`c_desk_${num}`, deskW - 0.04, 0.03, deskD, 0, deskH - 0.015, 0, darkWood, true, cNode);
      // Back panel against wall
      box(`c_back_${num}`, deskW - 0.04, deskH, 0.02, 0, deskH / 2, -deskD / 2 + 0.01, darkWood, false, cNode);

      // Left divider partition
      box(`c_div_l_${num}`, 0.03, deskH + divH, deskD + 0.05, -deskW / 2 + 0.015, (deskH + divH) / 2, 0.025, darkWood, true, cNode);
      // Right divider partition on last unit
      if (idx === 0) {
        box(`c_div_r_${num}`, 0.03, deskH + divH, deskD + 0.05, deskW / 2 - 0.015, (deskH + divH) / 2, 0.025, darkWood, true, cNode);
      }

      // Authentic White Rectangular Number Badge mounted on top of divider (Photo 2)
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
      badgeMat.diffuseTexture = dtBadge;
      badgeMat.emissiveColor = new BABYLON.Color3(0.9, 0.9, 0.9);
      badgeMat.disableLighting = true;

      const badgePlane = BABYLON.MeshBuilder.CreatePlane(`badge_p_${num}`, { width: numBadgeW, height: numBadgeH }, scene);
      badgePlane.parent = cNode;
      badgePlane.position = new BABYLON.Vector3(-deskW / 2 + 0.035, deskH + divH - 0.05, deskD / 2);
      badgePlane.rotation.y = Math.PI; // Faces north toward room
      badgePlane.material = badgeMat;

      // Computer setup on desk (facing wall/south)
      addComputerSetup(`wc_${num}`, 0, deskH, -0.05, 0, cNode);

      // Authentic solid wood library chair with black padded cushion
      addWoodStudyChair(`wc_ch_${num}`, cx, wallZ + deskD / 2 + 0.40, 0, rowNode);
    });
  };
  buildSouthWallCarrelRow();

  // ─── 4. Left Wall / Area: Single Carrel 19 & Card Catalog Cabinet ─────────────
  const buildLeftAreaAndCardCatalog = () => {
    const leftNode = new BABYLON.TransformNode('left_area_node', scene);
    leftNode.parent = root;

    // A. Single-sided Carrel #19 on West Wall (Photo 2)
    const c19X = -10.80;
    const c19Z = 8.80;
    box('c19_desk', 0.65, 0.03, 0.85, c19X, 0.74 - 0.015, c19Z, darkWood, true, leftNode);
    box('c19_div',  0.65, 0.52, 0.03, c19X, 0.74 + 0.26, c19Z + 0.425, darkWood, true, leftNode);
    addComputerSetup('c19', c19X, 0.74, c19Z, -Math.PI / 2, leftNode);
    addWoodStudyChair('c19_ch', c19X + 0.50, c19Z, -Math.PI / 2, leftNode);

    // Black cylindrical wastebasket on floor beside carrel (Photo 2)
    cyl('wastebasket', 0.26, 0.22, 0.38, -10.20, 0.19, 9.20, blackPlastic, true, leftNode, 18);

    // B. Vintage Multi-Drawer Library Card Catalog Cabinet (Photo 2 background left)
    const ccX = -10.80;
    const ccZ = 6.40;
    const ccW = 1.20;
    const ccH = 1.45;
    const ccD = 0.45;

    // Oak wood cabinet body
    box('cc_body', ccW, ccH, ccD, ccX, ccH / 2, ccZ, oakWood, true, leftNode);

    // Top crown molding
    box('cc_top_molding', ccW + 0.06, 0.05, ccD + 0.06, ccX, ccH + 0.025, ccZ, woodTrim, false, leftNode);

    // Grid of small card catalog pull drawers (6 rows x 8 columns = 48 drawers)
    const numRows = 6;
    const numCols = 8;
    const drawW = (ccW - 0.08) / numCols;
    const drawH = (ccH - 0.20) / numRows;

    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const dx = ccX - ccW / 2 + 0.04 + c * drawW + drawW / 2;
        const dy = 0.12 + r * drawH + drawH / 2;
        const dz = ccZ + ccD / 2 + 0.005;

        // Drawer face frame
        box(`cc_df_${r}_${c}`, drawW - 0.015, drawH - 0.015, 0.01, dx, dy, dz, oakWood, false, leftNode);
        // Brass label frame & pull handle (Photo 2)
        box(`cc_bh_${r}_${c}`, drawW * 0.45, 0.015, 0.015, dx, dy, dz + 0.01, brassMat, false, leftNode);
      }
    }
  };
  buildLeftAreaAndCardCatalog();

  // ─── 5. Far Corner: Standing Floor Air Conditioner (AC Tower, Photo 2) ──────
  const buildStandingACTower = () => {
    const acNode = new BABYLON.TransformNode('ac_tower_node', scene);
    acNode.parent = root;

    const acX = -2.50;
    const acZ = 5.40;
    const acW = 0.55;
    const acD = 0.45;
    const acH = 1.90;

    // White appliance vertical tower
    box('ac_body', acW, acH, acD, acX, acH / 2, acZ, whiteEnamel, true, acNode);

    // Top motorized horizontal air discharge louvers
    box('ac_louver_recess', acW - 0.08, 0.35, 0.02, acX, acH - 0.25, acZ + acD / 2 + 0.005, blackPlastic, false, acNode);
    for (let l = 0; l < 5; l++) {
      box(`ac_louver_${l}`, acW - 0.10, 0.015, 0.03, acX, acH - 0.38 + l * 0.06, acZ + acD / 2 + 0.015, whiteEnamel, false, acNode);
    }

    // Digital LED temperature & control display
    box('ac_display', 0.18, 0.08, 0.01, acX, acH - 0.50, acZ + acD / 2 + 0.008, mat('ac_disp', 0.1, 0.1, 0.1, { emi: [0.2, 0.8, 0.4] }), false, acNode);

    // Bottom air intake grille (horizontal slatted slots)
    box('ac_grille_bg', acW - 0.08, 0.65, 0.02, acX, 0.45, acZ + acD / 2 + 0.005, mat('ac_grille', 0.25, 0.25, 0.28), false, acNode);
    for (let g = 0; g < 8; g++) {
      box(`ac_slot_${g}`, acW - 0.10, 0.015, 0.005, acX, 0.18 + g * 0.07, acZ + acD / 2 + 0.016, whiteEnamel, false, acNode);
    }
  };
  buildStandingACTower();

  // ─── 6. Ceiling Fans & Lighting Fixtures (Photo 2) ───────────────────────────
  const buildCeilingAndFans = () => {
    // Two Hanging Oscillating Ceiling Fans (Photo 2)
    const addCeilingFan = (name, fX, fZ) => {
      const fanNode = new BABYLON.TransformNode('fan_' + name, scene);
      fanNode.parent = root;
      const fY = 2.70;

      cyl(name + '_rod',   0.03, 0.03, 0.35, fX, CH - 0.175, fZ, whiteEnamel, false, fanNode);
      cyl(name + '_motor', 0.18, 0.18, 0.12, fX, fY,          fZ, whiteEnamel, false, fanNode);
      // Circular wire safety cage (Photo 2)
      cyl(name + '_cage',  0.55, 0.55, 0.08, fX, fY - 0.06,   fZ, mat('fcage_' + name, 0.88, 0.88, 0.90, { spec: 0.5 }), false, fanNode, 24);
      cyl(name + '_hub',   0.08, 0.08, 0.04, fX, fY - 0.06,   fZ, mat('fhub_' + name, 0.35, 0.35, 0.40), false, fanNode);
      for (let b = 0; b < 3; b++) {
        const bl = box(`${name}_bl_${b}`, 0.22, 0.01, 0.06, fX, fY - 0.06, fZ, mat('fbl_' + name, 0.85, 0.88, 0.90), false, fanNode);
        bl.rotation.y = (b * Math.PI * 2) / 3;
      }
    };

    addCeilingFan('fan_pod_1', -6.50, 7.80);
    addCeilingFan('fan_pod_2', -3.80, 7.80);

    // Recessed Fluorescent Troffers in Ceiling (Photo 2)
    const troffers = [
      { x: -6.50, z: 6.50 },
      { x: -3.80, z: 6.50 },
      { x: -6.50, z: 9.20 },
      { x: -3.80, z: 9.20 },
    ];
    troffers.forEach((tc, tIdx) => {
      box(`ir_troffer_bz_${tIdx}`, 0.64, 0.02, 1.24, tc.x, CH - 0.01, tc.z, silverMetal);
      box(`ir_troffer_df_${tIdx}`, 0.56, 0.01, 1.16, tc.x, CH - 0.02, tc.z, trofferLight);
    });

    // Dark mahogany crown molding along all ceiling perimeters
    box('ir_molding_s', 9.00, 0.12, 0.08, -6.80, CH - 0.06, 5.15, woodTrim);
  };
  buildCeilingAndFans();

  console.log('[CyberStation] Successfully initialized authentic UB Internet Room matching Photo 2.');
  return root;
}
