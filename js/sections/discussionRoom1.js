/**
 * discussionRoom1.js — Authentic UB LRC Discussion Room 1 (South-West of Main Entrance).
 *
 * Faithfully reproduces the entrance walkthrough video (00:08–00:10):
 * - Low dark-brown wooden wainscot (0.34m) with rectangular wooden mullions & upper glass transom
 * - 3 tall clear glass bays on the East wall (Z = 9.00 -> 13.20)
 * - Right-hand (North end, Z = 13.20 -> 14.28) brown wooden stile-and-rail glass-panel door
 *   with silver cylindrical doorknob and red/white "DISCUSSION ROOM 1" sign on the upper glass
 * - Interior long light-grey modular conference table surrounded by 8 grey plastic monobloc chairs
 * - Interior white structural pillar with brown crown molding, blue/white NOTICE sign,
 *   high-mounted beige wall AC unit on the South wall, and recessed fluorescent ceiling troffer
 */

import { CH, X_W_WALL, X_E_ENTRY } from '../layout/anchors.js';
import { C, mkMat, createWall } from '../layout/walls.js';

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

  const woodDark   = mat('wood_dark',   0.38, 0.20, 0.10, { spec: 0.22, power: 32 }); // Dark mahogany frame
  const woodDoor   = mat('wood_door',   0.48, 0.26, 0.13, { spec: 0.25, power: 32 }); // Warm brown wooden door
  const woodTrim   = mat('wood_trim',   0.30, 0.14, 0.07, { spec: 0.18, power: 24 });
  const glassMat   = mat('glass',       0.88, 0.94, 0.98, { spec: 0.90, power: 64, alpha: 0.18 });
  const wallWhite  = mat('wall_white',  0.95, 0.95, 0.94, { spec: 0.06, power: 16, emi: [0.16, 0.16, 0.15] });
  const tableGrey  = mat('table_grey',  0.76, 0.78, 0.80, { spec: 0.35, power: 40 });
  const chairGrey  = mat('chair_grey',  0.54, 0.56, 0.58, { spec: 0.30, power: 32 });
  const chromeMat  = mat('chrome',      0.82, 0.84, 0.88, { spec: 0.95, power: 64 });
  const acBeige    = mat('ac_beige',    0.86, 0.80, 0.68, { spec: 0.25, power: 24 });
  const blackMat   = mat('black',       0.12, 0.12, 0.14);

  const x_w  = X_W_WALL;  // -17.33
  const x_e  = X_E_ENTRY; // -14.58
  const z_s  = 9.00;
  const z_n  = 14.35;
  const roomW = x_e - x_w; // 2.75
  const roomD = z_n - z_s; // 5.35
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

  // Section trigger (extends slightly into lobby outside door so approaching Discussion Room 1 triggers it cleanly)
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

  // ── 1. Solid South Back Wall, West White Wall Liner & Interior White Pillar ──
  createWall(scene, root, 'dr1_south_wall', roomW + thick, CH, thick,
    new BABYLON.Vector3(midX, CH / 2, z_s - thick / 2), wallWhite);
  box('west_interior_liner', 0.06, CH, 5.88, x_w + 0.03, CH / 2, 11.94, wallWhite, false);

  // Dark-brown ceiling cornice & baseboard inside room
  box('cornice_s', roomW, 0.09, 0.06, midX, CH - 0.045, z_s + 0.03, woodTrim, false);
  box('cornice_w', 0.06, 0.09, roomD, x_w + 0.03, CH - 0.045, midZ, woodTrim, false);
  box('base_s',    roomW, 0.08, 0.04, midX, 0.04, z_s + 0.02, woodTrim, false);
  box('base_w',    0.04, 0.08, roomD, x_w + 0.02, 0.04, midZ, woodTrim, false);

  // White structural column on West wall (Video 00:08-00:09)
  const pilX = x_w + 0.22;
  const pilZ = 12.65;
  box('west_pillar',       0.42, CH, 0.42, pilX, CH / 2, pilZ, wallWhite, true);
  box('west_pillar_crown', 0.48, 0.10, 0.48, pilX, CH - 0.05, pilZ, woodTrim, false);
  box('west_pillar_base',  0.46, 0.08, 0.46, pilX, 0.04, pilZ, woodTrim, false);

  // Inner white structural post behind mullion just left of door (with blue/white NOTICE sign in Video 00:09-00:10)
  box('inner_post_ne', 0.26, CH, 0.28, x_e - 0.18, CH / 2, 13.02, wallWhite, false);
  box('inner_post_ne_crown', 0.32, 0.09, 0.34, x_e - 0.18, CH - 0.045, 13.02, woodTrim, false);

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
  const noticeMat = new BABYLON.StandardMaterial('mat_dr1_notice', scene);
  noticeMat.diffuseTexture = dtNotice;
  noticeMat.emissiveColor = new BABYLON.Color3(0.85, 0.85, 0.85);
  const noticePlane = BABYLON.MeshBuilder.CreatePlane('dr1_notice_sign', { width: 0.14, height: 0.19 }, scene);
  noticePlane.parent = root;
  noticePlane.position = new BABYLON.Vector3(x_e - 0.045, 1.56, 13.02);
  noticePlane.rotation.y = Math.PI / 2;
  noticePlane.material = noticeMat;

  // ── 2. North Partition Wall (Z = 14.35, Glazed with Low Wood Wainscot) ─────
  box('n_sill',        roomW, sillH, 0.10, midX, sillH / 2, z_n, woodDark, true);
  box('n_glass',       roomW, glassH, pThick, midX, sillH + glassH / 2, z_n, glassMat, true);
  box('n_transom_bar', roomW, 0.07, 0.10, midX, transY, z_n, woodDark, false);
  box('n_trans_glass', roomW, lintH - 0.08, pThick, midX, transY + (lintH - 0.08) / 2, z_n, glassMat, false);
  box('n_top_rail',    roomW, 0.08, 0.10, midX, CH - 0.04, z_n, woodDark, false);
  for (const xPos of [x_w + 0.05, midX, x_e - 0.05]) {
    box(`n_mull_${xPos.toFixed(1)}`, 0.09, CH, 0.10, xPos, CH / 2, z_n, woodDark, false);
  }

  // ── 3. East Partition Wall (X = -14.58): 3 Tall Glass Bays + Right Wooden Door ──
  const glassBayEndZ = 13.20;
  const glassSpan    = glassBayEndZ - z_s; // 4.20 m (3 bays of 1.40 m)
  const glassMidZ    = (z_s + glassBayEndZ) / 2;

  // Low dark-brown wooden wainscot with recessed molding panels (Video 00:08-00:09)
  box('e_sill',        0.10, sillH, glassSpan, x_e, sillH / 2, glassMidZ, woodDark, true);
  box('e_sill_lip',    0.13, 0.035, glassSpan + 0.02, x_e, sillH, glassMidZ, woodTrim, false);
  box('e_glass_main',  pThick, glassH, glassSpan, x_e, sillH + glassH / 2, glassMidZ, glassMat, true);
  box('e_transom_bar', 0.10, 0.08, roomD, x_e, transY, midZ, woodDark, false);
  box('e_trans_glass', pThick, lintH - 0.08, roomD, x_e, transY + (lintH - 0.08) / 2, midZ, glassMat, false);
  box('e_top_rail',    0.10, 0.08, roomD, x_e, CH - 0.04, midZ, woodDark, false);

  // Rectangular vertical wooden mullions dividing the 3 glass bays + door frame
  const mullionZs = [z_s + 0.04, z_s + 1.40, z_s + 2.80, glassBayEndZ, z_n - 0.04];
  mullionZs.forEach((mz, idx) => {
    box(`e_mullion_${idx}`, 0.10, CH, 0.09, x_e, CH / 2, mz, woodDark, true);
  });

  // ── 4. Right-Side Wooden Stile-and-Rail Door with "DISCUSSION ROOM 1" Sign (Video 00:09-00:10) ──
  const doorZStart = glassBayEndZ + 0.045; // 13.245
  const doorZEnd   = z_n - 0.085;          // 14.265
  const doorW      = doorZEnd - doorZStart; // 1.02 m
  const doorMidZ   = (doorZStart + doorZEnd) / 2; // 13.755
  const doorH      = transY - 0.04; // 2.38 m
  const stileW     = 0.15;
  const botRailH   = 0.42;
  const topRailH   = 0.20;
  const paneH      = doorH - botRailH - topRailH;
  const paneW      = doorW - stileW * 2;

  // Non-colliding door leaf meshes so player can walk inside while preserving the exact look
  box('door_stile_s', 0.05, doorH, stileW, x_e, doorH / 2, doorZStart + stileW / 2, woodDoor, false);
  box('door_stile_n', 0.05, doorH, stileW, x_e, doorH / 2, doorZEnd - stileW / 2,   woodDoor, false);
  box('door_rail_b',  0.05, botRailH, paneW, x_e, botRailH / 2, doorMidZ,           woodDoor, false);
  box('door_rail_t',  0.05, topRailH, paneW, x_e, doorH - topRailH / 2, doorMidZ,   woodDoor, false);
  box('door_glass',   0.02, paneH,    paneW, x_e, botRailH + paneH / 2, doorMidZ,   glassMat, false);

  // Silver cylindrical doorknob on left (South) stile (Video 00:09-00:10)
  const knobZ = doorZStart + stileW * 0.62;
  const knobStem = BABYLON.MeshBuilder.CreateCylinder('dr1_knob_stem', { diameter: 0.028, height: 0.11 }, scene);
  knobStem.parent = root;
  knobStem.position = new BABYLON.Vector3(x_e, 0.98, knobZ);
  knobStem.rotation.z = Math.PI / 2;
  knobStem.material = chromeMat;

  const knobOut = BABYLON.MeshBuilder.CreateSphere('dr1_knob_out', { diameter: 0.052 }, scene);
  knobOut.parent = root;
  knobOut.position = new BABYLON.Vector3(x_e + 0.055, 0.98, knobZ);
  knobOut.material = chromeMat;

  const knobIn = BABYLON.MeshBuilder.CreateSphere('dr1_knob_in', { diameter: 0.052 }, scene);
  knobIn.parent = root;
  knobIn.position = new BABYLON.Vector3(x_e - 0.055, 0.98, knobZ);
  knobIn.material = chromeMat;

  // Red & White "DISCUSSION ROOM 1" Sign centered on upper door glass (Video 00:09-00:10)
  const dtDoorSign = new BABYLON.DynamicTexture('dt_dr1_door_sign', { width: 512, height: 320 }, scene, false);
  const sCtx = dtDoorSign.getContext();
  sCtx.fillStyle = '#ffffff';
  sCtx.fillRect(0, 0, 512, 320);
  sCtx.fillStyle = '#d9534f';
  sCtx.fillRect(14, 14, 484, 292);
  sCtx.strokeStyle = '#ffffff';
  sCtx.lineWidth = 6;
  sCtx.strokeRect(22, 22, 468, 276);
  sCtx.fillStyle = '#ffffff';
  sCtx.textAlign = 'center';
  sCtx.textBaseline = 'middle';
  sCtx.font = '900 58px "Arial Black", Arial, sans-serif';
  sCtx.fillText('DISCUSSION', 256, 92);
  sCtx.fillText('ROOM', 256, 166);
  sCtx.font = '900 66px "Arial Black", Arial, sans-serif';
  sCtx.fillText('1', 256, 244);
  dtDoorSign.update();

  const doorSignMat = new BABYLON.StandardMaterial('mat_dr1_door_sign', scene);
  doorSignMat.diffuseTexture  = dtDoorSign;
  doorSignMat.emissiveTexture = dtDoorSign;
  doorSignMat.emissiveColor   = new BABYLON.Color3(1, 1, 1);
  doorSignMat.disableLighting = true;
  doorSignMat.backFaceCulling = false;

  const doorSign = BABYLON.MeshBuilder.CreatePlane('dr1_door_sign', { width: 0.34, height: 0.21 }, scene);
  doorSign.parent = root;
  doorSign.position = new BABYLON.Vector3(x_e + 0.015, 1.74, doorMidZ);
  doorSign.rotation.y = -Math.PI / 2;
  doorSign.material = doorSignMat;

  // ── 5. Interior Long Grey Conference Table & 8 Grey Monobloc Chairs (Video 00:08-00:09) ──
  const tblX = midX;
  const tblZ = 11.45;
  const tblW = 1.02;
  const tblL = 2.68;
  const tblH = 0.74;

  // Two joined modular grey tabletops with dark edge banding
  box('conf_tbl_top_s', tblW, 0.035, tblL / 2 - 0.005, tblX, tblH - 0.018, tblZ - tblL / 4, tableGrey, true);
  box('conf_tbl_top_n', tblW, 0.035, tblL / 2 - 0.005, tblX, tblH - 0.018, tblZ + tblL / 4, tableGrey, true);
  box('conf_tbl_seam',  tblW + 0.005, 0.036, 0.012, tblX, tblH - 0.018, tblZ, woodTrim, false);

  // Slab panel legs & modesty panel
  for (const lz of [tblZ - tblL / 2 + 0.08, tblZ, tblZ + tblL / 2 - 0.08]) {
    box(`conf_tbl_leg_${lz.toFixed(1)}`, tblW - 0.12, tblH - 0.035, 0.04, tblX, (tblH - 0.035) / 2, lz, tableGrey, true);
  }
  box('conf_tbl_modesty', 0.03, 0.42, tblL - 0.16, tblX, tblH - 0.25, tblZ, tableGrey, false);

  // Helper for authentic grey plastic monobloc chairs with arched backrest cutout
  const buildGreyMonobloc = (name, cx, cz, rotY) => {
    const cNode = new BABYLON.TransformNode('dr1_ch_' + name, scene);
    cNode.parent = root;
    cNode.position = new BABYLON.Vector3(cx, 0, cz);
    cNode.rotation.y = rotY;

    const sH = 0.43;
    const sW = 0.44;
    const sD = 0.42;
    box(`${name}_seat`, sW, 0.035, sD, 0, sH, 0, chairGrey, false, cNode);
    for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) {
      box(`${name}_leg_${lx}_${lz}`, 0.032, sH, 0.032, lx, sH / 2, lz, chairGrey, false, cNode);
    }
    // Backrest stiles & curved top rail leaving center cutout open (Video 00:08-00:09)
    box(`${name}_bk_l`, 0.055, 0.42, 0.03, -0.18, sH + 0.21, -0.19, chairGrey, false, cNode);
    box(`${name}_bk_r`, 0.055, 0.42, 0.03,  0.18, sH + 0.21, -0.19, chairGrey, false, cNode);
    box(`${name}_bk_t`, sW,    0.14, 0.03,  0,    sH + 0.35, -0.19, chairGrey, false, cNode);
    box(`${name}_bk_m`, sW - 0.08, 0.05, 0.025, 0, sH + 0.14, -0.19, chairGrey, false, cNode);
    // Side armrests
    box(`${name}_arm_l`, 0.04, 0.025, 0.36, -0.21, sH + 0.18, -0.02, chairGrey, false, cNode);
    box(`${name}_arm_r`, 0.04, 0.025, 0.36,  0.21, sH + 0.18, -0.02, chairGrey, false, cNode);
  };

  // 3 chairs on East side facing West (-X), 3 on West side facing East (+X), 1 North, 1 South
  for (const [idx, cz] of [10.55, 11.45, 12.35].entries()) {
    buildGreyMonobloc(`east_${idx}`, tblX + 0.62, cz, -Math.PI / 2);
    buildGreyMonobloc(`west_${idx}`, tblX - 0.62, cz,  Math.PI / 2);
  }
  buildGreyMonobloc('south_end', tblX, tblZ - tblL / 2 - 0.24, Math.PI);
  buildGreyMonobloc('north_end', tblX, tblZ + tblL / 2 + 0.24, 0);

  // ── 6. High-Mounted Beige AC Unit (South Wall) & Ceiling Fluorescent Troffer (Video 00:08-00:09) ──
  box('south_ac_body',   0.92, 0.28, 0.22, midX, 2.64, z_s + 0.12, acBeige, false);
  box('south_ac_louver', 0.84, 0.06, 0.02, midX, 2.54, z_s + 0.23, blackMat, false);

  const trofferMat = mat('troffer_glow', 0.98, 0.99, 1.0, { emi: [0.85, 0.88, 0.92] });
  box('ceil_troffer_frame', 0.62, 0.04, 1.24, midX, CH - 0.02, 11.65, woodTrim, false);
  box('ceil_troffer_light', 0.52, 0.02, 1.14, midX, CH - 0.035, 11.65, trofferMat, false);
}
