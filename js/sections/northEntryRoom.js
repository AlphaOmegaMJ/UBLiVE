/**
 * northEntryRoom.js — Authentic UB LRC Bag Depository ("DEPOSITORY") & North Staircase Alcove.
 *
 * Faithfully reproduces the second entrance walkthrough video (media_1794977885573_c5638aff.mp4, 00:00–00:05)
 * with clean architectural environment & cabinetry (zero student bags/clutter):
 * 1. Full-height bright off-white interior West wall liner (X = -17.28, Z = 17.20 -> 24.25) with
 *    continuous dark-brown wooden ceiling cornice molding (eliminating the brown exterior wall bleed).
 * 2. Front Curved Warm-Brown Wooden Baggage Counter (Z = 17.40 -> 19.35, X = -16.85 -> -14.55)
 *    + 4-tier open wooden cubby shelf against the West wall (X = -17.06, Z = 17.45 -> 19.25).
 * 3. Tall (1.88m) Warm-Brown Wooden Privacy Partition Wall at Z = 19.35 with white reminder sheet
 *    mounted cleanly on its flat face and white electrical breaker box high on the West wall.
 * 4. Suspended "DEPOSITORY" white/red ceiling sign, recessed fluorescent troffer, and ceiling orbit fan.
 * 5. Long Straight Warm-Brown Wooden Bag Depository Counter (X = -14.58, Z = 20.05 -> 24.18)
 *    with recessed vertical panel bays and overhanging varnished countertop.
 * 6. L-Shaped 5-Tier Wooden Bag Cubby Shelving Units along the West wall (X = -17.04, Z = 19.50 -> 23.95)
 *    and North back wall (Z = 23.95, X = -17.04 -> -14.65).
 * 7. Solid White North End Wall & Pilaster Column (Z = 24.25) with mounted Red Fire Extinguisher.
 * 8. North Staircase Ceiling Soffit with bold red "EXIT" sign, dual white CCTV cameras, round black
 *    plastic trash bin at the foot of the stairs (X = -13.22, Z = 25.38), and NW Room brown wooden
 *    door with silver doorknob & black floor doormat (X = -14.58, Z = 26.61).
 */

import { CH, X_W_WALL, X_E_ENTRY, X_W_MID, Z_N_WALL } from '../layout/anchors.js';
import { createWall } from '../layout/walls.js';
import { registerPushDoor } from '../systems/doorSystem.js?v=12.43';

