/**
 * discussionRoom1.js — Modernized UB LRC Discussion Room 1 (South-West of Main Entrance).
 *
 * Authentic UB LRC glazed group study room with:
 * - Wide-open 1.12 m wooden glass-panel doorway (swung inward 80°, non-colliding) & prominent header sign
 * - Generous 1.05 m East aisle & 1.92 m North entry foyer for effortless walk-in & NPC interaction
 * - Modern birch-oak & charcoal steel conference table with recessed power hub, laptops, notebooks & books
 * - Wall-mounted 48" Smart Presentation Display + vertical oak acoustic slat accent wall (West wall)
 * - Magnetic glass whiteboard with UB capstone brainstorm diagram, marker tray & markers (South wall)
 * - Ergonomic navy-padded conference chairs, warm neutral rug, split AC & dual LED ceiling panels
 */

import { CH, X_W_WALL, X_E_ENTRY } from '../layout/anchors.js';
import { createWall } from '../layout/walls.js';
import { registerPushDoor } from '../systems/doorSystem.js?v=12.43';

export function buildDiscussionRoom1(scene, parent) {
  const root = new BABYLON.TransformNode('discussion_room_1_root', scene);
  root.parent = parent;

  const thick  = 0.18;
  const pThick = 0.06;
  const sillH  = 0.34;
  const transY = 2.42;
  const glassH = transY - sillH;
  const lintH  = CH - transY;

  const mat = (name, r, g, b, { spec = 0.12, power = 24, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_dr1_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  const makeUnlitSignMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_dr1_sign_' + name, scene);
    m.diffuseTexture  = dt;
    m.emissiveTexture = dt;
    m.emissiveColor   = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  // Warm Birch-Oak Wood-Grain Table Texture
  const dtOak = new BABYLON.DynamicTexture('dt_dr1_oak_tbl', { width: 512, height: 256 }, scene, false);
  {
    const ctx = dtOak.getContext();
    ctx.fillStyle = '#d4a673';
    ctx.fillRect(0, 0, 512, 256);
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = (y % 9 === 0) ? 'rgba(130, 82, 38, 0.18)' : 'rgba(255, 240, 215, 0.10)';
      ctx.fillRect(0, y, 512, 2);
    }
    dtOak.update();
  }
  const tableOak = new BABYLON.StandardMaterial('mat_dr1_table_oak', scene);
  tableOak.diffuseTexture = dtOak;
  tableOak.specularColor  = new BABYLON.Color3(0.28, 0.25, 0.20);
  tableOak.specularPower  = 40;

  const woodDark    = mat('wood_dark',    0.36, 0.19, 0.10, { spec: 0.22, power: 32 });
  const woodDoor    = mat('wood_door',    0.48, 0.26, 0.13, { spec: 0.25, power: 32 });
  const woodTrim    = mat('wood_trim',    0.28, 0.13, 0.07, { spec: 0.18, power: 24 });
  const woodSlat    = mat('wood_slat',    0.62, 0.41, 0.23, { spec: 0.18, power: 24 });
  const glassMat    = mat('glass',        0.88, 0.94, 0.98, { spec: 0.90, power: 64, alpha: 0.16 });
  const wallWhite   = mat('wall_white',   0.96, 0.95, 0.93, { spec: 0.06, power: 16, emi: [0.18, 0.18, 0.17] });
  const steelDark   = mat('steel_dark',   0.18, 0.20, 0.23, { spec: 0.40, power: 36 });
  const chairNavy   = mat('chair_navy',   0.14, 0.22, 0.36, { spec: 0.22, power: 24 });
  const chromeMat   = mat('chrome',       0.84, 0.86, 0.90, { spec: 0.95, power: 64 });
  const acWhite     = mat('ac_white',     0.94, 0.94, 0.93, { spec: 0.28, power: 28 });
  const blackMat    = mat('black',        0.10, 0.11, 0.13, { spec: 0.35, power: 32 });
  const laptopSilv  = mat('laptop_silv',  0.78, 0.80, 0.84, { spec: 0.55, power: 48 });
  const rugMat      = mat('rug_neutral',  0.34, 0.26, 0.28, { spec: 0.04, power: 8 });
  const rugBorder   = mat('rug_border',   0.52, 0.12, 0.16, { spec: 0.05, power: 8 });
  const paperMat    = mat('paper',        0.96, 0.95, 0.92, { spec: 0.08, power: 12 });
  const ledGreen    = mat('led_green',    0.18, 0.92, 0.42, { emi: [0.22, 0.96, 0.46] });
  const bookMaroon  = mat('bk_maroon',    0.54, 0.09, 0.14, { spec: 0.20, power: 24 });
  const bookNavy    = mat('bk_navy',      0.13, 0.25, 0.46, { spec: 0.20, power: 24 });
  const stickyYel   = mat('sticky_yel',   0.98, 0.88, 0.34, { spec: 0.08, power: 12 });
  const markerRed   = mat('mkr_red',      0.86, 0.16, 0.18);
  const markerBlue  = mat('mkr_blue',     0.14, 0.36, 0.84);

  const x_w   = X_W_WALL;  // -17.33
  const x_e   = X_E_ENTRY; // -14.58
  const z_s   = 9.00;
  const z_n   = 14.35;
  const roomW = x_e - x_w; // 2.75 m
  const roomD = z_n - z_s; // 5.35 m
  const midX  = (x_w + x_e) / 2; // -15.955
  const midZ  = (z_s + z_n) / 2; //  11.675

  const box = (name, w, h, d, cx, cy, cz, m, collision = true, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('dr1_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = m;
    b.checkCollisions = collision;
    return b;
  };

  // Section trigger (strictly scoped inside Discussion Room 1 so it never bleeds outside West exterior wall)
  const trigger = BABYLON.MeshBuilder.CreateBox('section_discussion_room_1',
    { width: 3.4, height: 2.4, depth: 4.8 }, scene);
  trigger.parent          = parent;
  trigger.position        = new BABYLON.Vector3(midX + 0.4, 1.2, midZ);
  trigger.isVisible       = false;
  trigger.checkCollisions = false;
  trigger.metadata        = {
    type: 'section',
    id: 'discussion_room_1',
    label: 'Discussion Room 1',
    bounds: {
      minX: x_w + 0.08,
      maxX: x_e - 0.03,
      minZ: z_s + 0.05,
      maxZ: z_n - 0.05,
      minY: -0.5,
      maxY: 3.2,
    },
  };

  // ── 1. Solid South Back Wall, West Interior Liner, Structural Column & Acoustic Slats ──
  createWall(scene, root, 'dr1_south_wall', roomW + thick, CH, thick,
    new BABYLON.Vector3(midX, CH / 2, z_s - thick / 2), wallWhite);
  box('west_interior_liner', 0.06, CH, 5.88, x_w + 0.03, CH / 2, 11.94, wallWhite, false);

  // Dark-brown ceiling cornice & baseboard inside room
  box('cornice_s', roomW, 0.09, 0.06, midX, CH - 0.045, z_s + 0.03, woodTrim, false);
  box('cornice_w', 0.06, 0.09, roomD, x_w + 0.03, CH - 0.045, midZ, woodTrim, false);
  box('base_s',    roomW, 0.08, 0.04, midX, 0.04, z_s + 0.02, woodTrim, false);
  box('base_w',    0.04, 0.08, roomD, x_w + 0.02, 0.04, midZ, woodTrim, false);

  // White structural column on West wall (flush at Z = 12.65)
  const pilX = x_w + 0.22;
  const pilZ = 12.65;
  box('west_pillar',       0.42, CH, 0.42, pilX, CH / 2, pilZ, wallWhite, true);
  box('west_pillar_crown', 0.48, 0.10, 0.48, pilX, CH - 0.05, pilZ, woodTrim, false);
  box('west_pillar_base',  0.46, 0.08, 0.46, pilX, 0.04, pilZ, woodTrim, false);

  // Vertical Warm Oak Acoustic Slat Panels flanking the West presentation TV
  for (const slatBandZ of [9.72, 12.02]) {
    box(`acoust_back_${slatBandZ}`, 0.02, 2.25, 0.52, x_w + 0.07, 1.50, slatBandZ, steelDark, false);
    for (let s = 0; s < 7; s++) {
      const sz = slatBandZ - 0.22 + s * 0.073;
      box(`acoust_slat_${slatBandZ}_${s}`, 0.03, 2.22, 0.038, x_w + 0.085, 1.50, sz, woodSlat, false);
    }
  }

  // ── 2. North Partition Wall (Z = 14.35, Glazed with Low Wood Wainscot) ─────
  box('n_sill',        roomW, sillH, 0.10, midX, sillH / 2, z_n, woodDark, true);
  box('n_glass',       roomW, glassH, pThick, midX, sillH + glassH / 2, z_n, glassMat, true);
  box('n_transom_bar', roomW, 0.07, 0.10, midX, transY, z_n, woodDark, false);
  box('n_trans_glass', roomW, lintH - 0.08, pThick, midX, transY + (lintH - 0.08) / 2, z_n, glassMat, false);
  box('n_top_rail',    roomW, 0.08, 0.10, midX, CH - 0.04, z_n, woodDark, false);
  for (const xPos of [x_w + 0.05, midX, x_e - 0.05]) {
    box(`n_mull_${xPos.toFixed(1)}`, 0.09, CH, 0.10, xPos, CH / 2, z_n, woodDark, false);
  }

  // ── 3. East Partition Wall (X = -14.58): 3 Tall Glass Bays + Wide 1.12m Open Doorway ──
  const glassBayEndZ = 13.10;
  const glassSpan    = glassBayEndZ - z_s; // 4.10 m (3 bays of 1.37 m)
  const glassMidZ    = (z_s + glassBayEndZ) / 2;

  box('e_sill',        0.10, sillH, glassSpan, x_e, sillH / 2, glassMidZ, woodDark, true);
  box('e_sill_lip',    0.13, 0.035, glassSpan + 0.02, x_e, sillH, glassMidZ, woodTrim, false);
  box('e_glass_main',  pThick, glassH, glassSpan, x_e, sillH + glassH / 2, glassMidZ, glassMat, true);
  box('e_transom_bar', 0.10, 0.08, roomD, x_e, transY, midZ, woodDark, false);
  box('e_trans_glass', pThick, lintH - 0.08, roomD, x_e, transY + (lintH - 0.08) / 2, midZ, glassMat, false);
  box('e_top_rail',    0.10, 0.08, roomD, x_e, CH - 0.04, midZ, woodDark, false);

  const mullionZs = [z_s + 0.04, z_s + 1.37, z_s + 2.74, glassBayEndZ, z_n - 0.04];
  mullionZs.forEach((mz, idx) => {
    box(`e_mullion_${idx}`, 0.10, CH, 0.09, x_e, CH / 2, mz, woodDark, true);
  });

  // Compact blue/white "NOTICE: NO FOOD OR DRINK" plaque mounted neatly on Bay 3 glass beside doorway
  const dtNotice = new BABYLON.DynamicTexture('dt_dr1_notice', { width: 160, height: 220 }, scene, false);
  const nCtx = dtNotice.getContext();
  nCtx.fillStyle = '#ffffff';
  nCtx.fillRect(0, 0, 160, 220);
  nCtx.fillStyle = '#1d4ed8';
  nCtx.fillRect(8, 8, 144, 42);
  nCtx.fillStyle = '#ffffff';
  nCtx.font = 'bold 24px Arial, sans-serif';
  nCtx.textAlign = 'center';
  nCtx.fillText('NOTICE', 80, 38);
  nCtx.strokeStyle = '#dc2626';
  nCtx.lineWidth = 7;
  nCtx.beginPath();
  nCtx.arc(80, 115, 36, 0, Math.PI * 2);
  nCtx.stroke();
  nCtx.fillStyle = '#1e293b';
  nCtx.font = 'bold 14px Arial, sans-serif';
  nCtx.fillText('NO FOOD OR DRINK', 80, 178);
  nCtx.fillText('ALLOWED', 80, 198);
  dtNotice.update();
  const noticePlane = BABYLON.MeshBuilder.CreatePlane('dr1_notice_sign', { width: 0.16, height: 0.22 }, scene);
  noticePlane.parent = root;
  noticePlane.position = new BABYLON.Vector3(x_e + 0.036, 1.54, 12.82);
  noticePlane.rotation.y = -Math.PI / 2;
  noticePlane.material = makeUnlitSignMat('notice', dtNotice);

  // ── 4. Wide-Open Swung-Inward Wooden Glass-Panel Door + Header "DISCUSSION ROOM 1" Sign ──
  const doorZStart = glassBayEndZ + 0.045; // 13.145
  const doorZEnd   = z_n - 0.085;          // 14.265 -> 1.12 m clear open doorway!
  const doorW      = doorZEnd - doorZStart;
  const doorMidZ   = (doorZStart + doorZEnd) / 2; // 13.705
  const doorH      = transY - 0.04; // 2.38 m
  const stileW     = 0.14;
  const botRailH   = 0.42;
  const topRailH   = 0.20;
  const paneH      = doorH - botRailH - topRailH;
  const paneW      = doorW - stileW * 2;

  // Push-open wooden glass-panel door hinged at North jamb — starts closed & swings smoothly open when pushed through!
  const doorPivot = new BABYLON.TransformNode('push_door_dr1', scene);
  doorPivot.parent = root;
  doorPivot.position = new BABYLON.Vector3(x_e, 0, doorZEnd - 0.02);
  doorPivot.rotation.y = 0;

  const leafCenterZ = -doorW / 2;
  box('door_stile_n', 0.05, doorH, stileW, 0, doorH / 2, -stileW / 2,            woodDoor, false, doorPivot);
  box('door_stile_s', 0.05, doorH, stileW, 0, doorH / 2, -doorW + stileW / 2,    woodDoor, false, doorPivot);
  box('door_rail_b',  0.05, botRailH, paneW, 0, botRailH / 2, leafCenterZ,       woodDoor, false, doorPivot);
  box('door_rail_t',  0.05, topRailH, paneW, 0, doorH - topRailH / 2, leafCenterZ, woodDoor, false, doorPivot);
  box('door_glass',   0.02, paneH,    paneW, 0, botRailH + paneH / 2, leafCenterZ, glassMat, false, doorPivot);

  // Silver cylindrical doorknob on push-open door stile
  const knobZLocal = -doorW + stileW * 0.62;
  const knobStem = BABYLON.MeshBuilder.CreateCylinder('dr1_knob_stem', { diameter: 0.028, height: 0.11 }, scene);
  knobStem.parent = doorPivot;
  knobStem.position = new BABYLON.Vector3(0, 0.98, knobZLocal);
  knobStem.rotation.z = Math.PI / 2;
  knobStem.material = chromeMat;
  for (const [kName, kx] of [['dr1_knob_out', 0.055], ['dr1_knob_in', -0.055]]) {
    const k = BABYLON.MeshBuilder.CreateSphere(kName, { diameter: 0.052 }, scene);
    k.parent = doorPivot;
    k.position = new BABYLON.Vector3(kx, 0.98, knobZLocal);
    k.material = chromeMat;
  }

  registerPushDoor(scene, {
    id: 'discussion_room_1_door',
    pivot: doorPivot,
    floor: 0,
    centerX: x_e,
    centerZ: doorMidZ,
    normalX: -1,
    normalZ: 0,
    halfSpan: doorW / 2,
    closedAngle: 0,
    pushPositiveAngle:  1.44, // entering West (-X) swings local -Z leaf inward West (-X)
    pushNegativeAngle: -1.44, // exiting East (+X) swings local -Z leaf outward East (+X)
  });

  // Prominent Red & White "DISCUSSION ROOM 1" Transom Header Sign directly above the open doorway
  const dtDoorSign = new BABYLON.DynamicTexture('dt_dr1_door_sign', { width: 640, height: 180 }, scene, false);
  {
    const sCtx = dtDoorSign.getContext();
    sCtx.fillStyle = '#ffffff';
    sCtx.fillRect(0, 0, 640, 180);
    sCtx.fillStyle = '#8b1a25';
    sCtx.fillRect(10, 10, 620, 160);
    sCtx.strokeStyle = '#ffd700';
    sCtx.lineWidth = 5;
    sCtx.strokeRect(18, 18, 604, 144);
    sCtx.fillStyle = '#ffffff';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.font = '900 50px "Arial Black", Arial, sans-serif';
    sCtx.fillText('DISCUSSION ROOM 1', 320, 74);
    sCtx.fillStyle = '#fde68a';
    sCtx.font = 'bold 24px Arial, sans-serif';
    sCtx.fillText('OPEN FOR GROUP STUDY • WALK RIGHT IN', 320, 128);
    dtDoorSign.update();
  }
  const doorSign = BABYLON.MeshBuilder.CreatePlane('dr1_door_sign', { width: 1.02, height: 0.29 }, scene);
  doorSign.parent = root;
  doorSign.position = new BABYLON.Vector3(x_e + 0.056, transY + 0.22, doorMidZ);
  doorSign.rotation.y = -Math.PI / 2;
  doorSign.material = makeUnlitSignMat('door_hdr', dtDoorSign);

  // ── 5. Floor Accent Rug & Modern Oak-and-Steel Conference Table (Generous 1.05m East Aisle!) ──
  const tblX = -16.12;
  const tblZ = 11.20;
  const tblW = 0.88; // X = -16.56 .. -15.68 -> leaves 1.05m wide East aisle & 1.92m North entry landing!
  const tblL = 2.36; // Z =  10.02 ..  12.38
  const tblH = 0.74;

  // Low-pile warm slate/maroon area rug beneath the conference table (purely visual)
  box('area_rug_border', 1.88, 0.006, 3.06, tblX + 0.04, 0.005, tblZ, rugBorder, false);
  box('area_rug_inner',  1.76, 0.008, 2.94, tblX + 0.04, 0.006, tblZ, rugMat,    false);

  // Warm Birch-Oak tabletop + dark charcoal steel edging + recessed power/USB grommet bar
  box('conf_tbl_top_s', tblW, 0.036, tblL / 2 - 0.004, tblX, tblH - 0.018, tblZ - tblL / 4, tableOak, true);
  box('conf_tbl_top_n', tblW, 0.036, tblL / 2 - 0.004, tblX, tblH - 0.018, tblZ + tblL / 4, tableOak, true);
  box('conf_tbl_edge_e', 0.016, 0.04, tblL, tblX + tblW / 2, tblH - 0.018, tblZ, steelDark, false);
  box('conf_tbl_edge_w', 0.016, 0.04, tblL, tblX - tblW / 2, tblH - 0.018, tblZ, steelDark, false);
  box('conf_tbl_power',  0.11,  0.012, 0.72, tblX, tblH + 0.002, tblZ, blackMat, false);
  for (const lzOff of [-0.22, 0, 0.22]) {
    box(`conf_pwr_led_${lzOff}`, 0.018, 0.014, 0.018, tblX, tblH + 0.004, tblZ + lzOff, ledGreen, false);
  }

  // Sleek charcoal steel sled legs & central cable modesty beam
  for (const lz of [tblZ - tblL / 2 + 0.14, tblZ + tblL / 2 - 0.14]) {
    box(`conf_leg_l_${lz.toFixed(1)}`, 0.045, tblH - 0.04, 0.045, tblX - tblW / 2 + 0.10, (tblH - 0.04) / 2, lz, steelDark, true);
    box(`conf_leg_r_${lz.toFixed(1)}`, 0.045, tblH - 0.04, 0.045, tblX + tblW / 2 - 0.10, (tblH - 0.04) / 2, lz, steelDark, true);
    box(`conf_foot_${lz.toFixed(1)}`,  tblW - 0.16, 0.03, 0.05, tblX, 0.015, lz, steelDark, false);
  }
  box('conf_tbl_beam', 0.05, 0.06, tblL - 0.30, tblX, tblH - 0.08, tblZ, steelDark, false);

  // Tabletop Collaboration Props (2 Laptops with Glowing Slides, Textbooks, Notebooks, Sticky Notes)
  const dtLapScr = new BABYLON.DynamicTexture('dt_dr1_lap_scr', { width: 256, height: 160 }, scene, false);
  {
    const c = dtLapScr.getContext();
    c.fillStyle = '#0f172a'; c.fillRect(0, 0, 256, 160);
    c.fillStyle = '#7f1d1d'; c.fillRect(0, 0, 256, 30);
    c.fillStyle = '#fde68a'; c.font = 'bold 14px Arial, sans-serif'; c.fillText('UBLiVE CAPSTONE', 12, 20);
    c.fillStyle = '#38bdf8'; c.fillRect(14, 46, 94, 48);
    c.fillStyle = '#e2e8f0';
    for (let i = 0; i < 4; i++) c.fillRect(120, 48 + i * 16, 118 - i * 14, 7);
    c.fillStyle = '#22c55e'; c.fillRect(14, 110, 224, 28);
    dtLapScr.update();
  }
  const lapScrMat = makeUnlitSignMat('lap_scr', dtLapScr);

  const addLaptop = (name, lx, lz, rotY) => {
    const ln = new BABYLON.TransformNode('dr1_' + name, scene);
    ln.parent = root;
    ln.position = new BABYLON.Vector3(lx, tblH, lz);
    ln.rotation.y = rotY;
    box(`${name}_base`, 0.30, 0.014, 0.21, 0, 0.007, 0, laptopSilv, false, ln);
    box(`${name}_kbd`,  0.26, 0.004, 0.11, 0, 0.015, -0.02, blackMat, false, ln);
    const lid = box(`${name}_lid`, 0.30, 0.20, 0.01, 0, 0.105, 0.10, laptopSilv, false, ln);
    lid.rotation.x = -0.22;
    const scr = BABYLON.MeshBuilder.CreatePlane(`dr1_${name}_scr`, { width: 0.27, height: 0.175 }, scene);
    scr.parent = lid;
    scr.position = new BABYLON.Vector3(0, 0, -0.007);
    scr.material = lapScrMat;
  };
  addLaptop('lap_1', tblX + 0.18, 10.45,  Math.PI / 2); // Facing East teammate r_dr1_1
  addLaptop('lap_2', tblX - 0.18, 11.75, -Math.PI / 2); // Facing West seat

  // Stacked UB Reference Books, Open Spiral Notebook & Sticky-Note Pad
  box('tbl_bk_1',     0.22, 0.036, 0.28, tblX + 0.18, tblH + 0.018, 11.72, bookMaroon, false);
  box('tbl_bk_2',     0.20, 0.030, 0.26, tblX + 0.19, tblH + 0.051, 11.73, bookNavy,   false);
  box('tbl_notebook', 0.22, 0.010, 0.28, tblX - 0.18, tblH + 0.005, 11.15, paperMat,   false);
  box('tbl_sticky',   0.09, 0.012, 0.09, tblX + 0.06, tblH + 0.006, 10.95, stickyYel,  false);

  // ── 6. Ergonomic Padded Navy/Charcoal Conference Chairs (Non-Colliding!) ──
  const buildModernChair = (name, cx, cz, rotY) => {
    const cNode = new BABYLON.TransformNode('dr1_ch_' + name, scene);
    cNode.parent = root;
    cNode.position = new BABYLON.Vector3(cx, 0, cz);
    cNode.rotation.y = rotY;

    const sH = 0.44;
    box(`${name}_seat`, 0.43, 0.045, 0.42, 0, sH, 0, chairNavy, false, cNode);
    for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
      box(`${name}_leg_${lx}_${lz}`, 0.026, sH, 0.026, lx, sH / 2, lz, steelDark, false, cNode);
    }
    box(`${name}_bk_post_l`, 0.028, 0.36, 0.028, -0.16, sH + 0.18, -0.19, steelDark, false, cNode);
    box(`${name}_bk_post_r`, 0.028, 0.36, 0.028,  0.16, sH + 0.18, -0.19, steelDark, false, cNode);
    box(`${name}_bk_pad`,    0.42,  0.28, 0.04,   0,    sH + 0.28, -0.19, chairNavy, false, cNode);
    box(`${name}_arm_l`,     0.035, 0.024, 0.32, -0.21, sH + 0.18, -0.02, steelDark, false, cNode);
    box(`${name}_arm_r`,     0.035, 0.024, 0.32,  0.21, sH + 0.18, -0.02, steelDark, false, cNode);
  };

  // Neatly arranged chairs synced with ambient study teammates (r_dr1_1, r_dr1_2)
  for (const [idx, cz] of [10.45, 11.20, 11.95].entries()) {
    buildModernChair(`east_${idx}`, tblX + 0.64, cz, -Math.PI / 2);
    buildModernChair(`west_${idx}`, tblX - 0.64, cz,  Math.PI / 2);
  }
  buildModernChair('south_end', tblX, tblZ - tblL / 2 - 0.26, Math.PI);

  // ── 7. Wall-Mounted Magnetic Glass Whiteboard (South Wall) ────────────────
  const wbW = 1.66;
  const wbH = 0.94;
  const wbY = 1.56;
  const wbZ = z_s + 0.035;
  box('wb_frame', wbW + 0.06, wbH + 0.06, 0.03, midX, wbY, wbZ, chromeMat, false);
  box('wb_tray',  0.64, 0.025, 0.07, midX, wbY - wbH / 2 - 0.015, wbZ + 0.045, chromeMat, false);
  box('wb_mkr_r', 0.11, 0.016, 0.016, midX - 0.16, wbY - wbH / 2 + 0.005, wbZ + 0.055, markerRed,  false);
  box('wb_mkr_b', 0.11, 0.016, 0.016, midX - 0.02, wbY - wbH / 2 + 0.005, wbZ + 0.055, markerBlue, false);
  box('wb_erase', 0.12, 0.032, 0.045, midX + 0.18, wbY - wbH / 2 + 0.012, wbZ + 0.055, blackMat,   false);

  const dtWB = new BABYLON.DynamicTexture('dt_dr1_whiteboard', { width: 768, height: 440 }, scene, false);
  {
    const c = dtWB.getContext();
    c.fillStyle = '#fafcfd'; c.fillRect(0, 0, 768, 440);
    c.fillStyle = '#7f1d1d'; c.font = 'bold 28px Arial, sans-serif';
    c.fillText('BSCS CAPSTONE — GROUP 1 BRAINSTORM', 32, 48);
    c.strokeStyle = '#cbd5e1'; c.lineWidth = 2; c.beginPath(); c.moveTo(28, 62); c.lineTo(740, 62); c.stroke();
    // Flow boxes
    const boxes = [
      { x: 42,  y: 95,  w: 185, h: 78, col: '#1d4ed8', t: '1. VR TOUR UI' },
      { x: 288, y: 95,  w: 185, h: 78, col: '#047857', t: '2. OPAC + NPCs' },
      { x: 534, y: 95,  w: 185, h: 78, col: '#991b1b', t: '3. FIREBASE DB' },
    ];
    boxes.forEach((b) => {
      c.strokeStyle = b.col; c.lineWidth = 4; c.strokeRect(b.x, b.y, b.w, b.h);
      c.fillStyle = b.col; c.font = 'bold 20px Arial, sans-serif'; c.fillText(b.t, b.x + 14, b.y + 46);
    });
    c.strokeStyle = '#334155'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(227, 134); c.lineTo(288, 134); c.moveTo(473, 134); c.lineTo(534, 134); c.stroke();
    // Checklist notes
    c.fillStyle = '#1e293b'; c.font = 'bold 22px Arial, sans-serif';
    c.fillText('Sprint Checklist:', 42, 224);
    c.font = '20px Arial, sans-serif'; c.fillStyle = '#0f766e';
    c.fillText('✓ 1F & 2F Interactive Library Guides', 54, 266);
    c.fillText('✓ Live OPAC Search & Wayfinding Beacons', 54, 304);
    c.fillStyle = '#b45309';
    c.fillText('→ Rehearse Defense Slides in Discussion Room 1', 54, 342);
    c.fillStyle = '#64748b'; c.font = 'italic 18px Arial, sans-serif';
    c.fillText('Reminder: Erase board & tidy chairs before leaving!', 42, 404);
    dtWB.update();
  }
  const wbPlane = BABYLON.MeshBuilder.CreatePlane('dr1_whiteboard_face', { width: wbW, height: wbH }, scene);
  wbPlane.parent = root;
  wbPlane.position = new BABYLON.Vector3(midX, wbY, wbZ + 0.018);
  wbPlane.rotation.y = Math.PI;
  wbPlane.material = makeUnlitSignMat('wb_face', dtWB);

  // ── 8. Wall-Mounted 48" Smart Presentation TV (West Wall) ─────────────────
  const tvW = 1.24;
  const tvH = 0.72;
  const tvY = 1.66;
  const tvZ = 10.88;
  box('tv_bezel', 0.045, tvH + 0.05, tvW + 0.05, x_w + 0.085, tvY, tvZ, blackMat, false);
  box('tv_shelf', 0.22, 0.035, 1.10, x_w + 0.17, tvY - tvH / 2 - 0.16, tvZ, tableOak, false);
  box('tv_hub',   0.12, 0.035, 0.20, x_w + 0.16, tvY - tvH / 2 - 0.125, tvZ, blackMat, false);

  const dtTV = new BABYLON.DynamicTexture('dt_dr1_tv_slide', { width: 768, height: 440 }, scene, false);
  {
    const c = dtTV.getContext();
    const g = c.createLinearGradient(0, 0, 768, 440);
    g.addColorStop(0, '#3a0a14'); g.addColorStop(1, '#171e30');
    c.fillStyle = g; c.fillRect(0, 0, 768, 440);
    c.fillStyle = '#ffd700'; c.fillRect(0, 0, 768, 12);
    c.fillStyle = '#fde68a'; c.font = 'bold 22px Arial, sans-serif'; c.textAlign = 'center';
    c.fillText('UNIVERSITY OF BATANGAS • LEARNING RESOURCE CENTER', 384, 62);
    c.fillStyle = '#ffffff'; c.font = '900 44px Arial, sans-serif';
    c.fillText('DISCUSSION ROOM 1', 384, 136);
    c.fillStyle = '#93c5fd'; c.font = 'bold 26px Arial, sans-serif';
    c.fillText('Software Engineering Capstone Presentation', 384, 190);
    // Slide cards
    c.fillStyle = 'rgba(255,255,255,0.10)';
    c.fillRect(54, 232, 200, 146); c.fillRect(284, 232, 200, 146); c.fillRect(514, 232, 200, 146);
    c.fillStyle = '#fde68a'; c.font = 'bold 20px Arial, sans-serif';
    c.fillText('COLLABORATE', 154, 278); c.fillText('RESEARCH', 384, 278); c.fillText('INNOVATE', 614, 278);
    c.fillStyle = '#e2e8f0'; c.font = '16px Arial, sans-serif';
    c.fillText('Group Brainstorming', 154, 324); c.fillText('OPAC & E-Resources', 384, 324); c.fillText('UBLiVE 3D Campus', 614, 324);
    dtTV.update();
  }
  const tvPlane = BABYLON.MeshBuilder.CreatePlane('dr1_tv_screen', { width: tvW, height: tvH }, scene);
  tvPlane.parent = root;
  tvPlane.position = new BABYLON.Vector3(x_w + 0.112, tvY, tvZ);
  tvPlane.rotation.y = -Math.PI / 2;
  tvPlane.material = makeUnlitSignMat('tv_slide', dtTV);

  // ── 9. Modern Split AC Unit, Dual LED Ceiling Panels & Warm Interior Lighting ──
  box('south_ac_body',   0.92, 0.26, 0.20, midX, 2.66, z_s + 0.11, acWhite, false);
  box('south_ac_louver', 0.82, 0.05, 0.02, midX, 2.57, z_s + 0.215, blackMat, false);

  const trofferMat = mat('troffer_glow', 0.99, 0.98, 0.95, { emi: [0.90, 0.90, 0.88] });
  for (const tz of [10.65, 12.95]) {
    box(`ceil_led_fr_${tz}`, 0.56, 0.035, 1.12, midX, CH - 0.018, tz, chromeMat, false);
    box(`ceil_led_lt_${tz}`, 0.48, 0.02,  1.04, midX, CH - 0.032, tz, trofferMat, false);
  }

  const dr1Light = new BABYLON.PointLight('dr1_interior_light', new BABYLON.Vector3(midX, 2.72, 11.75), scene);
  dr1Light.diffuse   = new BABYLON.Color3(1.0, 0.97, 0.91);
  dr1Light.intensity = 0.48;
  dr1Light.range     = 8.0;
}
