/**
 * eastRooms.js — Authentic UB LRC Office / Consultation Room Behind the Lounge Couch (X = -5.33 -> 0.47, Z = 10.65 -> 15.65).
 *
 * Faithfully reproduces the reference photograph (media_1794980115799_9ac5734e.png — "the first room near the couch"):
 * 1. North-West Corner White Structural Pilaster (X = -5.33, Z = 15.65) with dark-brown wooden crown molding,
 *    baseboard trim, and a leafy green potted palm plant on the floor right beside the lounge sofa.
 * 2. North Partition Wall of Sub-Room 1 (Z = 15.65, X = -5.14 -> -2.43):
 *    - Right Bay (X = -5.14 -> -4.20): Open doorway with upper glass transom and a warm-brown wooden
 *      stile-and-rail glass-panel door swung ~78° open inward (-Z), complete with dual silver doorknobs,
 *      red/white upper glass sign, and a wooden wedge doorstop on the tiled floor.
 *    - Middle & Left Bays (X = -4.20 -> -2.43): Low 0.36m dark-brown paneled wooden wainscot + 2 tall
 *      crystal-clear glass window bays (Y = 0.36 -> 2.85m) + upper white soffit beam with dark-brown trim.
 * 3. Interior of Sub-Room 1 (X = -5.33 -> -2.43, Z = 10.65 -> 15.65):
 *    - Black leather 2-seater waiting sofa (X = -3.55, Z = 15.08) right behind the 2 front glass panes,
 *    - Light-grey 4-drawer vertical metal filing cabinet (X = -2.72, Z = 14.32) with silver handles,
 *      framed certificate & small plant on top, and 2 black-framed certificates on the white wall above,
 *    - Long warm-brown wooden 8-door credenza cabinet (X = -2.68, Z = 10.85 -> 13.95) with silver handles,
 *    - 3-bay dark-brown wood-framed interior window & 3 upper slatted wooden louver grilles on the East wall (X = -2.43),
 *    - South observation window wall (Z = 10.65) looking into the Internet Room, with a hanging white/blue
 *      wall calendar on the middle pane and a white split-type air conditioner mounted high above,
 *    - Main warm-brown wooden executive desk (X = -4.25, Z = 12.85), West side desk, black office chair,
 *      and dark-brown wood-framed recessed 2-tube fluorescent ceiling troffer.
 * 4. Sub-Room 2 North Wall (Z = 15.65, X = -2.43 -> 0.47):
 *    - Left-hand warm-brown wooden glass-panel door (X = -2.43 -> -1.48, visible on the far-left edge of photo)
 *      + 2 tall clear glass bays with low 0.36m wooden wainscot.
 */

import { CH, X_W_MID, Z_PART_S, INTERNET_ROOM_DEPTH } from '../layout/anchors.js';
import { mkMat, buildGlassPanel } from '../layout/walls.js';
import { registerPushDoor } from '../systems/doorSystem.js?v=12.43';

const X_W   = -5.33;                          // West wall flush behind corridor lounge sofa
const X_E   = X_W_MID + 11.8;                 //  0.47 east end
const Z_S   = Z_PART_S + INTERNET_ROOM_DEPTH; // 10.65 south wall (shared with Internet Room)
const Z_N   = 15.65;                          // 15.65 north wall
const X_DIV = -2.43;                          // -2.43 centre divider between Sub-Room 1 & Sub-Room 2