export function buildNorthEntryRoom(scene, parent) {
  const root = new BABYLON.TransformNode('depository_north_root', scene);
  root.parent = parent;

  const x_w = X_W_WALL;  // -17.33
  const x_e = X_E_ENTRY; // -14.58

  // ── Material Helpers ────────────────────────────────────────────────────────
  const mat = (name, r, g, b, { spec = 0.12, power = 24, emi = null } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_dep_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    return m;
  };

  const makeUnlitSignMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_unlit_dep_' + name, scene);
    m.diffuseTexture  = dt;
    m.emissiveTexture = dt;
    m.emissiveColor   = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  const woodCounter = mat('wood_counter', 0.58, 0.35, 0.18, { spec: 0.24, power: 32, emi: [0.05, 0.03, 0.01] }); // Warm honey-brown varnished wood
  const woodDark    = mat('wood_dark',    0.38, 0.19, 0.09, { spec: 0.20, power: 28, emi: [0.03, 0.015, 0.008] }); // Dark mahogany cubby shelves & trim
  const woodTrim    = mat('wood_trim',    0.28, 0.13, 0.06, { spec: 0.18, power: 24 });
  const wallWhite   = mat('wall_white',   0.95, 0.95, 0.94, { spec: 0.06, power: 16, emi: [0.16, 0.16, 0.15] }); // Bright interior off-white plaster
  const blackMat    = mat('black',        0.10, 0.11, 0.13, { spec: 0.30, power: 32 });
  const darkGreyMat = mat('dark_grey',    0.22, 0.24, 0.26, { spec: 0.12, power: 16 });
  const chromeMat   = mat('chrome',       0.82, 0.84, 0.88, { spec: 0.92, power: 64 });
  const fireRed     = mat('fire_red',     0.82, 0.12, 0.14, { spec: 0.45, power: 36, emi: [0.10, 0.01, 0.01] });

  const box = (name, w, h, d, cx, cy, cz, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('dep_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, cx, cy, cz, m, coll = false, par = root, tess = 20) => {
    const c = BABYLON.MeshBuilder.CreateCylinder('dep_' + name, {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess,
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(cx, cy, cz);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  const plane = (name, w, h, cx, cy, cz, rotY, m, par = root) => {
    const p = BABYLON.MeshBuilder.CreatePlane('dep_' + name, { width: w, height: h }, scene);
    p.parent = par;
    p.position = new BABYLON.Vector3(cx, cy, cz);
    p.rotation.y = rotY;
    p.material = m;
    return p;
  };

  // ── 1. Bright Off-White Interior West Wall Liner & Ceiling Cornice (Z = 17.18 -> 24.25) ──
  // Covers the brown exterior facade wall on the inside so the Depository wall is crisp white plaster!
  const wLinerLen  = 24.25 - 17.18; // 7.07 m
  const wLinerMidZ = (24.25 + 17.18) / 2; // 20.715
  box('west_interior_liner',   0.06, CH, wLinerLen, x_w + 0.03, CH / 2, wLinerMidZ, wallWhite, false);
  box('west_interior_cornice', 0.09, 0.09, wLinerLen, x_w + 0.06, CH - 0.045, wLinerMidZ, woodTrim, false);
  box('west_interior_base',    0.07, 0.08, wLinerLen, x_w + 0.05, 0.04, wLinerMidZ, woodTrim, false);

  // ── 2. Front Curved Wooden Baggage Counter (Video 00:00–00:01, Z = 17.45 -> 19.35) ──
  const cH = 0.94;
  const arcCenterX = -16.25;
  const arcCenterZ = 19.25;
  const arcRadius  = 1.62;
  const segs       = 8;

  for (let s = 0; s < segs; s++) {
    const a1 = -Math.PI / 2 + (s / segs) * (Math.PI / 2);
    const a2 = -Math.PI / 2 + ((s + 1) / segs) * (Math.PI / 2);
    const aMid = (a1 + a2) / 2;
    const sx = arcCenterX + Math.cos(aMid) * arcRadius;
    const sz = arcCenterZ + Math.sin(aMid) * arcRadius;
    const segLen = 2 * arcRadius * Math.sin((a2 - a1) / 2) + 0.04;

    const segBody = box(`curved_cnt_body_${s}`, 0.40, cH - 0.04, segLen, sx, (cH - 0.04) / 2, sz, woodCounter, true);
    segBody.rotation.y = -aMid;

    const segTop = box(`curved_cnt_top_${s}`, 0.48, 0.04, segLen + 0.04, sx, cH - 0.02, sz, woodCounter, true);
    segTop.rotation.y = -aMid;

    const segKick = box(`curved_cnt_kick_${s}`, 0.36, 0.08, segLen, sx, 0.04, sz, woodDark, false);
    segKick.rotation.y = -aMid;
  }

  // Left straight return of curved counter meeting West wall + short wooden leg post (Video 00:00)
  box('curved_cnt_west_ext', 0.95, cH - 0.04, 0.40, -16.72, (cH - 0.04) / 2, 17.63, woodCounter, true);
  box('curved_cnt_west_top', 1.00, 0.04, 0.48, -16.72, cH - 0.02, 17.63, woodCounter, true);
  cyl('curved_cnt_leg_post', 0.09, 0.09, 0.22, -16.75, 0.11, 17.44, woodCounter, false);

  // 4-Tier Open Wooden Bag Cubby Shelf behind curved counter on West Wall (Video 00:00)
  const fcX = x_w + 0.25; // -17.08
  const fcZ = 18.42;
  const fcL = 1.56;
  const fcH = 1.88;
  box('front_cubby_back', 0.02, fcH, fcL, x_w + 0.07, fcH / 2, fcZ, woodDark, false);
  for (const cz of [fcZ - fcL / 2 + 0.02, fcZ - fcL / 6, fcZ + fcL / 6, fcZ + fcL / 2 - 0.02]) {
    box(`front_cubby_v_${cz.toFixed(2)}`, 0.36, fcH, 0.03, fcX, fcH / 2, cz, woodDark, false);
  }
  [0.12, 0.56, 1.00, 1.44, 1.86].forEach((sy, sIdx) => {
    box(`front_cubby_h_${sIdx}`, 0.36, 0.03, fcL, fcX, sy, fcZ, woodDark, false);
  });

  // ── 3. Tall Wooden Privacy Partition Wall at Z = 19.35 (Video 00:00–00:02) ──
  const partZ = 19.35;
  const partW = 2.74; // X = -17.26 -> -14.52
  const partX = (x_w + x_e) / 2 + 0.06; // -15.895
  const partH = 1.88;

  box('tall_wood_partition',     partW, partH, 0.08, partX, partH / 2, partZ, woodCounter, true);
  box('tall_wood_partition_cap', partW + 0.04, 0.04, 0.11, partX, partH, partZ, woodDark, false);
  box('tall_wood_partition_end', 0.10, partH + 0.02, 0.12, x_e + 0.02, partH / 2, partZ, woodDark, true);

  // White Reminder Poster mounted flat on the South face of the tall wooden partition near its right edge (never clipping!)
  const dtDepRem = new BABYLON.DynamicTexture('dt_dep_reminder', { width: 256, height: 340 }, scene, false);
  const drCtx = dtDepRem.getContext();
  drCtx.fillStyle = '#ffffff';
  drCtx.fillRect(0, 0, 256, 340);
  drCtx.strokeStyle = '#cbd5e1';
  drCtx.lineWidth = 6;
  drCtx.strokeRect(8, 8, 240, 324);
  drCtx.fillStyle = '#1e293b';
  drCtx.font = 'bold 20px Arial, sans-serif';
  drCtx.textAlign = 'center';
  drCtx.fillText('DEPOSITORY', 128, 44);
  drCtx.fillText('GUIDELINES', 128, 70);
  for (let i = 0; i < 8; i++) {
    drCtx.fillRect(28, 102 + i * 24, 200, 5);
  }
  dtDepRem.update();
  plane('dep_part_reminder_sheet', 0.28, 0.38, x_e - 0.24, 1.38, partZ - 0.046, 0, makeUnlitSignMat('dep_rem', dtDepRem));

  // White electrical breaker box high on West wall + two wall-mounted black cabinets on top of West cubby shelf (X = -17.04)
  box('west_elec_breaker', 0.08, 0.24, 0.18, x_w + 0.09, 2.52, 19.02, wallWhite, false);
  box('west_wall_cab_1',   0.34, 0.38, 0.42, x_w + 0.24, 2.24, 19.85, blackMat, false);
  box('west_wall_cab_2',   0.34, 0.38, 0.42, x_w + 0.24, 2.24, 20.42, blackMat, false);

  // ── 4. Suspended "DEPOSITORY" Ceiling Sign, Fluorescent Light & Orbit Fan (Video 00:02–00:03) ──
  const depSignX = -13.55;
  const depSignZ = 20.90;
  const depSignY = 2.74;
  const dtDepSign = new BABYLON.DynamicTexture('dt_dep_hang_sign', { width: 512, height: 160 }, scene, false);
  const dsCtx = dtDepSign.getContext();
  dsCtx.fillStyle = '#ffffff';
  dsCtx.fillRect(0, 0, 512, 160);
  dsCtx.strokeStyle = '#b91c1c';
  dsCtx.lineWidth = 8;
  dsCtx.strokeRect(6, 6, 500, 148);
  dsCtx.fillStyle = '#b91c1c';
  dsCtx.font = '900 68px "Arial Narrow", Arial, sans-serif';
  dsCtx.textAlign = 'center';
  dsCtx.textBaseline = 'middle';
  dsCtx.fillText('DEPOSITORY', 256, 84);
  dtDepSign.update();
  const depSignMat = makeUnlitSignMat('dep_hang', dtDepSign);
  box('dep_hang_board', 0.02, 0.18, 0.56, depSignX, depSignY, depSignZ, wallWhite, false);
  plane('dep_hang_face_e', 0.54, 0.16, depSignX + 0.012, depSignY, depSignZ, -Math.PI / 2, depSignMat);
  plane('dep_hang_face_w', 0.54, 0.16, depSignX - 0.012, depSignY, depSignZ,  Math.PI / 2, depSignMat);
  cyl('dep_wire_1', 0.006, 0.006, 0.42, depSignX, depSignY + 0.24, depSignZ - 0.22, chromeMat, false);
  cyl('dep_wire_2', 0.006, 0.006, 0.42, depSignX, depSignY + 0.24, depSignZ + 0.22, chromeMat, false);

  // Ceiling Orbit Fan beside DEPOSITORY sign (Video 00:02–00:03)
  cyl('dep_fan_mount', 0.14, 0.14, 0.05, -12.65, CH - 0.025, 21.35, wallWhite, false);
  cyl('dep_fan_rod',   0.025, 0.025, 0.22, -12.65, CH - 0.14, 21.35, wallWhite, false);
  cyl('dep_fan_cage',  0.42, 0.38, 0.14, -12.65, CH - 0.28, 21.35, chromeMat, false);

  // ── 5. Long Straight Warm-Brown Wooden Depository Counter (Video 00:02–00:04, Z = 20.05 -> 24.18) ──
  const mcZMin = 20.05; // Leaves 0.65m staff opening between Z = 19.40 and 20.05!
  const mcZMax = 24.18;
  const mcLen  = mcZMax - mcZMin; // 4.13 m
  const mcMidZ = (mcZMin + mcZMax) / 2; // 22.115
  const mcX    = x_e; // -14.58
  const mcD    = 0.44;
  const mcH    = 0.94;

  box('main_dep_cnt_body', mcD, mcH - 0.04, mcLen, mcX, (mcH - 0.04) / 2, mcMidZ, woodCounter, true);
  box('main_dep_cnt_top',  mcD + 0.08, 0.04, mcLen + 0.06, mcX, mcH - 0.02, mcMidZ, woodCounter, true);
  box('main_dep_cnt_kick', mcD - 0.04, 0.08, mcLen, mcX, 0.04, mcMidZ, woodDark, false);

  // Vertical wooden panel stiles along front of Depository Counter
  for (let b = 0; b <= 5; b++) {
    const bz = mcZMin + b * (mcLen / 5);
    box(`main_dep_stile_${b}`, 0.03, mcH - 0.04, 0.06, mcX + mcD / 2 + 0.01, (mcH - 0.04) / 2, bz, woodDark, false);
  }

  // ── 6. Interior L-Shaped 5-Tier Wooden Bag Cubby Shelving Units (Video 00:02–00:04) ──
  // (a) West Wall 5-Tier × 6-Bay Cubby Unit (X = -17.04, Z = 19.55 -> 23.85)
  const wcX    = x_w + 0.28; // -17.05
  const wcZMin = 19.55;
  const wcZMax = 23.85;
  const wcLen  = wcZMax - wcZMin; // 4.30 m
  const wcMidZ = (wcZMin + wcZMax) / 2;
  const wcH    = 2.02;

  box('west_cubby_back', 0.02, wcH, wcLen, x_w + 0.07, wcH / 2, wcMidZ, woodDark, false);
  for (let c = 0; c <= 6; c++) {
    const cz = wcZMin + c * (wcLen / 6);
    box(`west_cubby_v_${c}`, 0.40, wcH, 0.03, wcX, wcH / 2, cz, woodDark, false);
  }
  [0.12, 0.50, 0.88, 1.26, 1.64, 2.00].forEach((sy, sIdx) => {
    box(`west_cubby_h_${sIdx}`, 0.40, 0.03, wcLen, wcX, sy, wcMidZ, woodDark, false);
  });

  // (b) North Back Wall 5-Tier × 4-Bay Cubby Unit (Z = 23.95, X = -16.85 -> -14.65, Video 00:03–00:04)
  const ncZ    = 23.95;
  const ncXMin = -16.85;
  const ncXMax = -14.65;
  const ncW    = ncXMax - ncXMin; // 2.20 m
  const ncMidX = (ncXMin + ncXMax) / 2;

  box('north_cubby_back', ncW, wcH, 0.02, ncMidX, wcH / 2, ncZ + 0.19, woodDark, false);
  for (let c = 0; c <= 4; c++) {
    const cx = ncXMin + c * (ncW / 4);
    box(`north_cubby_v_${c}`, 0.03, wcH, 0.38, cx, wcH / 2, ncZ, woodDark, false);
  }
  [0.12, 0.50, 0.88, 1.26, 1.64, 2.00].forEach((sy, sIdx) => {
    box(`north_cubby_h_${sIdx}`, ncW, 0.03, 0.38, ncMidX, sy, ncZ, woodDark, false);
  });

  // ── 7. Solid White North End Wall of Depository & Red Fire Extinguisher (Video 00:04, Z = 24.25) ──
  const depEndZ = 24.25;
  createWall(scene, root, 'dep_north_solid_wall', 2.95, CH, 0.22,
    new BABYLON.Vector3((x_w + x_e) / 2 + 0.06, CH / 2, depEndZ), wallWhite);

  // White structural corner pilaster at X = -14.54, Z = 24.25 with brown crown & baseboard
  const pilX = x_e + 0.04; // -14.54
  box('dep_ne_pillar',       0.38, CH, 0.38, pilX, CH / 2, depEndZ, wallWhite, true);
  box('dep_ne_pillar_crown', 0.44, 0.10, 0.44, pilX, CH - 0.05, depEndZ, woodTrim, false);
  box('dep_ne_pillar_base',  0.42, 0.08, 0.42, pilX, 0.04, depEndZ, woodTrim, false);

  // Red Fire Extinguisher & Sign mounted on East face of Corner Pillar (Video 00:04!)
  const feX = pilX + 0.20;
  const feZ = depEndZ;
  plane('fire_ext_sign', 0.14, 0.32, feX, 1.56, feZ, -Math.PI / 2, fireRed);
  cyl('fire_ext_tank',   0.13, 0.13, 0.42, feX + 0.06, 1.42, feZ, fireRed, false);
  const feDome = BABYLON.MeshBuilder.CreateSphere('dep_fire_ext_top', { diameter: 0.13 }, scene);
  feDome.parent = root;
  feDome.position = new BABYLON.Vector3(feX + 0.06, 1.63, feZ);
  feDome.material = fireRed;
  cyl('fire_ext_valve',  0.04, 0.04, 0.08, feX + 0.06, 1.69, feZ, chromeMat, false);
  cyl('fire_ext_hose',   0.02, 0.02, 0.32, feX + 0.06, 1.50, feZ + 0.075, blackMat, false);

  // ── 8. North Staircase Ceiling Soffit ("EXIT" + Dual CCTV Cameras), Black Trash Bin & NW Room Door (Video 00:04–00:05) ──
  const nSoffitZ = 25.05;
  const nSoffitW = 3.25; // spans X = -14.58 -> -11.33
  const nSoffitX = (x_e + X_W_MID) / 2; // -12.955
  box('n_stair_soffit',      nSoffitW, 0.42, 0.22, nSoffitX, CH - 0.21, nSoffitZ, wallWhite, false);
  box('n_stair_soffit_trim', nSoffitW, 0.06, 0.26, nSoffitX, CH - 0.03, nSoffitZ, woodTrim, false);

  // Red "EXIT" Text on South Face of North Staircase Soffit Beam (Video 00:05!)
  const dtStairExit = new BABYLON.DynamicTexture('dt_dep_stair_exit', { width: 384, height: 128 }, scene, false);
  const sxCtx = dtStairExit.getContext();
  sxCtx.fillStyle = '#f2f2f0';
  sxCtx.fillRect(0, 0, 384, 128);
  sxCtx.fillStyle = '#991b1b';
  sxCtx.font = '900 64px "Arial Black", Arial, sans-serif';
  sxCtx.textAlign = 'center';
  sxCtx.textBaseline = 'middle';
  sxCtx.fillText('EXIT', 192, 68);
  dtStairExit.update();
  plane('n_stair_exit_sign', 0.48, 0.16, -12.18, CH - 0.26, nSoffitZ - 0.115, 0, makeUnlitSignMat('stair_exit', dtStairExit));

  // Dual White CCTV Cameras mounted at the right corner of the EXIT Soffit Beam (Video 00:05!)
  cyl('n_stair_cctv1_body', 0.08, 0.09, 0.14, -11.55, CH - 0.18, nSoffitZ - 0.14, wallWhite, false);
  const cctvLens1 = BABYLON.MeshBuilder.CreateSphere('dep_n_cctv1_lens', { diameter: 0.065 }, scene);
  cctvLens1.parent = root;
  cctvLens1.position = new BABYLON.Vector3(-11.55, CH - 0.22, nSoffitZ - 0.18);
  cctvLens1.material = blackMat;

  cyl('n_stair_cctv2_body', 0.08, 0.09, 0.12, -11.42, CH - 0.34, nSoffitZ + 0.18, wallWhite, false);
  const cctvLens2 = BABYLON.MeshBuilder.CreateSphere('dep_n_cctv2_lens', { diameter: 0.065 }, scene);
  cctvLens2.parent = root;
  cctvLens2.position = new BABYLON.Vector3(-11.42, CH - 0.36, nSoffitZ + 0.14);
  cctvLens2.material = blackMat;

  // Round Black Plastic Trash Bin at the foot of the North Staircase Balustrade (Video 00:04–00:05!)
  const nBinX = -13.22;
  const nBinZ = 25.38;
  cyl('n_stair_trash_body', 0.34, 0.26, 0.48, nBinX, 0.24, nBinZ, blackMat, true);
  cyl('n_stair_trash_rim',  0.37, 0.35, 0.04, nBinX, 0.48, nBinZ, blackMat, false);

  // North Alcove Cornice, Baseboard, Black Doormat & NW Room Brown Wooden Door (Video 00:04–00:05!)
  box('n_alcove_cornice_n', 1.70, 0.08, 0.06, -13.75, CH - 0.04, Z_N_WALL - 0.12, woodTrim, false);
  box('n_alcove_base_n',    1.70, 0.08, 0.04, -13.75, 0.04,      Z_N_WALL - 0.12, woodTrim, false);
  box('n_alcove_cornice_w', 0.06, 0.08, 4.60, x_e + 0.12, CH - 0.04, 26.60, woodTrim, false);
  box('n_alcove_base_w',    0.04, 0.08, 4.60, x_e + 0.12, 0.04,      26.60, woodTrim, false);

  // Dark-grey/black rectangular doormat right in front of NW Room doorway (Video 00:04–00:05)
  const nwDoorZ = 26.61;
  box('nw_room_doormat', 0.42, 0.012, 0.62, x_e + 0.42, 0.008, nwDoorZ, darkGreyMat, false);

  // Brown wooden door jambs, header, and push-open wooden door leaf with dual silver doorknobs
  box('nw_door_jamb_s', 0.16, 2.15, 0.07, x_e, 1.075, nwDoorZ - 0.52, woodDark, false);
  box('nw_door_jamb_n', 0.16, 2.15, 0.07, x_e, 1.075, nwDoorZ + 0.52, woodDark, false);
  box('nw_door_hdr',    0.16, 0.08, 1.12, x_e, 2.16,  nwDoorZ,        woodDark, false);

  const nwLeafW = 0.98;
  const nwDoorPivot = new BABYLON.TransformNode('push_door_nw_room', scene);
  nwDoorPivot.parent = root;
  nwDoorPivot.position = new BABYLON.Vector3(x_e, 0, nwDoorZ - nwLeafW / 2);
  box('nw_door_leaf', 0.05, 2.12, nwLeafW, 0, 1.06, nwLeafW / 2, woodCounter, false, nwDoorPivot);
  for (const [kName, kx] of [['dep_nw_door_knob', 0.05], ['dep_nw_door_knob_in', -0.05]]) {
    const nwKnob = BABYLON.MeshBuilder.CreateSphere(kName, { diameter: 0.052 }, scene);
    nwKnob.parent = nwDoorPivot;
    nwKnob.position = new BABYLON.Vector3(kx, 0.98, nwLeafW - 0.13);
    nwKnob.material = chromeMat;
  }

  registerPushDoor(scene, {
    id: 'nw_room_door',
    pivot: nwDoorPivot,
    floor: 0,
    centerX: x_e,
    centerZ: nwDoorZ,
    normalX: -1,
    normalZ: 0,
    halfSpan: nwLeafW / 2,
    closedAngle: 0,
    pushPositiveAngle: -1.42, // entering West (-X) swings local +Z leaf inward West (-X)
    pushNegativeAngle:  1.42, // exiting East (+X) swings local +Z leaf outward East (+X)
  });
}
