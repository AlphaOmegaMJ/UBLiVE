/**
 * eastRooms.js — Authentic UB LRC Law Library Section (Photo 2: media_1792372469934_53399dc2.png)
 * and West Corridor Window Wall (X = -5.33, Z = 7.60 -> 15.65).
 *
 * Spatial Flow (West -> East when looking South at Yaw = 174°):
 *   - X = -5.33: West wall with 4-bay dark mahogany window (right wall of Photo 2 Law Library,
 *     backing the Internet Hallway two-tone sofa).
 *   - X = -5.33 -> 1.55, Z = 7.60 -> 15.25: Law Library (Photo 2):
 *     * Foreground brown wooden partition with upper glass windows at Z = 15.25:
 *       - Left partition (X = 0.25 -> 1.55) with "LAW LIBRARY" sign & "EBSCO EBOOKS" QR poster.
 *       - Open entrance walkway (X = -1.15 -> 0.25).
 *       - Right 2-bay glass-topped partition (X = -5.28 -> -1.15) with white law binders behind glass.
 *     * Two long 6-tier grey slotted-steel Law book stacks (X = -2.35 and X = -3.95, Z = 9.60 -> 14.55)
 *       filled with maroon hardbound Philippine Reports / SCRA law volumes.
 *     * Dark-brown wooden Law study tables with maroon Monobloc chairs on the left (X = -0.35, Z = 13.40 & 11.40).
 *     * White structural pillar (X = 0.85, Z = 11.35) and brown wooden computer monitor station (X = 1.22, Z = 12.60)
 *       visible both in Photo 2 and through the right-side window of Photo 3 (General References).
 *     * South back wall (Z = 7.60) with beige-blinded window, wall-mounted box AC unit, and rear study table with students.
 */

import { CH, Z_PART_S, INTERNET_ROOM_DEPTH } from '../layout/anchors.js';
import { mkMat } from '../layout/walls.js';

const X_W = -5.33;                          // West wall flush behind corridor lounge sofa
const X_E = 1.55;                           // East boundary meeting General References low bookcase/window at X = 1.55
const Z_S = Z_PART_S + INTERNET_ROOM_DEPTH; // 10.65 (Internet Room hallway south portal)
const Z_BACK = 7.60;                        // 7.60  (Law Library & Reference Section continuous south back wall)
const Z_N = 15.65;                          // 15.65 (North end of West corridor wall)