export function buildEastRooms(scene, parent) {
  const root = new BABYLON.TransformNode('east_rooms_root', scene);
  root.parent = parent;

  const mat = (name, r, g, b, { spec = 0.12, power = 24, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_er_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  const makeUnlitSignMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_unlit_er_' + name, scene);
    m.diffuseTexture  = dt;
    m.emissiveTexture = dt;
    m.emissiveColor   = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  const divMat      = mat('div_white',   0.95, 0.95, 0.94, { spec: 0.06, power: 16, emi: [0.14, 0.14, 0.13] });
  const woodTrimMat = mat('wood_trim',   0.36, 0.17, 0.08, { spec: 0.22, power: 32 }); // Dark mahogany frame
  const woodDoorMat = mat('wood_door',   0.52, 0.28, 0.14, { spec: 0.24, power: 32 }); // Warm brown door & credenza
  const woodDeskMat = mat('wood_desk',   0.46, 0.24, 0.11, { spec: 0.26, power: 32 }); // Executive desk mahogany
  const glassClear  = mat('glass_clear', 0.88, 0.94, 0.98, { spec: 0.92, power: 64, alpha: 0.18 });
  const leatherBlk  = mat('leather_blk', 0.14, 0.16, 0.17, { spec: 0.28, power: 28 }); // Black leather waiting sofa
  const cabGrey     = mat('cab_grey',    0.76, 0.78, 0.79, { spec: 0.35, power: 36, emi: [0.08, 0.08, 0.08] }); // 4-drawer filing cabinet
  const chromeMat   = mat('chrome',      0.84, 0.86, 0.90, { spec: 0.95, power: 64 });
  const blackMat    = mat('black',       0.10, 0.11, 0.13, { spec: 0.30, power: 32 });
  const plantGreen  = mat('plant_grn',   0.18, 0.48, 0.20, { spec: 0.25, power: 24 });
  const potBrown    = mat('pot_brn',     0.32, 0.16, 0.09, { spec: 0.20, power: 20 });

  const box = (name, w, h, d, cx, cy, cz, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, cx, cy, cz, m, coll = false, par = root, tess = 18) => {
    const c = BABYLON.MeshBuilder.CreateCylinder(name, {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess,
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(cx, cy, cz);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  const plane = (name, w, h, cx, cy, cz, rotY, m, par = root) => {
    const p = BABYLON.MeshBuilder.CreatePlane(name, { width: w, height: h }, scene);
    p.parent = par;
    p.position = new BABYLON.Vector3(cx, cy, cz);
    p.rotation.y = rotY;
    p.material = m;
    return p;
  };

  // ── 1. West Wall (Behind the Lounge Sofa, X = -5.33, Z: 10.65 -> 15.65) ─────
  const Z_CORR_N  = Z_N; // 15.65 m
  const wainscotH = 0.90;
  const windowH   = 1.30;
  const upperH    = CH - (wainscotH + windowH);
  const wLen      = Z_CORR_N - Z_S; // 5.00 m
  const wMidZ     = (Z_S + Z_CORR_N) / 2; // 13.15 m
  const cFaceX    = X_W - 0.05; // -5.38

  const winZStart = 12.05;
  const winZEnd   = Z_CORR_N; // 15.65 m
  const winSpan   = winZEnd - winZStart; // 3.60 m (4 bays of 0.90 m)
  const winMidZ   = (winZStart + winZEnd) / 2; // 13.85 m

  box('er_w_lower',     0.10, wainscotH, wLen, X_W, wainscotH / 2, wMidZ, divMat, true);
  box('er_w_mid_rear',  0.10, windowH, winZStart - Z_S, X_W, wainscotH + windowH / 2, (Z_S + winZStart) / 2, divMat, true);
  box('er_w_baseboard', 0.08, 0.10, wLen, cFaceX - 0.03, 0.05, wMidZ, woodTrimMat, false);
  box('er_w_sill',      0.09, 0.05, wLen, cFaceX - 0.035, wainscotH, wMidZ, woodTrimMat, false);

  const windowGlassMat = mat('w_glass_tint', 0.12, 0.15, 0.18, { spec: 0.88, power: 64, alpha: 0.42 });
  box('er_w_glass_pane', 0.02, windowH, winSpan, X_W, wainscotH + windowH / 2, winMidZ, windowGlassMat, true);
  box('er_w_win_top',    0.09, 0.055, winSpan + 0.06, cFaceX - 0.035, wainscotH + windowH, winMidZ, woodTrimMat, false);

  for (let mz = winZStart; mz <= winZEnd + 0.01; mz += 0.90) {
    box(`er_w_mul_${Math.round(mz * 10)}`, 0.08, windowH + 0.04, 0.09, cFaceX - 0.03, wainscotH + windowH / 2, mz, woodTrimMat, false);
  }

  box('er_w_upper',     0.10, upperH, wLen, X_W, wainscotH + windowH + upperH / 2, wMidZ, divMat, true);
  box('er_w_crown',     0.10, 0.12, wLen, cFaceX - 0.04, CH - 0.06, wMidZ, woodTrimMat, false);
  box('er_w_band_trim', 0.06, 0.04, wLen, cFaceX - 0.02, CH - 0.35, wMidZ, woodTrimMat, false);

  // ── 2. North-West Corner White Structural Pilaster & Potted Palm Plant (media_1794980115799_9ac5734e.png right!) ──
  const nwColX = X_W - 0.04; // -5.37
  const nwColZ = Z_N + 0.02; //  15.67
  box('er_nw_corner_pillar', 0.36, CH, 0.34, nwColX, CH / 2, nwColZ, divMat, true);
  box('er_nw_pillar_crown',  0.44, 0.10, 0.42, nwColX, CH - 0.05, nwColZ, woodTrimMat, false);
  box('er_nw_pillar_base',   0.40, 0.09, 0.38, nwColX, 0.045, nwColZ, woodTrimMat, false);

  // Potted leafy palm plant on the floor right beside the NW corner pillar & lounge sofa (media_1794980115799_9ac5734e.png!)
  const plX = -5.62;
  const plZ = 15.52;
  cyl('er_nw_pot_saucer', 0.26, 0.24, 0.03, plX, 0.015, plZ, potBrown, false);
  cyl('er_nw_pot_body',   0.25, 0.18, 0.26, plX, 0.14,  plZ, potBrown, true);
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2;
    const lf = box(`er_nw_palm_lf_${i}`, 0.08, 0.38, 0.01, plX + Math.cos(ang) * 0.12, 0.38, plZ + Math.sin(ang) * 0.12, plantGreen, false);
    lf.rotation.y = -ang;
    lf.rotation.z = 0.42;
  }

  // ── 3. North Wall of Sub-Room 1 (Z = 15.65, X = -5.18 -> -2.43) ─────────────
  // Matches center of media_1794980115799_9ac5734e.png:
  // - Right Bay (X = -5.18 -> -4.22): Open doorway with inward-swung wooden glass-panel door!
  // - Middle & Left Bays (X = -4.22 -> -3.32 -> -2.43): Low 0.36m brown wainscot + 2 tall clear glass panes!
  const nSillH  = 0.36;
  const nDoorH  = 2.18;
  const nTopY   = 2.86;
  const nSoffH  = CH - nTopY; // 0.34 m upper white soffit beam
  const totalSpanX = X_E - X_W; // 5.80 m
  const totalMidX  = (X_W + X_E) / 2; // -2.43 m

  // Continuous upper white soffit beam (Y = 2.86 -> 3.20m) & dark-brown wooden trim across Z = 15.65
  box('er_n_soffit_beam', totalSpanX, nSoffH, 0.16, totalMidX, nTopY + nSoffH / 2, Z_N, divMat, false);
  box('er_n_soffit_bot',  totalSpanX, 0.07, 0.18, totalMidX, nTopY, Z_N, woodTrimMat, false);
  box('er_n_soffit_top',  totalSpanX, 0.08, 0.20, totalMidX, CH - 0.04, Z_N, woodTrimMat, false);

  // Sub-Room 1 Doorway (Right bay: X = -5.18 -> -4.22)
  const r1DoorW = 0.96;
  const r1DoorX1 = -5.18;
  const r1DoorX2 = r1DoorX1 + r1DoorW; // -4.22
  const r1DoorMidX = (r1DoorX1 + r1DoorX2) / 2; // -4.70

  // Transom header bar & clear transom glass above Sub-Room 1 doorway (Y = 2.18 -> 2.86m)
  box('er_r1_door_hdr',   r1DoorW + 0.08, 0.07, 0.11, r1DoorMidX, nDoorH, Z_N, woodTrimMat, false);
  box('er_r1_trans_gls',  r1DoorW, nTopY - nDoorH - 0.06, 0.04, r1DoorMidX, nDoorH + (nTopY - nDoorH) / 2, Z_N, glassClear, false);

  // Inward-Swung Warm-Brown Wooden Glass-Panel Door (hinged at X = -5.14, Z = 15.60, swung ~78° inward along -Z!)
  const openDoorNode = new BABYLON.TransformNode('er_r1_open_door_node', scene);
  openDoorNode.parent = root;
  openDoorNode.position = new BABYLON.Vector3(r1DoorX1 + 0.05, 0, Z_N - 0.04);
  openDoorNode.rotation.y = 1.38; // ~79° swung inward (-Z) as in media_1794980115799_9ac5734e.png!

  const dLeafW = 0.90;
  const dLeafH = nDoorH - 0.04; // 2.14 m
  const stileW = 0.14;
  box('r1_leaf_stile_l', stileW, dLeafH, 0.045, stileW / 2, dLeafH / 2, 0, woodDoorMat, false, openDoorNode);
  box('r1_leaf_stile_r', stileW, dLeafH, 0.045, dLeafW - stileW / 2, dLeafH / 2, 0, woodDoorMat, false, openDoorNode);
  box('r1_leaf_rail_b',  dLeafW - stileW * 2, 0.38, 0.045, dLeafW / 2, 0.19, 0, woodDoorMat, false, openDoorNode);
  box('r1_leaf_rail_t',  dLeafW - stileW * 2, 0.18, 0.045, dLeafW / 2, dLeafH - 0.09, 0, woodDoorMat, false, openDoorNode);
  box('r1_leaf_glass',   dLeafW - stileW * 2, dLeafH - 0.56, 0.018, dLeafW / 2, 0.38 + (dLeafH - 0.56) / 2, 0, glassClear, false, openDoorNode);

  // Dual silver spherical doorknobs on both sides of the open door leaf (media_1794980115799_9ac5734e.png!)
  const knob1 = BABYLON.MeshBuilder.CreateSphere('er_r1_knob_1', { diameter: 0.052 }, scene);
  knob1.parent = openDoorNode;
  knob1.position = new BABYLON.Vector3(dLeafW - 0.08, 0.96, 0.048);
  knob1.material = chromeMat;
  const knob2 = BABYLON.MeshBuilder.CreateSphere('er_r1_knob_2', { diameter: 0.052 }, scene);
  knob2.parent = openDoorNode;
  knob2.position = new BABYLON.Vector3(dLeafW - 0.08, 0.96, -0.048);
  knob2.material = chromeMat;

  // Red & white room sign on upper glass of the open door leaf
  const dtR1Sign = new BABYLON.DynamicTexture('dt_er_r1_sign', { width: 256, height: 140 }, scene, false);
  const r1Ctx = dtR1Sign.getContext();
  r1Ctx.fillStyle = '#ffffff';
  r1Ctx.fillRect(0, 0, 256, 140);
  r1Ctx.fillStyle = '#b91c1c';
  r1Ctx.fillRect(10, 10, 236, 120);
  r1Ctx.fillStyle = '#ffffff';
  r1Ctx.textAlign = 'center';
  r1Ctx.font = 'bold 26px Arial, sans-serif';
  r1Ctx.fillText('CHIEF', 128, 56);
  r1Ctx.fillText('LIBRARIAN', 128, 98);
  dtR1Sign.update();
  plane('r1_leaf_sign', 0.24, 0.13, dLeafW / 2, 1.78, 0.015, 0, makeUnlitSignMat('r1_sign', dtR1Sign), openDoorNode);

  // Wooden wedge doorstop on the tiled floor holding the door open (media_1794980115799_9ac5734e.png!)
  box('r1_doorstop_wedge', 0.12, 0.03, 0.05, -4.96, 0.015, 14.82, woodTrimMat, false);

  // Sub-Room 1 Middle & Left Glass Bays (X = -4.22 -> -2.43, width = 1.79 m = 2 bays of 0.895 m)
  const r1GlassW = X_DIV - r1DoorX2; // 1.79 m
  const r1GlassMidX = (r1DoorX2 + X_DIV) / 2; // -3.325
  box('er_r1_wainscot', r1GlassW, nSillH, 0.10, r1GlassMidX, nSillH / 2, Z_N, woodTrimMat, true);
  box('er_r1_sill_lip', r1GlassW + 0.02, 0.035, 0.13, r1GlassMidX, nSillH, Z_N, woodDoorMat, false);
  // Recessed molding panels on the 2 wainscot bays
  box('er_r1_wain_pnl1', 0.76, 0.22, 0.11, -3.77, nSillH / 2, Z_N, woodDoorMat, false);
  box('er_r1_wain_pnl2', 0.76, 0.22, 0.11, -2.88, nSillH / 2, Z_N, woodDoorMat, false);
  // 2 tall crystal-clear glass window panes (Y = 0.36 -> 2.86m)
  box('er_r1_glass_bays', r1GlassW, nTopY - nSillH, 0.04, r1GlassMidX, nSillH + (nTopY - nSillH) / 2, Z_N, glassClear, true);

  // Vertical dark-brown wooden mullions for Sub-Room 1 (door jambs non-colliding so players glide smoothly into Chief Librarian's Office!)
  for (const mx of [r1DoorX1, r1DoorX2, r1GlassMidX, X_DIV]) {
    const isDoorJamb = (mx === r1DoorX1 || mx === r1DoorX2);
    box(`er_r1_mull_${mx.toFixed(2)}`, 0.085, nTopY, 0.11, mx, nTopY / 2, Z_N, woodTrimMat, !isDoorJamb);
  }

  // ── 4. Complete Authentic Interior of Sub-Room 1 (X = -5.33 -> -2.43, Z = 10.65 -> 15.65) ──
  // (a) Black Leather 2-Seater Waiting Sofa right behind the 2 front glass bays (X = -3.55, Z = 15.08, facing South -Z!)
  const sfX = -3.56;
  const sfZ = 15.08;
  const sfW = 1.24; // along X
  const sfD = 0.68; // along Z
  box('r1_sofa_seat',  sfW, 0.38, sfD, sfX, 0.19, sfZ, leatherBlk, true);
  box('r1_sofa_back',  sfW, 0.44, 0.20, sfX, 0.56, sfZ + sfD / 2 - 0.10, leatherBlk, true);
  box('r1_sofa_arm_l', 0.16, 0.52, sfD, sfX + sfW / 2 - 0.08, 0.26, sfZ, leatherBlk, false);
  box('r1_sofa_arm_r', 0.16, 0.52, sfD, sfX - sfW / 2 + 0.08, 0.26, sfZ, leatherBlk, false);

  // (b) Light-Grey 4-Drawer Vertical Metal Filing Cabinet on East Wall (X = -2.74, Z = 14.32 in media_1794980115799_9ac5734e.png!)
  const fcX = X_DIV - 0.32; // -2.75
  const fcZ = 14.32;
  const fcD = 0.56; // along X
  const fcW = 0.46; // along Z
  const fcH = 1.34;
  box('r1_file_cab_body', fcD, fcH, fcW, fcX, fcH / 2, fcZ, cabGrey, true);
  for (let d = 0; d < 4; d++) {
    const dy = 0.18 + d * 0.32;
    box(`r1_fc_drw_${d}`, 0.015, 0.28, fcW - 0.04, fcX - fcD / 2 - 0.005, dy, fcZ, cabGrey, false);
    box(`r1_fc_hdl_${d}`, 0.025, 0.025, 0.10, fcX - fcD / 2 - 0.015, dy, fcZ, blackMat, false);
    box(`r1_fc_lbl_${d}`, 0.02, 0.035, 0.08,  fcX - fcD / 2 - 0.014, dy + 0.06, fcZ, divMat, false);
  }
  // Small framed certificate & tiny white-potted plant on top of filing cabinet (media_1794980115799_9ac5734e.png!)
  const topCert = box('r1_fc_top_cert', 0.02, 0.24, 0.18, fcX - 0.08, fcH + 0.12, fcZ + 0.10, woodTrimMat, false);
  topCert.rotation.z = -0.18;
  cyl('r1_fc_top_pot', 0.09, 0.07, 0.10, fcX - 0.06, fcH + 0.05, fcZ - 0.12, divMat, false);
  cyl('r1_fc_top_plt', 0.08, 0.04, 0.14, fcX - 0.06, fcH + 0.15, fcZ - 0.12, plantGreen, false);

  // 2 Framed Certificates hanging on the white East wall above the filing cabinet (media_1794980115799_9ac5734e.png!)
  for (const [idx, cz, cy] of [[1, 14.78, 1.78], [2, 14.08, 1.72]]) {
    box(`r1_wall_cert_fr_${idx}`, 0.02, 0.26, 0.32, X_DIV - 0.06, cy, cz, blackMat, false);
    box(`r1_wall_cert_pg_${idx}`, 0.024, 0.22, 0.28, X_DIV - 0.06, cy, cz, divMat, false);
  }

  // (c) Long Warm-Brown Wooden 8-Door Credenza Storage Cabinet along East Wall (X = -2.68, Z = 10.85 -> 13.95)
  const crZMin = 10.82;
  const crZMax = 13.98;
  const crLen  = crZMax - crZMin; // 3.16 m
  const crMidZ = (crZMin + crZMax) / 2; // 12.40
  const crD    = 0.44;
  const crH    = 0.78;
  const crX    = X_DIV - crD / 2 - 0.04; // -2.69

  box('r1_credenza_body', crD, crH - 0.03, crLen, crX, (crH - 0.03) / 2, crMidZ, woodDoorMat, true);
  box('r1_credenza_top',  crD + 0.03, 0.035, crLen + 0.02, crX, crH - 0.015, crMidZ, woodDeskMat, true);
  for (let c = 0; c < 8; c++) {
    const cz = crZMin + (c + 0.5) * (crLen / 8);
    box(`r1_cred_door_${c}`, 0.015, crH - 0.10, crLen / 8 - 0.03, crX - crD / 2 - 0.005, crH / 2, cz, woodDoorMat, false);
    const hOff = (c % 2 === 0) ? 0.12 : -0.12;
    box(`r1_cred_hdl_${c}`, 0.025, 0.11, 0.018, crX - crD / 2 - 0.015, crH * 0.62, cz + hOff, chromeMat, false);
  }

  // (d) Centre Divider Wall (X = -2.43) with 3-Bay Interior Window & 3 Upper Wooden Slatted Louver Grilles (media_1794980115799_9ac5734e.png!)
  // Solid wall segments around the interior window (Z = 11.40 -> 13.50, Y = 0.96 -> 1.98m)
  box('er_div_bot',   0.10, 0.96, 5.00, X_DIV, 0.48, 13.15, divMat, true);
  box('er_div_top',   0.10, CH - 1.98, 5.00, X_DIV, 1.98 + (CH - 1.98) / 2, 13.15, divMat, true);
  box('er_div_north', 0.10, 1.02, 2.15, X_DIV, 1.47, 14.575, divMat, true);
  box('er_div_south', 0.10, 1.02, 0.75, X_DIV, 1.47, 11.025, divMat, true);
  // 3-Bay dark-brown wood-framed window in divider wall (Z = 11.40 -> 13.50)
  box('er_div_win_gls', 0.03, 1.02, 2.10, X_DIV, 1.47, 12.45, glassClear, true);
  box('er_div_win_top', 0.12, 0.06, 2.16, X_DIV, 1.98, 12.45, woodTrimMat, false);
  box('er_div_win_bot', 0.12, 0.06, 2.16, X_DIV, 0.96, 12.45, woodTrimMat, false);
  for (const wz of [11.42, 12.11, 12.80, 13.48]) {
    box(`er_div_win_m_${wz.toFixed(1)}`, 0.12, 1.04, 0.06, X_DIV, 1.47, wz, woodTrimMat, false);
  }
  // 3 Dark-brown slatted wooden ventilation louver grilles high on East wall (Y = 2.48 -> 2.78m in media_1794980115799_9ac5734e.png!)
  for (const lz of [11.75, 13.10, 14.45]) {
    box(`er_div_louver_${lz}`, 0.12, 0.28, 1.12, X_DIV - 0.01, 2.62, lz, woodTrimMat, false);
  }

  // (e) South Observation Window Wall (Z = 10.65) looking into Internet Room + Wall Calendar + Split AC (media_1794980115799_9ac5734e.png!)
  box('er_s_low_wall', totalSpanX, 1.04, 0.12, totalMidX, 0.52, Z_S, divMat, true);
  box('er_s_up_wall',  totalSpanX, CH - 2.14, 0.12, totalMidX, 2.14 + (CH - 2.14) / 2, Z_S, divMat, true);
  box('er_s_win_gls',  totalSpanX, 1.10, 0.04, totalMidX, 1.59, Z_S, glassClear, true);
  box('er_s_win_sill', totalSpanX, 0.06, 0.15, totalMidX, 1.04, Z_S, woodTrimMat, false);
  box('er_s_win_hdr',  totalSpanX, 0.06, 0.15, totalMidX, 2.14, Z_S, woodTrimMat, false);
  for (const sx of [-5.25, -4.32, -3.38, -2.43, -1.48, -0.52, 0.42]) {
    box(`er_s_win_mull_${sx.toFixed(2)}`, 0.07, 1.14, 0.15, sx, 1.59, Z_S, woodTrimMat, false);
  }

  // Hanging White & Blue Wall Calendar on middle pane of South window (X = -3.85, Z = 10.72, Y = 1.74m in media_1794980115799_9ac5734e.png!)
  const dtCal = new BABYLON.DynamicTexture('dt_er_wall_cal', { width: 180, height: 260 }, scene, false);
  const cCtx = dtCal.getContext();
  cCtx.fillStyle = '#ffffff';
  cCtx.fillRect(0, 0, 180, 260);
  cCtx.fillStyle = '#0284c7';
  cCtx.fillRect(0, 0, 180, 56);
  cCtx.fillStyle = '#cbd5e1';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 7; c++) {
      cCtx.fillRect(14 + c * 22, 74 + r * 32, 16, 22);
    }
  }
  dtCal.update();
  plane('er_s_wall_calendar', 0.28, 0.40, -3.85, 1.72, Z_S + 0.035, 0, makeUnlitSignMat('wall_cal', dtCal));

  // White Split-Type Air Conditioner mounted high on South wall (X = -3.85, Z = 10.78, Y = 2.60m in media_1794980115799_9ac5734e.png!)
  box('er_s_split_ac',  0.88, 0.26, 0.20, -3.85, 2.60, Z_S + 0.12, divMat, false);
  box('er_s_ac_louver', 0.78, 0.04, 0.02, -3.85, 2.50, Z_S + 0.22, blackMat, false);

  // (f) Main Warm-Brown Wooden Executive Desk (X = -4.28, Z = 12.88) & West Workstation + Swivel Chair (media_1794980115799_9ac5734e.png!)
  box('r1_exec_desk_body', 1.24, 0.72, 0.64, -4.28, 0.36, 12.88, woodDeskMat, true);
  box('r1_exec_desk_top',  1.30, 0.04, 0.70, -4.28, 0.74, 12.88, woodDeskMat, true);
  // West wall computer credenza & monitor (X = -4.98, Z = 12.35) + black office chair (X = -4.35, Z = 12.35)
  box('r1_west_desk',  0.54, 0.74, 1.15, -4.98, 0.37, 12.35, woodDeskMat, true);
  box('r1_west_mon',   0.04, 0.30, 0.42, -5.05, 0.94, 12.35, blackMat, false);
  box('r1_chair_seat', 0.44, 0.06, 0.44, -4.38, 0.46, 12.32, blackMat, false);
  box('r1_chair_back', 0.10, 0.46, 0.42, -4.18, 0.72, 12.32, blackMat, false);
  cyl('r1_chair_ped',  0.06, 0.06, 0.44, -4.38, 0.22, 12.32, blackMat, false);

  // (g) Interior Ceiling Cornice & Wood-Framed Fluorescent Troffer inside Sub-Room 1 (media_1794980115799_9ac5734e.png!)
  box('r1_cornice_e', 0.06, 0.09, 5.00, X_DIV - 0.04, CH - 0.045, 13.15, woodTrimMat, false);
  box('r1_cornice_s', 2.90, 0.09, 0.06, -3.88,        CH - 0.045, Z_S + 0.04, woodTrimMat, false);
  const r1TrofGlow = mat('r1_trof_glow', 0.98, 0.99, 1.0, { emi: [0.90, 0.92, 0.96] });
  box('r1_trof_frame', 0.42, 0.04, 1.26, -3.95, CH - 0.02, 13.45, woodTrimMat, false);
  box('r1_trof_light', 0.34, 0.02, 1.18, -3.95, CH - 0.035, 13.45, r1TrofGlow, false);

  // Small brown side table & chair in rear-right of Sub-Room 1 (visible through right glass in media_1794980138640_81fe982e.png!)
  box('r1_rear_side_tbl', 0.62, 0.68, 0.46, -3.15, 0.34, 11.15, woodDoorMat, true);
  box('r1_rear_side_ch',  0.42, 0.44, 0.42, -3.72, 0.22, 11.15, blackMat, false);

  // ── 5. Sub-Room 2: "AUDIO-VISUAL ROOM" (X = -2.43 -> 0.47, Z = 10.65 -> 15.65 — media_1794980138640_81fe982e.png!) ──
  // (a) North Partition Wall of Audio-Visual Room (Z = 15.65):
  //     - Right Bay (X = -2.43 -> -1.42): Closed brown wooden glass-panel door with "AUDIO-VISUAL ROOM" sign & left doorknob!
  //     - Left Bay (X = -1.42 -> 0.22): Single wide crystal-clear glass bay above low 0.36m dark-brown wainscot!
  const r2DoorX1   = X_DIV; // -2.43
  const r2DoorX2   = -1.42;
  const r2DoorW    = r2DoorX2 - r2DoorX1; // 1.01 m
  const r2DoorMidX = (r2DoorX1 + r2DoorX2) / 2; // -1.925
  const neColX     = 0.38;
  const r2GlassX1  = r2DoorX2; // -1.42
  const r2GlassX2  = 0.20;
  const r2GlassW   = r2GlassX2 - r2GlassX1; // 1.62 m (single wide unobstructed glass bay!)
  const r2GlassMidX = (r2GlassX1 + r2GlassX2) / 2; // -0.61

  // Upper transom bar & clear transom glass above Audio-Visual Room door
  box('er_r2_door_hdr',  r2DoorW, 0.07, 0.11, r2DoorMidX, nDoorH, Z_N, woodTrimMat, false);
  box('er_r2_trans_gls', r2DoorW, nTopY - nDoorH - 0.06, 0.04, r2DoorMidX, nDoorH + (nTopY - nDoorH) / 2, Z_N, glassClear, false);

  // Push-Open Warm-Brown Wooden Stile-and-Rail Glass-Panel Door (hinged at West jamb X = -2.43, swings smoothly when pushed!)
  const avDoorPivot = new BABYLON.TransformNode('push_door_av_room', scene);
  avDoorPivot.parent = root;
  avDoorPivot.position = new BABYLON.Vector3(r2DoorX1 + 0.02, 0, Z_N);
  const avLeafW = r2DoorW - 0.04; // 0.97 m
  const avMidLX = avLeafW / 2;
  const avPaneW = avLeafW - 0.28;
  box('er_r2_stile_w',  0.14, dLeafH, 0.045, 0.07,            dLeafH / 2, 0, woodDoorMat, false, avDoorPivot);
  box('er_r2_stile_e',  0.14, dLeafH, 0.045, avLeafW - 0.07,  dLeafH / 2, 0, woodDoorMat, false, avDoorPivot);
  box('er_r2_rail_b',   avPaneW, 0.42, 0.045, avMidLX, 0.21,          0, woodDoorMat, false, avDoorPivot);
  box('er_r2_rail_pnl', avPaneW - 0.14, 0.24, 0.055, avMidLX, 0.21,   0, woodTrimMat, false, avDoorPivot);
  box('er_r2_rail_t',   avPaneW, 0.18, 0.045, avMidLX, dLeafH - 0.09, 0, woodDoorMat, false, avDoorPivot);
  box('er_r2_door_gls', avPaneW, dLeafH - 0.60, 0.018, avMidLX, 0.42 + (dLeafH - 0.60) / 2, 0, glassClear, false, avDoorPivot);

  // Silver cylindrical doorknob on left (East) stile of Audio-Visual Room door (swings with leaf!)
  const r2KnobOut = BABYLON.MeshBuilder.CreateSphere('er_r2_knob_out', { diameter: 0.052 }, scene);
  r2KnobOut.parent = avDoorPivot;
  r2KnobOut.position = new BABYLON.Vector3(avLeafW - 0.07, 0.96, 0.048);
  r2KnobOut.material = chromeMat;
  const r2KnobIn = BABYLON.MeshBuilder.CreateSphere('er_r2_knob_in', { diameter: 0.052 }, scene);
  r2KnobIn.parent = avDoorPivot;
  r2KnobIn.position = new BABYLON.Vector3(avLeafW - 0.07, 0.96, -0.048);
  r2KnobIn.material = chromeMat;

  // Red & White "AUDIO-VISUAL ROOM" Sign on upper door glass (moves smoothly with door leaf!)
  const dtAvSign = new BABYLON.DynamicTexture('dt_er_av_sign', { width: 320, height: 140 }, scene, false);
  const avCtx = dtAvSign.getContext();
  avCtx.fillStyle = '#ffffff';
  avCtx.fillRect(0, 0, 320, 140);
  avCtx.fillStyle = '#c94a4a';
  avCtx.fillRect(8, 8, 304, 124);
  avCtx.strokeStyle = '#ffffff';
  avCtx.lineWidth = 4;
  avCtx.strokeRect(14, 14, 292, 112);
  avCtx.fillStyle = '#ffffff';
  avCtx.textAlign = 'center';
  avCtx.font = 'bold 28px Arial, sans-serif';
  avCtx.fillText('AUDIO-VISUAL', 160, 56);
  avCtx.fillText('ROOM', 160, 98);
  dtAvSign.update();
  plane('er_r2_sign', 0.28, 0.13, avMidLX, 1.76, 0.025, Math.PI, makeUnlitSignMat('av_sign', dtAvSign), avDoorPivot);

  registerPushDoor(scene, {
    id: 'audio_visual_room_door',
    pivot: avDoorPivot,
    floor: 0,
    centerX: r2DoorMidX,
    centerZ: Z_N,
    normalX: 0,
    normalZ: -1,
    halfSpan: r2DoorW / 2,
    closedAngle: 0,
    pushPositiveAngle:  1.42, // entering South (-Z) swings local +X leaf inward South (-Z)
    pushNegativeAngle: -1.42, // exiting North (+Z) swings local +X leaf outward North (+Z)
  });

  // Wide Left Glass Bay (X = -1.42 -> 0.20) with low 0.36m dark-brown wainscot & recessed panel
  box('er_r2_wainscot',   r2GlassW, nSillH, 0.10, r2GlassMidX, nSillH / 2, Z_N, woodTrimMat, true);
  box('er_r2_sill_lip',   r2GlassW + 0.02, 0.035, 0.13, r2GlassMidX, nSillH, Z_N, woodDoorMat, false);
  box('er_r2_wain_pnl',   r2GlassW - 0.18, 0.22, 0.11, r2GlassMidX, nSillH / 2, Z_N, woodDoorMat, false);
  box('er_r2_glass_bays', r2GlassW, nTopY - nSillH, 0.04, r2GlassMidX, nSillH + (nTopY - nSillH) / 2, Z_N, glassClear, true);

  for (const mx of [r2DoorX2, r2GlassX2]) {
    box(`er_r2_mull_${mx.toFixed(2)}`, 0.085, nTopY, 0.11, mx, nTopY / 2, Z_N, woodTrimMat, mx !== r2DoorX2);
  }

  // (b) North-East White Structural Corner Pilaster (X = 0.38, Z = 15.65), Beige Wall Switches & Ceiling CCTV (media_1794980146804_20eef396.png right!)
  box('er_ne_corner_pillar', 0.36, CH, 0.34, neColX, CH / 2, Z_N, divMat, true);
  box('er_ne_pillar_crown',  0.44, 0.10, 0.42, neColX, CH - 0.05, Z_N, woodTrimMat, false);
  box('er_ne_pillar_base',   0.40, 0.09, 0.38, neColX, 0.045, Z_N, woodTrimMat, false);

  // Two beige electrical wall switch plates & vertical conduit pipes on NE pilaster (media_1794980146804_20eef396.png!)
  const switchBeige = mat('switch_beige', 0.86, 0.82, 0.70, { spec: 0.25, power: 24 });
  box('er_ne_switch_1', 0.075, 0.12, 0.03, neColX + 0.04, 1.68, Z_N + 0.175, switchBeige, false);
  box('er_ne_switch_2', 0.075, 0.12, 0.03, neColX + 0.12, 1.68, Z_N + 0.175, switchBeige, false);
  cyl('er_ne_cond_1',   0.02, 0.02, 1.40, neColX + 0.06, 2.42, Z_N + 0.172, divMat, false);
  cyl('er_ne_cond_2',   0.02, 0.02, 1.40, neColX + 0.11, 2.42, Z_N + 0.172, divMat, false);

  // White bullet/dome CCTV camera mounted on ceiling in front of NE pilaster (media_1794980146804_20eef396.png top-right!)
  box('er_ne_cctv_box', 0.11, 0.05, 0.11, 0.68, CH - 0.025, 16.08, divMat, false);
  const neCctvCam = cyl('er_ne_cctv_body', 0.075, 0.085, 0.14, 0.68, CH - 0.09, 16.08, divMat, false);
  neCctvCam.rotation.x = 0.45;
  const neCctvLens = BABYLON.MeshBuilder.CreateSphere('er_ne_cctv_lens', { diameter: 0.065 }, scene);
  neCctvLens.parent = root;
  neCctvLens.position = new BABYLON.Vector3(0.68, CH - 0.13, 16.12);
  neCctvLens.material = blackMat;

  // (c) Solid White East Wall of Audio-Visual Room (X = 0.42, Z = 10.65 -> 15.65) with 3-Bay Framed Interior Window
  box('er_av_e_bot',   0.10, 1.04, 5.00, 0.42, 0.52, 13.15, divMat, true);
  box('er_av_e_top',   0.10, CH - 2.06, 5.00, 0.42, 2.06 + (CH - 2.06) / 2, 13.15, divMat, true);
  box('er_av_e_north', 0.10, 1.02, 1.15, 0.42, 1.55, 15.075, divMat, true);
  box('er_av_e_south', 0.10, 1.02, 1.55, 0.42, 1.55, 11.425, divMat, true);
  box('er_av_e_win_g', 0.03, 1.02, 2.30, 0.42, 1.55, 13.35, glassClear, true);
  box('er_av_e_win_t', 0.12, 0.06, 2.36, 0.42, 2.06, 13.35, woodTrimMat, false);
  box('er_av_e_win_b', 0.12, 0.06, 2.36, 0.42, 1.04, 13.35, woodTrimMat, false);
  for (const wz of [12.22, 12.97, 13.73, 14.48]) {
    box(`er_av_e_win_m_${wz.toFixed(1)}`, 0.12, 1.04, 0.06, 0.42, 1.55, wz, woodTrimMat, false);
  }

  // (d) Interior Furniture & Display Cases inside Audio-Visual Room (media_1794980138640_81fe982e.png!)
  // 2 Glass-Top Wooden Museum/Artifact Display Cases along the East wall (X = 0.04, Z = 13.55 -> 14.85 & Z = 12.15 -> 13.45)
  const displayCaseTopMat = mat('av_case_top', 0.84, 0.80, 0.68, { spec: 0.45, power: 40 });
  for (const [idx, cz] of [[1, 14.20], [2, 12.80]]) {
    box(`av_disp_case_body_${idx}`, 0.54, 0.86, 1.26, 0.04, 0.43, cz, woodDeskMat, true);
    box(`av_disp_case_top_${idx}`,  0.56, 0.08, 1.28, 0.04, 0.90, cz, displayCaseTopMat, true);
    box(`av_disp_case_frm_${idx}`,  0.58, 0.04, 1.30, 0.04, 0.92, cz, woodTrimMat, false);
  }

  // Tall Warm-Brown Wooden Cabinet in Rear-Left Corner (X = 0.05, Z = 11.35) + White Notice Sheet & Wall Fan
  box('av_rear_tall_cab', 0.52, 1.82, 0.68, 0.05, 0.91, 11.35, woodDoorMat, true);
  plane('av_rear_cab_sheet', 0.22, 0.28, -0.22, 1.52, 11.52, Math.PI / 2, divMat);
  cyl('av_rear_fan_cage', 0.36, 0.36, 0.12, 0.05, 2.06, 11.20, divMat, false);

  // 4-Shelf Dark-Brown Wooden Audio-Visual Bookcase against South Back Wall (Z = 10.92, X = -0.82) + Terrestrial Globe
  const avBcW = 1.28;
  const avBcH = 1.98;
  const avBcX = -0.82;
  const avBcZ = Z_S + 0.24; // 10.89
  box('av_back_bc_body', avBcW, avBcH, 0.34, avBcX, avBcH / 2, avBcZ, woodTrimMat, true);
  for (const sy of [0.46, 0.92, 1.38, 1.84]) {
    box(`av_back_bc_sh_${sy}`, avBcW - 0.06, 0.03, 0.32, avBcX, sy, avBcZ + 0.02, woodDoorMat, false);
    for (let b = 0; b < 8; b++) {
      const bx = avBcX - avBcW / 2 + 0.10 + b * 0.14;
      box(`av_back_bk_${sy}_${b}`, 0.09, 0.26, 0.24, bx, sy + 0.14, avBcZ + 0.02, (b % 2 === 0) ? divMat : woodDoorMat, false);
    }
  }
  // Terrestrial Globe in front of bookcase (X = -0.46, Z = 11.32, Y = 1.12m in media_1794980138640_81fe982e.png!)
  const avGlobe = BABYLON.MeshBuilder.CreateSphere('er_av_globe', { diameter: 0.26 }, scene);
  avGlobe.parent = root;
  avGlobe.position = new BABYLON.Vector3(-0.46, 1.14, 11.32);
  avGlobe.material = mat('av_globe_mat', 0.56, 0.68, 0.64, { spec: 0.4, power: 32 });

  // Center Dark-Brown Wooden Audio-Visual Conference Table (X = -1.18, Z = 12.55) with Yellow Mat & Black Chairs
  box('av_work_tbl_body', 0.86, 0.72, 1.88, -1.18, 0.36, 12.55, woodDeskMat, true);
  box('av_work_tbl_top',  0.92, 0.04, 1.94, -1.18, 0.74, 12.55, woodDeskMat, true);
  box('av_work_tbl_mat',  0.58, 0.01, 0.44, -1.18, 0.765, 11.88, displayCaseTopMat, false);
  for (const cz of [12.05, 12.65, 13.25]) {
    box(`av_ch_seat_${cz}`, 0.42, 0.04, 0.40, -0.62, 0.44, cz, blackMat, false);
    box(`av_ch_back_${cz}`, 0.04, 0.38, 0.38, -0.44, 0.64, cz, blackMat, false);
  }

  // (e) Audio-Visual Room Ceiling Cornice Tray, 2 Fluorescent Troffers & Orbit Fan (media_1794980138640_81fe982e.png!)
  box('av_cornice_w', 0.06, 0.09, 5.00, X_DIV + 0.04, CH - 0.045, 13.15, woodTrimMat, false);
  box('av_cornice_e', 0.06, 0.09, 5.00, 0.36,         CH - 0.045, 13.15, woodTrimMat, false);
  box('av_cornice_s', 2.80, 0.09, 0.06, -1.00,        CH - 0.045, Z_S + 0.04, woodTrimMat, false);
  for (const tz of [14.15, 11.85]) {
    box(`av_trof_fr_${tz}`, 0.36, 0.04, 1.18, -1.05, CH - 0.02, tz, woodTrimMat, false);
    box(`av_trof_lt_${tz}`, 0.28, 0.02, 1.10, -1.05, CH - 0.035, tz, r1TrofGlow, false);
  }
  cyl('av_ceil_fan_rod',  0.025, 0.025, 0.24, -1.38, CH - 0.12, 12.95, divMat, false);
  cyl('av_ceil_fan_cage', 0.42, 0.38, 0.12, -1.38, CH - 0.26, 12.95, chromeMat, false);
}