export function buildEastRooms(scene, parent) {
  const root = new BABYLON.TransformNode('law_library_section', scene);
  root.parent = parent;

  const divMat = mkMat(scene, new BABYLON.Color3(0.95, 0.95, 0.93), 'er_div');
  divMat.emissiveColor = new BABYLON.Color3(0.18, 0.18, 0.17);

  const woodTrimMat = mkMat(scene, new BABYLON.Color3(0.36, 0.17, 0.08), 'er_wood_trim');
  woodTrimMat.specularColor = new BABYLON.Color3(0.20, 0.12, 0.08);
  woodTrimMat.specularPower = 32;

  const woodPartMat = mkMat(scene, new BABYLON.Color3(0.44, 0.21, 0.10), 'er_wood_part');
  woodPartMat.specularColor = new BABYLON.Color3(0.28, 0.18, 0.10);
  woodPartMat.specularPower = 40;

  const darkStudyTableMat = mkMat(scene, new BABYLON.Color3(0.22, 0.11, 0.06), 'er_law_table');
  darkStudyTableMat.specularColor = new BABYLON.Color3(0.32, 0.24, 0.18);
  darkStudyTableMat.specularPower = 48;

  const maroonChairMat = mkMat(scene, new BABYLON.Color3(0.45, 0.07, 0.11), 'er_maroon_chair');
  maroonChairMat.specularColor = new BABYLON.Color3(0.30, 0.15, 0.15);
  maroonChairMat.specularPower = 40;

  const metalGreyMat = mkMat(scene, new BABYLON.Color3(0.45, 0.47, 0.49), 'er_metal_grey');
  metalGreyMat.specularColor = new BABYLON.Color3(0.38, 0.38, 0.40);
  metalGreyMat.specularPower = 44;

  const lawBookMaroon = mkMat(scene, new BABYLON.Color3(0.36, 0.06, 0.08), 'er_law_maroon');
  lawBookMaroon.specularColor = new BABYLON.Color3(0.25, 0.12, 0.12);
  lawBookMaroon.specularPower = 32;

  const whiteBinderMat = mkMat(scene, new BABYLON.Color3(0.95, 0.95, 0.93), 'er_white_binder');
  whiteBinderMat.emissiveColor = new BABYLON.Color3(0.10, 0.10, 0.10);

  const blackMat = mkMat(scene, new BABYLON.Color3(0.08, 0.08, 0.10), 'er_black');
  const goldSpineMat = mkMat(scene, new BABYLON.Color3(0.85, 0.70, 0.25), 'er_gold_spine');

  const clearGlassMat = new BABYLON.StandardMaterial('mat_er_part_glass', scene);
  clearGlassMat.diffuseColor = new BABYLON.Color3(0.86, 0.92, 0.96);
  clearGlassMat.specularColor = new BABYLON.Color3(0.90, 0.92, 0.95);
  clearGlassMat.specularPower = 64;
  clearGlassMat.alpha = 0.22;
  clearGlassMat.backFaceCulling = false;

  const makeUnlitMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_er_unlit_' + name, scene);
    m.diffuseTexture = dt;
    m.emissiveTexture = dt;
    m.emissiveColor = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  const box = (name, w, h, d, x, y, z, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('er_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(x, y, z);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, x, y, z, m, coll = false, par = root, tess = 16) => {
    const c = BABYLON.MeshBuilder.CreateCylinder('er_' + name, {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(x, y, z);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  const plane = (name, w, h, x, y, z, rotY, m, par = root) => {
    const p = BABYLON.MeshBuilder.CreatePlane('er_' + name, { width: w, height: h }, scene);
    p.parent = par;
    p.position = new BABYLON.Vector3(x, y, z);
    p.rotation.y = rotY;
    p.material = m;
    return p;
  };

  const createMonoblocChair = (name, cx, cz, rotY, par = root, chMat = maroonChairMat) => {
    const c = new BABYLON.TransformNode('er_chair_' + name, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(cx, 0, cz);
    c.rotation.y = rotY;
    const seatH = 0.44;
    box(`${name}_seat`, 0.44, 0.035, 0.42, 0, seatH, 0, chMat, false, c);
    const back = box(`${name}_back`, 0.44, 0.42, 0.03, 0, seatH + 0.22, 0.19, chMat, false, c);
    back.rotation.x = -0.12;
    box(`${name}_slot`, 0.22, 0.08, 0.035, 0, seatH + 0.22, 0.19, blackMat, false, c);
    const lH = seatH - 0.02;
    cyl(`${name}_l1`, 0.025, 0.02, lH, -0.18, lH / 2, -0.16, chMat, false, c);
    cyl(`${name}_l2`, 0.025, 0.02, lH,  0.18, lH / 2, -0.16, chMat, false, c);
    cyl(`${name}_l3`, 0.025, 0.02, lH, -0.18, lH / 2,  0.16, chMat, false, c);
    cyl(`${name}_l4`, 0.025, 0.02, lH,  0.18, lH / 2,  0.16, chMat, false, c);
    return c;
  };

  // ── 1. West Wall (Behind the Lounge Sofa, X = -5.33, Z: 7.60 -> 15.65) ──────
  // Also serves as the Right Wall of Photo 2 (Law Library) with the dark mahogany window!
  const Z_CORR_N  = Z_N; // 15.65m
  const wainscotH = 0.90;
  const windowH   = 1.30;
  const upperH    = CH - (wainscotH + windowH);
  const wLen      = Z_CORR_N - Z_S; // 5.00m
  const wMidZ     = (Z_S + Z_CORR_N) / 2; // 13.15m
  const cFaceX    = X_W - 0.05; // -5.38 (corridor face)
  const lFaceX    = X_W + 0.05; // -5.28 (Law Library interior face)

  const winZStart = 12.05;
  const winZEnd   = Z_CORR_N; // 15.65m
  const winSpan   = winZEnd - winZStart; // 3.60m (4 bays of 0.90m)
  const winMidZ   = (winZStart + winZEnd) / 2; // 13.85m

  // Lower solid wainscot (Z = 10.65 -> 15.65)
  box('w_lower', 0.10, wainscotH, wLen, X_W, wainscotH / 2, wMidZ, divMat, true);

  // Solid middle wall south of window (Z = 10.65 -> 12.05)
  const rearSolidLen = winZStart - Z_S; // 1.40m
  box('w_mid_rear', 0.10, windowH, rearSolidLen, X_W, wainscotH + windowH / 2, (Z_S + winZStart) / 2, divMat, true);

  // Solid West wall extension from Z = 7.60 to Z = 10.65 (separating Law Library from Internet Room)
  const extLen = Z_S - Z_BACK; // 3.05m
  const extMidZ = (Z_BACK + Z_S) / 2; // 9.125m
  box('w_south_ext', 0.10, CH, extLen, X_W, CH / 2, extMidZ, divMat, true);
  // White pilaster on West wall inside Law Library (Photo 2 right wall between window & rear stacks)
  box('w_law_pilaster', 0.18, CH, 0.32, lFaceX + 0.06, CH / 2, 11.85, divMat, false);
  box('w_law_pilaster_cap', 0.22, 0.10, 0.36, lFaceX + 0.06, CH - 0.05, 11.85, woodTrimMat, false);

  // Dark wood baseboard & sill (both corridor face and Law Library face)
  box('w_baseboard', 0.08, 0.10, wLen, cFaceX - 0.03, 0.05, wMidZ, woodTrimMat);
  box('w_sill', 0.09, 0.05, wLen, cFaceX - 0.035, wainscotH, wMidZ, woodTrimMat);
  box('w_law_sill', 0.09, 0.05, winSpan + 0.08, lFaceX + 0.03, wainscotH, winMidZ, woodTrimMat);

  // Middle 4-bay window with dark-tinted reflective glass (Z = 12.05 -> 15.65)
  const windowGlassMat = new BABYLON.StandardMaterial('mat_er_w_glass', scene);
  windowGlassMat.diffuseColor    = new BABYLON.Color3(0.08, 0.10, 0.12);
  windowGlassMat.specularColor   = new BABYLON.Color3(0.88, 0.90, 0.94);
  windowGlassMat.specularPower   = 64;
  windowGlassMat.alpha           = 0.80;
  windowGlassMat.backFaceCulling = false;

  box('w_glass_pane', 0.02, windowH, winSpan, X_W, wainscotH + windowH / 2, winMidZ, windowGlassMat);

  // Window top header rail (both sides)
  box('w_win_top', 0.09, 0.055, winSpan + 0.06, cFaceX - 0.035, wainscotH + windowH, winMidZ, woodTrimMat);
  box('w_law_win_top', 0.09, 0.06, winSpan + 0.08, lFaceX + 0.03, wainscotH + windowH, winMidZ, woodTrimMat);

  // 5 Rectangular vertical dark mahogany mullions dividing window into 4 bays of 0.90m (protruding on both faces)
  const mullionSpacing = 0.90;
  for (let mz = winZStart; mz <= winZEnd + 0.01; mz += mullionSpacing) {
    box(`w_mul_${Math.round(mz * 10)}`, 0.16, windowH + 0.04, 0.09, X_W, wainscotH + windowH / 2, mz, woodTrimMat);
  }

  // Upper solid wall (Y = 2.20m to CH, Z = 10.65 -> 15.65)
  box('w_upper', 0.10, upperH, wLen, X_W, wainscotH + windowH + upperH / 2, wMidZ, divMat, true);

  // Framed Award / Certificate on upper corridor wall (facing West into Internet Hallway)
  box('w_cert_frame', 0.03, 0.65, 0.50, X_W - 0.06, 2.62, 13.85, woodTrimMat);

  const dtCert = new BABYLON.DynamicTexture('dt_cert_doc', { width: 512, height: 640 }, scene, false);
  const cCtx = dtCert.getContext();
  cCtx.fillStyle = '#faf8f2';
  cCtx.fillRect(0, 0, 512, 640);
  cCtx.strokeStyle = '#c5a03e';
  cCtx.lineWidth = 8;
  cCtx.strokeRect(16, 16, 480, 608);
  cCtx.lineWidth = 2;
  cCtx.strokeRect(28, 28, 456, 584);
  cCtx.fillStyle = '#101014';
  cCtx.font = 'bold 24px Georgia, serif';
  cCtx.textAlign = 'center';
  cCtx.fillText('UNIVERSITY OF BATANGAS', 256, 90);
  cCtx.font = 'italic 18px Georgia, serif';
  cCtx.fillText('Learning Resource Center', 256, 120);
  cCtx.fillStyle = '#8a1828';
  cCtx.font = 'bold 30px Georgia, serif';
  cCtx.fillText('CERTIFICATE OF ACCREDITATION', 256, 190);
  cCtx.fillStyle = '#333338';
  cCtx.font = '16px Georgia, serif';
  cCtx.fillText('PAASCU Level IV Re-Accredited Status', 256, 260);
  cCtx.fillText('Granted in recognition of academic excellence', 256, 300);
  cCtx.fillText('and exceptional learning facilities.', 256, 330);
  cCtx.fillStyle = '#d4af37';
  cCtx.beginPath();
  cCtx.arc(256, 450, 44, 0, Math.PI * 2);
  cCtx.fill();
  cCtx.fillStyle = '#8a1828';
  cCtx.font = 'bold 15px sans-serif';
  cCtx.fillText('UB SEAL', 256, 455);
  dtCert.update();

  const certMat = makeUnlitMat('cert_unlit', dtCert);
  plane('w_cert_face', 0.44, 0.59, X_W - 0.08, 2.62, 15.10, Math.PI / 2, certMat);

  // Dark wood crown molding & secondary trim band (both corridor face and Law Library interior face!)
  box('w_crown', 0.10, 0.12, wLen, cFaceX - 0.04, CH - 0.06, wMidZ, woodTrimMat);
  box('w_band_trim', 0.06, 0.04, wLen, cFaceX - 0.02, CH - 0.35, wMidZ, woodTrimMat);
  const fullLawLen = Z_CORR_N - Z_BACK; // 8.05m
  const fullLawMidZ = (Z_BACK + Z_CORR_N) / 2;
  box('w_law_crown', 0.08, 0.10, fullLawLen, lFaceX + 0.02, CH - 0.05, fullLawMidZ, woodTrimMat);
  box('w_law_band',  0.05, 0.04, fullLawLen, lFaceX + 0.015, CH - 0.32, fullLawMidZ, woodTrimMat);

  // ── 2. Foreground Brown Wooden Partition with Upper Glass Windows (Z = 15.25, Photo 2) ──
  const partZ = 15.25;
  const baseH = 0.90;
  const glassFrameH = 1.02;
  const totalPartH = baseH + glassFrameH; // 1.92m
  const partD = 0.10;

  // A. Left Partition (X = 0.25 -> 1.55) with "LAW LIBRARY" Sign & "EBSCO EBOOKS" QR Poster
  const lpW = 1.30;
  const lpX = 0.25 + lpW / 2; // 0.90
  box('law_part_l_base', lpW, baseH, partD, lpX, baseH / 2, partZ, woodPartMat, true);
  box('law_part_l_sill', lpW + 0.04, 0.04, partD + 0.04, lpX, baseH, partZ, woodTrimMat);
  box('law_part_l_top',  lpW + 0.04, 0.06, partD + 0.04, lpX, totalPartH, partZ, woodPartMat);
  box('law_part_l_post_w', 0.08, glassFrameH, partD + 0.02, 0.25 + 0.04, baseH + glassFrameH / 2, partZ, woodPartMat, true);
  box('law_part_l_post_e', 0.08, glassFrameH, partD + 0.02, 1.55 - 0.04, baseH + glassFrameH / 2, partZ, woodPartMat, true);
  box('law_part_l_glass', lpW - 0.16, glassFrameH - 0.06, 0.02, lpX, baseH + glassFrameH / 2, partZ, clearGlassMat);
  // Short perpendicular side return on left partition (matching Photo 2 bottom-left corner)
  box('law_part_l_ret', 0.08, baseH, 0.45, 0.29, baseH / 2, partZ + 0.22, woodPartMat, true);

  // "LAW LIBRARY" Plaque (Red bold text on white rectangular sign at bottom of left glass window)
  const dtLawSign = new BABYLON.DynamicTexture('dt_law_lib_sign', { width: 512, height: 128 }, scene, false);
  const lsCtx = dtLawSign.getContext();
  lsCtx.fillStyle = '#f8fafc';
  lsCtx.fillRect(0, 0, 512, 128);
  lsCtx.strokeStyle = '#cbd5e1';
  lsCtx.lineWidth = 6;
  lsCtx.strokeRect(4, 4, 504, 120);
  lsCtx.fillStyle = '#b91c1c';
  lsCtx.font = '900 62px "Arial Black", Arial, sans-serif';
  lsCtx.textAlign = 'center';
  lsCtx.textBaseline = 'middle';
  lsCtx.fillText('LAW LIBRARY', 256, 68);
  dtLawSign.update();
  plane('law_lib_sign_face', 0.42, 0.11, 0.92, baseH + 0.08, partZ + 0.02, Math.PI, makeUnlitMat('law_sign', dtLawSign));

  // "EBSCO EBOOKS / SCAN ME" QR Code Poster on Left Glass Window
  const dtEbsco = new BABYLON.DynamicTexture('dt_ebsco_poster', { width: 384, height: 512 }, scene, false);
  const ebCtx = dtEbsco.getContext();
  ebCtx.fillStyle = '#ffffff';
  ebCtx.fillRect(0, 0, 384, 512);
  ebCtx.fillStyle = '#f59e0b';
  ebCtx.fillRect(0, 0, 384, 56);
  ebCtx.fillStyle = '#1e293b';
  ebCtx.font = 'bold 24px Arial, sans-serif';
  ebCtx.textAlign = 'center';
  ebCtx.fillText('EBSCO EBOOKS', 192, 36);
  ebCtx.font = 'bold 16px Arial, sans-serif';
  ebCtx.fillText('SCAN ME', 192, 80);
  // QR code pattern
  ebCtx.strokeStyle = '#0f172a';
  ebCtx.lineWidth = 4;
  ebCtx.strokeRect(122, 92, 140, 140);
  ebCtx.fillStyle = '#0f172a';
  for (let qx = 0; qx < 7; qx++) {
    for (let qy = 0; qy < 7; qy++) {
      if ((qx + qy * 3) % 2 === 0 || (qx < 2 && qy < 2) || (qx > 4 && qy < 2) || (qx < 2 && qy > 4)) {
        ebCtx.fillRect(132 + qx * 17, 102 + qy * 17, 13, 13);
      }
    }
  }
  ebCtx.fillStyle = '#475569';
  for (let r = 0; r < 10; r++) {
    ebCtx.fillRect(32, 255 + r * 22, 145, 8);
    ebCtx.fillRect(205, 255 + r * 22, 145, 8);
  }
  dtEbsco.update();
  plane('law_ebsco_poster', 0.30, 0.40, 1.02, baseH + 0.42, partZ + 0.02, Math.PI, makeUnlitMat('ebsco', dtEbsco));

  // B. Right 2-Bay Glass-Topped Partition (X = -5.28 -> -1.15, Z = 15.25, Photo 2 Foreground Right)
  const rpW = 4.13;
  const rpX = (-5.28 + -1.15) / 2; // -3.215
  box('law_part_r_base', rpW, baseH, partD, rpX, baseH / 2, partZ, woodPartMat, true);
  // Decorative recessed panel frames on North face of right partition
  box('law_part_r_pan1', 1.85, 0.66, 0.02, -2.18, baseH / 2 - 0.02, partZ + partD / 2 + 0.005, woodTrimMat);
  box('law_part_r_pan2', 1.85, 0.66, 0.02, -4.25, baseH / 2 - 0.02, partZ + partD / 2 + 0.005, woodTrimMat);
  box('law_part_r_sill', rpW + 0.04, 0.04, partD + 0.04, rpX, baseH, partZ, woodTrimMat);
  box('law_part_r_top',  rpW + 0.04, 0.06, partD + 0.04, rpX, totalPartH, partZ, woodPartMat);
  box('law_part_r_post1', 0.08, glassFrameH, partD + 0.02, -1.15 - 0.04, baseH + glassFrameH / 2, partZ, woodPartMat, true);
  box('law_part_r_post2', 0.08, glassFrameH, partD + 0.02, -3.215,       baseH + glassFrameH / 2, partZ, woodPartMat, true);
  box('law_part_r_post3', 0.08, glassFrameH, partD + 0.02, -5.28 + 0.04, baseH + glassFrameH / 2, partZ, woodPartMat, true);
  box('law_part_r_glass1', 1.95, glassFrameH - 0.06, 0.02, -2.18, baseH + glassFrameH / 2, partZ, clearGlassMat);
  box('law_part_r_glass2', 1.95, glassFrameH - 0.06, 0.02, -4.25, baseH + glassFrameH / 2, partZ, clearGlassMat);

  // Row of white paperback law binders / journals behind the right glass bay (Photo 2 bottom-right!)
  box('law_white_shelf', 1.85, 0.03, 0.26, -4.25, baseH - 0.02, partZ - 0.20, woodPartMat);
  const numBinders = 28;
  const bSpan = 1.76;
  const bThick = bSpan / numBinders;
  for (let b = 0; b < numBinders; b++) {
    const bx = -5.13 + b * bThick + bThick / 2;
    const bh = 0.28 + (b % 3) * 0.012;
    box(`law_wb_${b}`, bThick * 0.86, bh, 0.20, bx, baseH + bh / 2, partZ - 0.20, whiteBinderMat);
  }

  // Varnished brown wooden podium/counter with white tent sign behind left glass bay (Photo 2 center-right)
  box('law_podium_body', 0.62, 1.06, 0.46, -1.85, 0.53, 14.55, woodPartMat, true);
  box('law_podium_top',  0.66, 0.04, 0.50, -1.85, 1.08, 14.55, woodTrimMat);
  box('law_podium_tent', 0.22, 0.12, 0.10, -1.92, 1.16, 14.55, whiteBinderMat);

  // ── 3. Two Long 6-Tier Grey Slotted-Steel Law Book Stacks (Photo 2 Right Side) ──
  const stackZStart = 9.60;
  const stackZEnd   = 14.55;
  const stackLen    = stackZEnd - stackZStart; // 4.95m
  const stackMidZ   = (stackZStart + stackZEnd) / 2;
  const stackH      = 2.22;
  const stackD      = 0.48;
  const stackLevels = [0.18, 0.56, 0.94, 1.32, 1.70, 2.08];

  const buildLawMetalStack = (name, sx, shelfId) => {
    const sNode = new BABYLON.TransformNode('law_stack_' + name, scene);
    sNode.parent = root;
    const zPosts = [stackZStart, stackZStart + 1.65, stackZStart + 3.30, stackZEnd];
    zPosts.forEach((zp, idx) => {
      box(`${name}_pw_${idx}`, 0.04, stackH, 0.04, sx - stackD / 2 + 0.02, stackH / 2, zp, metalGreyMat, true, sNode);
      box(`${name}_pe_${idx}`, 0.04, stackH, 0.04, sx + stackD / 2 - 0.02, stackH / 2, zp, metalGreyMat, true, sNode);
    });
    // North endcap slotted horizontal tie bars (prominent in Photo 2 center!)
    stackLevels.forEach((sy, lIdx) => {
      box(`${name}_plank_${lIdx}`, stackD, 0.03, stackLen, sx, sy, stackMidZ, metalGreyMat, true, sNode);
      box(`${name}_tie_${lIdx}`,   stackD, 0.045, 0.02, sx, sy, stackZEnd + 0.005, metalGreyMat, false, sNode);
      if (lIdx < 5) {
        box(`${name}_brace_${lIdx}`, stackD, 0.038, 0.018, sx, sy + 0.19, stackZEnd + 0.005, metalGreyMat, false, sNode);
        // Uniform maroon hardbound Law volumes (SCRA / Philippine Reports)
        const numVols = 24;
        const vThick = (stackLen - 0.16) / numVols;
        for (let v = 0; v < numVols; v++) {
          const vz = stackZStart + 0.08 + v * vThick + vThick / 2;
          const vh = 0.29 + (v % 2) * 0.01;
          box(`${name}_vol_${lIdx}_${v}`, stackD - 0.06, vh, vThick * 0.90, sx, sy + vh / 2 + 0.015, vz, lawBookMaroon, false, sNode);
          box(`${name}_gld_${lIdx}_${v}`, stackD - 0.05, 0.015, vThick * 0.86, sx, sy + vh * 0.78, vz, goldSpineMat, false, sNode);
        }
      }
    });
  };
  buildLawMetalStack('law_inner', -2.45, 'shelf_law_1');
  buildLawMetalStack('law_outer', -4.05, 'shelf_law_2');

  // ── 4. Dark-Brown Law Library Study Tables & Maroon Monobloc Chairs (Photo 2 Left) ──
  const buildLawStudyTable = (name, tx, tz) => {
    const tW = 1.55;
    const tD = 0.80;
    const tH = 0.74;
    const tNode = new BABYLON.TransformNode('law_t_' + name, scene);
    tNode.parent = root;
    box(`${name}_top`, tW, 0.04, tD, tx, tH - 0.02, tz, darkStudyTableMat, true, tNode);
    box(`${name}_leg_w`, 0.04, tH - 0.04, tD - 0.04, tx - tW / 2 + 0.03, (tH - 0.04) / 2, tz, darkStudyTableMat, true, tNode);
    box(`${name}_leg_e`, 0.04, tH - 0.04, tD - 0.04, tx + tW / 2 - 0.03, (tH - 0.04) / 2, tz, darkStudyTableMat, true, tNode);
    box(`${name}_mod`, tW - 0.08, 0.42, 0.03, tx, tH - 0.24, tz, darkStudyTableMat, false, tNode);

    createMonoblocChair(`${name}_cn1`, tx - 0.38, tz + 0.46, 0, tNode);
    createMonoblocChair(`${name}_cn2`, tx + 0.38, tz + 0.46, 0, tNode);
    createMonoblocChair(`${name}_cs1`, tx - 0.38, tz - 0.46, Math.PI, tNode);
    createMonoblocChair(`${name}_cs2`, tx + 0.38, tz - 0.46, Math.PI, tNode);
  };
  buildLawStudyTable('fg',  -0.35, 13.50);
  buildLawStudyTable('mid', -0.35, 11.50);

  // ── 5. White Structural Pillar (X = 0.85, Z = 11.35) & Computer Carrel (X = 1.18, Z = 12.60) ──
  // Visible in BOTH Photo 2 (left-center) and Photo 3 (right background & through the right window!)
  const pilX = 0.85;
  const pilZ = 11.35;
  box('law_pillar_body',  0.38, CH, 0.38, pilX, CH / 2, pilZ, divMat, true);
  box('law_pillar_crown', 0.44, 0.10, 0.44, pilX, CH - 0.05, pilZ, woodTrimMat);
  box('law_pillar_sheet', 0.18, 0.24, 0.005, pilX, 1.48, pilZ + 0.195, mkMat(scene, new BABYLON.Color3(0.88, 0.84, 0.74), 'er_sheet'));

  // Brown wooden computer hood/carrel with black monitor right in front of the X = 1.55 window
  const pcX = 1.18;
  const pcZ = 12.60;
  box('law_pc_desk', 0.65, 0.74, 0.70, pcX, 0.37, pcZ, woodPartMat, true);
  box('law_pc_hood_l', 0.65, 0.38, 0.03, pcX, 0.74 + 0.19, pcZ - 0.33, woodPartMat);
  box('law_pc_hood_r', 0.65, 0.38, 0.03, pcX, 0.74 + 0.19, pcZ + 0.33, woodPartMat);
  box('law_pc_mon', 0.04, 0.32, 0.44, pcX + 0.10, 0.74 + 0.20, pcZ, blackMat);
  cyl('law_pc_stand', 0.04, 0.12, 0.08, pcX + 0.12, 0.74 + 0.04, pcZ, blackMat);

  // ── 6. South Back Wall (Z = 7.60, X = -5.33 -> 1.55), Window, Box AC & Rear Study Table ──
  const sWallW = X_E - X_W; // 6.88m
  const sWallMidX = (X_W + X_E) / 2; // -1.89m
  box('law_south_wall', sWallW, CH, 0.15, sWallMidX, CH / 2, Z_BACK - 0.075, divMat, true);
  box('law_south_cornice', sWallW, 0.10, 0.08, sWallMidX, CH - 0.05, Z_BACK + 0.02, woodTrimMat);
  // Overhead ceiling bulkhead beam across Z = 9.60 (visible in Photo 2 background!)
  box('law_rear_beam', sWallW, 0.38, 0.22, sWallMidX, CH - 0.19, 9.60, divMat);
  box('law_rear_beam_trim', sWallW, 0.06, 0.24, sWallMidX, CH - 0.03, 9.60, woodTrimMat);

  // Rectangular Window with Warm Beige Vertical Blinds on South Back Wall (Photo 2 center-back)
  const dtBlinds = new BABYLON.DynamicTexture('dt_law_blinds', { width: 512, height: 256 }, scene, false);
  const blCtx = dtBlinds.getContext();
  blCtx.fillStyle = '#ead7c3';
  blCtx.fillRect(0, 0, 512, 256);
  blCtx.strokeStyle = '#c8b29b';
  blCtx.lineWidth = 3;
  for (let x = 0; x < 512; x += 16) {
    blCtx.beginPath();
    blCtx.moveTo(x, 0);
    blCtx.lineTo(x, 256);
    blCtx.stroke();
  }
  blCtx.strokeStyle = '#94a3b8';
  blCtx.lineWidth = 8;
  blCtx.strokeRect(4, 4, 504, 248);
  blCtx.strokeRect(170, 4, 172, 248);
  dtBlinds.update();
  plane('law_south_window', 1.45, 0.82, -1.85, 1.82, Z_BACK + 0.015, 0, makeUnlitMat('law_blinds', dtBlinds));

  // Wall-mounted Box Air Conditioner to the left of the South window (Photo 2 background)
  box('law_box_ac', 0.56, 0.38, 0.22, -0.82, 2.08, Z_BACK + 0.11, mkMat(scene, new BABYLON.Color3(0.84, 0.83, 0.78), 'er_ac'));
  box('law_box_ac_grill', 0.50, 0.28, 0.02, -0.82, 2.08, Z_BACK + 0.225, mkMat(scene, new BABYLON.Color3(0.68, 0.67, 0.62), 'er_ac_g'));

  // Rear Law Study Table with Seated Students (X = -1.35, Z = 8.65, Photo 2 background)
  buildLawStudyTable('rear', -1.35, 8.65);
  const skinMat = mkMat(scene, new BABYLON.Color3(0.86, 0.68, 0.56), 'er_skin');
  const hairMat = mkMat(scene, new BABYLON.Color3(0.08, 0.07, 0.08), 'er_hair');
  const greyShirt = mkMat(scene, new BABYLON.Color3(0.72, 0.74, 0.76), 'er_sh_grey');
  box('law_rear_st1_torso', 0.28, 0.34, 0.18, -2.05, 0.68, 8.65, greyShirt);
  const h1 = BABYLON.MeshBuilder.CreateSphere('er_st1_h', { diameter: 0.17 }, scene);
  h1.parent = root; h1.position.set(-2.05, 0.96, 8.65); h1.material = hairMat;
  box('law_rear_st2_torso', 0.28, 0.34, 0.18, -0.75, 0.68, 8.65, whiteBinderMat);
  const h2 = BABYLON.MeshBuilder.CreateSphere('er_st2_h', { diameter: 0.17 }, scene);
  h2.parent = root; h2.position.set(-0.75, 0.96, 8.65); h2.material = hairMat;

  // ── 7. Law Library Ceiling Fluorescent Troffers & Orbit Fans (Photo 2 Ceiling) ──
  const trofferLightMat = mkMat(scene, new BABYLON.Color3(1.0, 0.98, 0.92), 'er_troffer_light');
  trofferLightMat.emissiveColor = new BABYLON.Color3(0.95, 0.95, 0.90);
  const lawTroffers = [
    { x: -0.35, z: 14.50 },
    { x: -0.35, z: 12.20 },
    { x: -0.35, z: 10.10 },
    { x: -3.20, z: 14.50 },
    { x: -3.20, z: 12.20 },
    { x: -3.20, z: 10.10 },
  ];
  lawTroffers.forEach((tc, idx) => {
    box(`law_trof_bz_${idx}`, 0.44, 0.02, 1.22, tc.x, CH - 0.01, tc.z, woodTrimMat);
    box(`law_trof_df_${idx}`, 0.36, 0.01, 1.14, tc.x, CH - 0.02, tc.z, trofferLightMat);
  });

  // Ceiling Orbit Fans in Law Library (Photo 2 top-center)
  [13.40, 10.80].forEach((fz, fIdx) => {
    cyl(`law_fan_rod_${fIdx}`, 0.04, 0.04, 0.26, -1.65, CH - 0.15, fz, whiteBinderMat);
    cyl(`law_fan_cage_${fIdx}`, 0.46, 0.46, 0.08, -1.65, CH - 0.32, fz, metalGreyMat);
  });
}
