/**
 * referenceSection.js — Authentic UB LRC 4-Photo Continuous Spatial Flow:
 *   1. Law Library (Photo 2): Starts at X = 1.65, Y = 1.51, Z = 15.99, Yaw = 174° (X = 1.45 -> 5.25, Z = 7.60 -> 15.25)
 *   2. General References (Photo 3): Middle section (X = 5.25 -> 7.80, Z = 7.60 -> 15.25)
 *   3. Undergraduate Theses & Nursing Students (Photo 4): Directly on the South side of the
 *      Technical Room's glass storefront (X = 7.80 -> 13.45, Z = 7.60 -> 16.19, matching Technical Room X = 7.57 -> 13.53).
 */

import { CH } from '../layout/anchors.js';
import { SHELF_INFO } from '../furniture/bookshelf.js';

export function buildReferenceSection(scene, parent) {
  const root = new BABYLON.TransformNode('general_references_section', scene);
  root.parent = parent;

  // ── Material Helpers ────────────────────────────────────────────────────────
  const mat = (name, r, g, b, { spec = 0.05, power = 16, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_rs_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  const makeUnlitSignMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_unlit_' + name, scene);
    m.diffuseTexture = dt;
    m.emissiveTexture = dt;
    m.emissiveColor = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  const woodMahogany  = mat('wood_mahogany',  0.42, 0.19, 0.09, { spec: 0.28, power: 40 });
  const woodDark      = mat('wood_dark',      0.26, 0.11, 0.05, { spec: 0.20, power: 28 });
  const woodLawTable  = mat('wood_law_table', 0.22, 0.11, 0.06, { spec: 0.32, power: 48 }); // dark brown Law study tables
  const woodTable     = mat('wood_table',     0.72, 0.39, 0.18, { spec: 0.25, power: 36 }); // warm golden oak/teak
  const woodTrim      = mat('wood_trim',      0.30, 0.13, 0.06, { spec: 0.18, power: 32 }); // crown molding
  const maroonChair   = mat('maroon_chair',   0.45, 0.07, 0.11, { spec: 0.35, power: 44 }); // UB burgundy monobloc
  const greyChair     = mat('grey_chair',     0.42, 0.44, 0.46, { spec: 0.30, power: 36 }); // grey monobloc chair
  const metalGrey     = mat('metal_grey',     0.58, 0.61, 0.64, { spec: 0.35, power: 40, emi: [0.14, 0.15, 0.16] });
  const metalDark     = mat('metal_dark',     0.44, 0.47, 0.50, { spec: 0.30, power: 36, emi: [0.10, 0.11, 0.12] });
  const shelfLipRed   = mat('shelf_lip_red',  0.86, 0.12, 0.14, { spec: 0.35, power: 32 }); // vivid red shelf trims
  const whitePlaster  = mat('white_plaster',  0.95, 0.95, 0.93, { emi: [0.20, 0.20, 0.19] });
  const whitePlastic  = mat('white_plastic',  0.92, 0.92, 0.90, { spec: 0.40, power: 32 });
  const blackMat      = mat('black',          0.08, 0.08, 0.09, { spec: 0.30, power: 32 });
  const thesisMaroon  = mat('thesis_maroon',  0.38, 0.05, 0.08, { spec: 0.30, power: 36 }); // uniform burgundy hardbound
  const goldFoil      = mat('gold_foil',      0.88, 0.72, 0.22, { spec: 0.90, power: 64, emi: [0.15, 0.12, 0.03] });
  const paperMat      = mat('paper',          0.96, 0.95, 0.92, { emi: [0.12, 0.12, 0.11] });
  const trofferLight  = mat('troffer_light',  1.00, 0.98, 0.92, { emi: [0.95, 0.95, 0.90] });
  const screenGlow    = mat('screen_glow',    0.15, 0.25, 0.40, { emi: [0.20, 0.32, 0.50], spec: 0.6 });
  const clearGlass    = mat('clear_glass',    0.86, 0.92, 0.96, { spec: 0.90, power: 64, alpha: 0.22 });
  const darkWinGlass  = mat('dark_win_glass', 0.10, 0.12, 0.15, { spec: 0.85, power: 64, alpha: 0.78 });
  const skinTone      = mat('skin_nurse',     0.88, 0.70, 0.58, { spec: 0.15, power: 16 });
  const hairBlack     = mat('hair_black',     0.08, 0.07, 0.08, { spec: 0.20, power: 24 });
  const poloPeach     = mat('polo_peach',     0.94, 0.58, 0.44, { spec: 0.10, power: 16 });
  const poloWhite     = mat('polo_white',     0.96, 0.96, 0.95, { spec: 0.12, power: 16 });
  const poloBlack     = mat('polo_black',     0.12, 0.12, 0.14, { spec: 0.15, power: 16 });
  const shirtGreen    = mat('shirt_green',    0.12, 0.32, 0.18, { spec: 0.10, power: 16 });
  const shirtMaroon   = mat('shirt_maroon',   0.52, 0.10, 0.14, { spec: 0.10, power: 16 });
  const jeansBlue     = mat('jeans_blue',     0.22, 0.34, 0.50, { spec: 0.10, power: 12 });
  const jeansDark     = mat('jeans_dark',     0.16, 0.18, 0.24, { spec: 0.10, power: 12 });
  const clawClipMat   = mat('claw_clip_white', 0.98, 0.98, 0.98, { spec: 0.80, power: 64 });

  // ── Primitive Helpers ───────────────────────────────────────────────────────
  const box = (name, w, h, d, x, y, z, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('rs_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(x, y, z);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, x, y, z, m, coll = false, par = root, tess = 16) => {
    const c = BABYLON.MeshBuilder.CreateCylinder('rs_' + name, {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(x, y, z);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  const plane = (name, w, h, x, y, z, rotY, m, par = root) => {
    const p = BABYLON.MeshBuilder.CreatePlane('rs_' + name, { width: w, height: h }, scene);
    p.parent = par;
    p.position = new BABYLON.Vector3(x, y, z);
    p.rotation.y = rotY;
    p.material = m;
    return p;
  };

  // ── Monobloc Chair Builder (Authentic UB Burgundy/Maroon or Grey) ──────────
  const createMonoblocChair = (name, cx, cz, rotY, par = root, chairMat = maroonChair) => {
    const c = new BABYLON.TransformNode('chair_' + name, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(cx, 0, cz);
    c.rotation.y = rotY;

    const seatH = 0.44;
    box(`${name}_seat`, 0.44, 0.035, 0.42, 0, seatH, 0, chairMat, true, c);
    const back = box(`${name}_back`, 0.44, 0.42, 0.03, 0, seatH + 0.22, 0.19, chairMat, true, c);
    back.rotation.x = -0.12;
    box(`${name}_slot`, 0.22, 0.08, 0.035, 0, seatH + 0.22, 0.19, blackMat, false, c);

    const lH = seatH - 0.02;
    cyl(`${name}_l1`, 0.025, 0.02, lH, -0.18, lH / 2, -0.16, chairMat, true, c);
    cyl(`${name}_l2`, 0.025, 0.02, lH,  0.18, lH / 2, -0.16, chairMat, true, c);
    cyl(`${name}_l3`, 0.025, 0.02, lH, -0.18, lH / 2,  0.16, chairMat, true, c);
    cyl(`${name}_l4`, 0.025, 0.02, lH,  0.18, lH / 2,  0.16, chairMat, true, c);
    return c;
  };

  // ── Section Hitbox & Quest Registration ─────────────────────────────────────
  const sectionTrigger = BABYLON.MeshBuilder.CreateBox('section_ref_trigger', {
    width: 12.0, height: 2.8, depth: 9.0
  }, scene);
  sectionTrigger.parent = root;
  sectionTrigger.position = new BABYLON.Vector3(7.4, 1.4, 12.0);
  sectionTrigger.isVisible = false;
  sectionTrigger.checkCollisions = false;
  sectionTrigger.metadata = {
    type: 'section',
    id: 'section_reference',
    label: 'Law Library, General References & Undergraduate Theses',
  };

  // Procedural Slotted Angle-Iron Steel Post Texture (matching real punched grey steel uprights in Law Library, General References & Theses!)
  const dtSlotPost = new BABYLON.DynamicTexture('dt_slotted_post', { width: 64, height: 512 }, scene, false);
  const spCtx = dtSlotPost.getContext();
  spCtx.fillStyle = '#8b9298';
  spCtx.fillRect(0, 0, 64, 512);
  spCtx.fillStyle = '#33383e';
  for (let y = 8; y < 512; y += 14) {
    spCtx.beginPath();
    spCtx.roundRect(14, y, 12, 8, 4);
    spCtx.roundRect(38, y, 12, 8, 4);
    spCtx.fill();
  }
  dtSlotPost.update();
  const slottedPostMat = new BABYLON.StandardMaterial('mat_rs_slotted_post', scene);
  slottedPostMat.diffuseTexture = dtSlotPost;
  slottedPostMat.emissiveColor = new BABYLON.Color3(0.18, 0.19, 0.20);
  slottedPostMat.specularColor = new BABYLON.Color3(0.25, 0.25, 0.25);

  // ════════════════════════════════════════════════════════════════════════════
  // ZONE 1: LAW LIBRARY (media_1794980146804_20eef396.png & media_1794980167392_435d35fe.png)
  // Spans X = 0.42 -> 5.66, Z = 7.60 -> 15.65 (Two 2-Bay Windowed Mahogany Partitions + Fire Extinguisher Column!)
  // ════════════════════════════════════════════════════════════════════════════
  const buildLawLibrarySection = () => {
    const lawNode = new BABYLON.TransformNode('law_library_node', scene);
    lawNode.parent = root;

    const lawWestX = 0.42;  // Shared wall with Audio-Visual Room (eastRooms.js)!
    const lawPartZ = 15.65; // Flush with Audio-Visual Room North wall (Z = 15.65)!
    const lawBackZ = 7.60;
    const fireRed  = mat('law_fire_red', 0.82, 0.12, 0.14, { spec: 0.45, power: 36, emi: [0.10, 0.01, 0.01] });

    // 0. Warm Cream/Beige Ceramic Tile Threshold Strip along the front of the Law Library (Z = 15.10 -> 16.05, X = 0.42 -> 5.66)
    //    Matches the 2-tile-wide cream/tan tile border in front of the mahogany partitions in both photos!
    const dtCreamTile = new BABYLON.DynamicTexture('dt_rs_cream_tile', { width: 256, height: 256 }, scene, false);
    const ctCtx = dtCreamTile.getContext();
    ctCtx.fillStyle = '#e7d8c1';
    ctCtx.fillRect(0, 0, 256, 256);
    ctCtx.fillStyle = '#efe2ce';
    ctCtx.fillRect(4, 4, 248, 248);
    ctCtx.fillStyle = '#9c8d78';
    ctCtx.fillRect(0, 0, 256, 4);
    ctCtx.fillRect(0, 0, 4, 256);
    dtCreamTile.update();
    dtCreamTile.uScale = 5.24 / 0.42;
    dtCreamTile.vScale = 0.95 / 0.42;
    dtCreamTile.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    dtCreamTile.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    const creamTileMat = new BABYLON.StandardMaterial('mat_rs_cream_tile', scene);
    creamTileMat.diffuseTexture = dtCreamTile;
    creamTileMat.specularColor  = new BABYLON.Color3(0.45, 0.42, 0.38);
    creamTileMat.specularPower  = 48;
    const creamStrip = BABYLON.MeshBuilder.CreateGround('rs_law_cream_threshold', { width: 5.24, height: 0.95 }, scene);
    creamStrip.parent = lawNode;
    creamStrip.position = new BABYLON.Vector3((0.42 + 5.66) / 2, 0.004, 15.575);
    creamStrip.material = creamTileMat;

    // A. Right/West Wall Continuation (X = 0.42, Z = 7.60 -> 10.65) + Law-Side Cornice & Window Trim
    const rearWallLen = 10.65 - lawBackZ; // 3.05 m
    const rearWallMidZ = (lawBackZ + 10.65) / 2; // 9.125
    box('law_w_rear_ext', 0.10, CH, rearWallLen, lawWestX, CH / 2, rearWallMidZ, whitePlaster, true, lawNode);
    box('law_w_pilaster', 0.16, CH, 0.28, lawWestX + 0.06, CH / 2, 10.65, whitePlaster, false, lawNode);
    box('law_w_pil_cap',  0.22, 0.10, 0.34, lawWestX + 0.06, CH - 0.05, 10.65, woodTrim, false, lawNode);

    const fullWLen = lawPartZ - lawBackZ; // 8.05 m
    const fullWMidZ = (lawBackZ + lawPartZ) / 2; // 11.625
    box('law_w_crown',       0.08, 0.10, fullWLen, lawWestX + 0.05, CH - 0.05, fullWMidZ, woodTrim, false, lawNode);
    box('law_w_tray_border', 0.07, 0.08, fullWLen, lawWestX + 0.48, CH - 0.04, fullWMidZ, woodTrim, false, lawNode);
    box('law_w_sill', 0.08, 0.06, 2.34, lawWestX + 0.05, 1.04, 13.35, woodTrim, false, lawNode);
    box('law_w_head', 0.08, 0.06, 2.34, lawWestX + 0.05, 2.06, 13.35, woodTrim, false, lawNode);

    // B. Two 2-Bay Windowed Mahogany Partitions along Z = 15.65 + Left White Fire-Extinguisher Column!
    const baseH    = 0.96;
    const gFrameH  = 0.66;
    const totPartH = baseH + gFrameH; // 1.62 m
    const partD    = 0.09;

    // 1. Left 2-Bay Windowed Mahogany Partition (X = 3.32 -> 5.22, Z = 15.65 — Center Foreground of media_1794980167392_435d35fe.png!)
    const lpX1    = 3.32;
    const lpX2    = 5.22;
    const lpW     = lpX2 - lpX1; // 1.90 m (2 equal bays of 0.95 m: Right Bay X = 3.32 -> 4.27, Left Bay X = 4.27 -> 5.22)
    const lpMid   = (lpX1 + lpX2) / 2; // 4.27
    const lBay1M  = (lpX1 + lpMid) / 2; // 3.795 (Right Bay — has LAW LIBRARY sign & EBSCO EBOOKS poster!)
    const lBay2M  = (lpMid + lpX2) / 2; // 4.745 (Left Bay)

    box('law_part_l_base', lpW, baseH - 0.04, partD, lpMid, (baseH - 0.04) / 2 + 0.04, lawPartZ, woodMahogany, true, lawNode);
    box('law_part_l_pan1', 0.80, 0.72, 0.02, lBay1M, baseH / 2 + 0.02, lawPartZ + partD / 2, woodDark, false, lawNode);
    box('law_part_l_pan2', 0.80, 0.72, 0.02, lBay2M, baseH / 2 + 0.02, lawPartZ + partD / 2, woodDark, false, lawNode);
    box('law_part_l_sill', lpW + 0.04, 0.05, partD + 0.03, lpMid, baseH, lawPartZ, woodDark, false, lawNode);
    box('law_part_l_top',  lpW + 0.04, 0.06, partD + 0.03, lpMid, totPartH, lawPartZ, woodMahogany, false, lawNode);
    box('law_part_l_p1',   0.075, totPartH, partD + 0.02, lpX1 + 0.037, totPartH / 2, lawPartZ, woodMahogany, true, lawNode);
    box('law_part_l_p2',   0.075, totPartH, partD + 0.02, lpMid,        totPartH / 2, lawPartZ, woodMahogany, true, lawNode);
    box('law_part_l_p3',   0.075, totPartH, partD + 0.02, lpX2 - 0.037, totPartH / 2, lawPartZ, woodMahogany, true, lawNode);
    box('law_part_l_gl1',  0.86, gFrameH - 0.06, 0.02, lBay1M, baseH + gFrameH / 2, lawPartZ, clearGlass, false, lawNode);
    box('law_part_l_gl2',  0.86, gFrameH - 0.06, 0.02, lBay2M, baseH + gFrameH / 2, lawPartZ, clearGlass, false, lawNode);

    // Continuous Row of White SCRA Law Volumes with Black Top Spine Bands behind Left 2-Bay Partition (X = 3.75 -> 5.14, Z = 15.42)
    // Clearly visible through both glass bays in media_1794980167392_435d35fe.png!
    box('law_scra_shelf', 1.44, 0.03, 0.26, 4.44, baseH - 0.03, lawPartZ - 0.22, woodMahogany, false, lawNode);
    const numScra = 24;
    const scraSpan = 1.38;
    const scraThick = scraSpan / numScra;
    for (let s = 0; s < numScra; s++) {
      const sx = 3.75 + s * scraThick + scraThick / 2;
      const sh = (s < 3) ? 0.20 : (0.26 + (s % 3) * 0.01);
      box(`law_scra_bk_${s}`, scraThick * 0.86, sh, 0.20, sx, baseH + sh / 2 - 0.01, lawPartZ - 0.22, paperMat, false, lawNode);
      box(`law_scra_bd_${s}`, scraThick * 0.88, 0.024, 0.006, sx, baseH + sh - 0.04, lawPartZ - 0.118, blackMat, false, lawNode);
    }

    // "LAW LIBRARY" Plaque & "EBSCO EBOOKS / SCAN ME" QR Poster on Right Bay of Left Partition (X = 3.32 -> 4.27)
    const dtLawSign = new BABYLON.DynamicTexture('dt_rs_law_sign', { width: 512, height: 128 }, scene, false);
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
    plane('law_lib_sign_face', 0.34, 0.095, 3.92, baseH + 0.06, lawPartZ + 0.052, Math.PI, makeUnlitSignMat('law_sign', dtLawSign), lawNode);

    const dtEbsco = new BABYLON.DynamicTexture('dt_rs_ebsco', { width: 384, height: 512 }, scene, false);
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
    plane('law_ebsco_poster', 0.24, 0.34, 3.56, baseH + 0.32, lawPartZ + 0.052, Math.PI, makeUnlitSignMat('ebsco', dtEbsco), lawNode);

    // 1B. Large White Structural Column with Red Fire Extinguisher & "FIRE" Arrow Sign (X = 5.44, Z = 15.65 — Left Foreground of media_1794980167392_435d35fe.png!)
    const feColX = 5.44;
    const feColW = 0.44;
    box('law_fe_front_pillar', feColW, CH, feColW, feColX, CH / 2, lawPartZ, whitePlaster, true, lawNode);
    box('law_fe_pillar_crown', feColW + 0.08, 0.10, feColW + 0.08, feColX, CH - 0.05, lawPartZ, woodTrim, false, lawNode);
    box('law_fe_pillar_base',  feColW + 0.04, 0.09, feColW + 0.04, feColX, 0.045, lawPartZ, woodTrim, false, lawNode);

    // Red Fire Extinguisher Tank, White Label Wrap & Vertical Red/White "FIRE" Arrow Sign on North (+Z) Face of Column
    const feZ = lawPartZ + feColW / 2 + 0.07; // 15.94
    const extTank = cyl('law_fe_tank', 0.13, 0.13, 0.40, feColX + 0.04, 1.12, feZ, fireRed, false, lawNode);
    extTank.rotation.z = 0.12;
    const extWrap = cyl('law_fe_wrap', 0.134, 0.134, 0.18, feColX + 0.04, 1.10, feZ, paperMat, false, lawNode);
    extWrap.rotation.z = 0.12;
    cyl('law_fe_valve', 0.04, 0.04, 0.08, feColX + 0.02, 1.35, feZ, metalGrey, false, lawNode);
    cyl('law_fe_hose',  0.02, 0.02, 0.28, feColX + 0.10, 1.18, feZ, blackMat, false, lawNode);

    const dtFireSign = new BABYLON.DynamicTexture('dt_rs_fire_arrow', { width: 128, height: 256 }, scene, false);
    const fsCtx = dtFireSign.getContext();
    fsCtx.fillStyle = '#ffffff';
    fsCtx.fillRect(0, 0, 128, 256);
    fsCtx.strokeStyle = '#dc2626';
    fsCtx.lineWidth = 8;
    fsCtx.strokeRect(6, 6, 116, 244);
    fsCtx.fillStyle = '#dc2626';
    fsCtx.font = '900 28px "Arial Black", Arial, sans-serif';
    fsCtx.textAlign = 'center';
    fsCtx.fillText('FIRE', 64, 46);
    fsCtx.fillRect(52, 62, 24, 118);
    fsCtx.beginPath();
    fsCtx.moveTo(28, 175); fsCtx.lineTo(100, 175); fsCtx.lineTo(64, 232); fsCtx.closePath();
    fsCtx.fill();
    dtFireSign.update();
    plane('law_fe_arrow_sign', 0.09, 0.19, feColX - 0.02, 1.56, lawPartZ + feColW / 2 + 0.005, Math.PI, makeUnlitSignMat('fire_arrow', dtFireSign), lawNode);

    // 2. Right 2-Bay Glass-Topped Mahogany Partition (X = 0.56 -> 2.56, Z = 15.65 — media_1794980146804_20eef396.png!)
    //    Starts FLUSH against the East face of the Audio-Visual Room's white corner pilaster (X = 0.56)
    //    and leaves the Open Law Library Entrance Aisle at X = 2.56 -> 3.32!
    const rpX1    = 0.56;
    const rpX2    = 2.56;
    const rpW     = rpX2 - rpX1; // 2.00 m (2 equal bays of 1.00 m: Right Bay X = 0.56 -> 1.56, Left Bay X = 1.56 -> 2.56)
    const rpMid   = (rpX1 + rpX2) / 2; // 1.56
    const bay1Mid = (rpX1 + rpMid) / 2; // 1.06 (Right Bay)
    const bay2Mid = (rpMid + rpX2) / 2; // 2.06 (Left Bay)

    box('law_part_r_base', rpW, baseH - 0.04, partD, rpMid, (baseH - 0.04) / 2 + 0.04, lawPartZ, woodMahogany, true, lawNode);
    box('law_part_r_pan1', 0.84, 0.72, 0.02, bay2Mid, baseH / 2 + 0.02, lawPartZ + partD / 2, woodDark, false, lawNode);
    box('law_part_r_pan2', 0.84, 0.72, 0.02, bay1Mid, baseH / 2 + 0.02, lawPartZ + partD / 2, woodDark, false, lawNode);
    box('law_part_r_sill', rpW + 0.04, 0.05, partD + 0.03, rpMid, baseH, lawPartZ, woodDark, false, lawNode);
    box('law_part_r_top',  rpW + 0.04, 0.06, partD + 0.03, rpMid, totPartH, lawPartZ, woodMahogany, false, lawNode);
    box('law_part_r_p1',   0.075, totPartH, partD + 0.02, rpX2 - 0.037, totPartH / 2, lawPartZ, woodMahogany, true, lawNode);
    box('law_part_r_p2',   0.075, totPartH, partD + 0.02, rpMid,        totPartH / 2, lawPartZ, woodMahogany, true, lawNode);
    box('law_part_r_p3',   0.075, totPartH, partD + 0.02, rpX1 + 0.037, totPartH / 2, lawPartZ, woodMahogany, true, lawNode);
    box('law_part_r_gl1',  0.90, gFrameH - 0.06, 0.02, bay2Mid, baseH + gFrameH / 2, lawPartZ, clearGlass, false, lawNode);
    box('law_part_r_gl2',  0.90, gFrameH - 0.06, 0.02, bay1Mid, baseH + gFrameH / 2, lawPartZ, clearGlass, false, lawNode);

    // (a) Behind Right Glass Bay (X = 0.62 -> 1.50, Z = 15.41): Dense Row of White Vertical Archival Folders / Issues
    box('law_wb_shelf', 0.92, 0.03, 0.30, bay1Mid, baseH - 0.04, lawPartZ - 0.24, woodMahogany, false, lawNode);
    box('law_wb_cheek', 0.38, 0.28, 0.03, bay1Mid - 0.08, baseH + 0.14, lawPartZ - 0.42, woodMahogany, false, lawNode);
    const numWb = 26;
    const wbSpan = 0.86;
    const wbThick = wbSpan / numWb;
    for (let b = 0; b < numWb; b++) {
      const bx = 0.63 + b * wbThick + wbThick / 2;
      const bh = 0.26 + (b % 3) * 0.008;
      const isLeaning = (b >= 19);
      const fld = box(`law_wb_${b}`, wbThick * 0.84, bh, 0.22, bx + (isLeaning ? 0.02 : 0), baseH + bh / 2 - 0.02, lawPartZ - 0.24, paperMat, false, lawNode);
      if (isLeaning) fld.rotation.z = 0.22;
    }

    // (b) Behind Left Glass Bay (X = 2.08, Z = 14.88): Slanted-Top Wooden "SIGNATURE PLEASE" Logbook Lectern Desk
    const pdX = 2.08;
    const pdZ = 14.88;
    box('law_podium_body', 0.46, 0.96, 0.88, pdX, 0.48, pdZ, woodMahogany, true, lawNode);
    const pdTop = box('law_podium_top', 0.52, 0.035, 0.94, pdX, 0.98, pdZ, woodDark, false, lawNode);
    pdTop.rotation.z = -0.18;
    const pdBook = box('law_podium_book', 0.28, 0.02, 0.40, pdX + 0.02, 1.01, pdZ - 0.14, paperMat, false, lawNode);
    pdBook.rotation.z = -0.18;
    const pdTent = box('law_podium_tent', 0.10, 0.11, 0.24, pdX - 0.04, 1.05, pdZ + 0.16, whitePlastic, false, lawNode);
    pdTent.rotation.z = -0.18;
    createMonoblocChair('law_podium_chair', 1.82, 15.22, -0.4, lawNode);

    // C. Three 6-Tier Punched Grey Slotted-Steel Law Book Stacks (X = 0.96, X = 1.84, X = 2.72, Z = 9.20 -> 14.35)
    //    Matches Both media_1794980146804_20eef396.png AND the 3 slotted-steel stacks visible on the right of media_1794980167392_435d35fe.png!
    const lStackZ0 = 9.20;
    const lStackZ1 = 14.35;
    const lStackLen = lStackZ1 - lStackZ0;
    const lStackMidZ = (lStackZ0 + lStackZ1) / 2;
    const lStackH = 2.22;
    const lStackD = 0.42;
    const lStackLevels = [0.18, 0.56, 0.94, 1.32, 1.70, 2.08];

    const buildLawStack = (name, sx) => {
      const sNode = new BABYLON.TransformNode('rs_' + name, scene);
      sNode.parent = lawNode;
      [lStackZ0, lStackZ0 + 1.72, lStackZ0 + 3.44, lStackZ1].forEach((zp, idx) => {
        box(`${name}_pw_${idx}`, 0.04, lStackH, 0.04, sx - lStackD / 2 + 0.02, lStackH / 2, zp, slottedPostMat, true, sNode);
        box(`${name}_pe_${idx}`, 0.04, lStackH, 0.04, sx + lStackD / 2 - 0.02, lStackH / 2, zp, slottedPostMat, true, sNode);
      });
      lStackLevels.forEach((sy, lIdx) => {
        box(`${name}_pl_${lIdx}`, lStackD, 0.03, lStackLen, sx, sy, lStackMidZ, metalGrey, true, sNode);
        box(`${name}_tie_${lIdx}`, lStackD, 0.042, 0.02, sx, sy, lStackZ1 + 0.005, slottedPostMat, false, sNode);
        if (lIdx < 5) {
          box(`${name}_br1_${lIdx}`, lStackD, 0.032, 0.018, sx, sy + 0.14, lStackZ1 + 0.005, slottedPostMat, false, sNode);
          box(`${name}_br2_${lIdx}`, lStackD, 0.032, 0.018, sx, sy + 0.26, lStackZ1 + 0.005, slottedPostMat, false, sNode);
          const numVols = 22;
          const vThick = (lStackLen - 0.16) / numVols;
          for (let v = 0; v < numVols; v++) {
            const vz = lStackZ0 + 0.08 + v * vThick + vThick / 2;
            const vh = 0.29 + (v % 2) * 0.01;
            box(`${name}_vol_${lIdx}_${v}`, lStackD - 0.06, vh, vThick * 0.90, sx, sy + vh / 2 + 0.015, vz, thesisMaroon, false, sNode);
            box(`${name}_gld_${lIdx}_${v}`, lStackD - 0.05, 0.014, vThick * 0.85, sx, sy + vh * 0.78, vz, goldFoil, false, sNode);
          }
        }
      });
    };
    buildLawStack('law_stack_door',  2.72);
    buildLawStack('law_stack_inner', 1.84);
    buildLawStack('law_stack_outer', 0.96);

    // D. Dark-Brown Law Library Study Tables & Maroon Monobloc Chairs (X = 4.18, Z = 13.75 & 11.65)
    //    Positioned directly behind the Left 2-Bay Partition (X = 3.32 -> 5.22) as seen in media_1794980167392_435d35fe.png!
    const buildLawTable = (name, tx, tz) => {
      const tW = 1.22;
      const tD = 0.76;
      const tH = 0.74;
      box(`${name}_top`, tW, 0.04, tD, tx, tH - 0.02, tz, woodLawTable, true, lawNode);
      box(`${name}_lw`,  0.04, tH - 0.04, tD - 0.04, tx - tW / 2 + 0.03, (tH - 0.04) / 2, tz, woodLawTable, true, lawNode);
      box(`${name}_le`,  0.04, tH - 0.04, tD - 0.04, tx + tW / 2 - 0.03, (tH - 0.04) / 2, tz, woodLawTable, true, lawNode);
      box(`${name}_mod`, tW - 0.08, 0.42, 0.03, tx, tH - 0.24, tz, woodLawTable, false, lawNode);
      createMonoblocChair(`${name}_cn1`, tx - 0.30, tz + 0.44, 0, lawNode);
      createMonoblocChair(`${name}_cn2`, tx + 0.30, tz + 0.44, 0, lawNode);
      createMonoblocChair(`${name}_cs1`, tx - 0.30, tz - 0.44, Math.PI, lawNode);
      createMonoblocChair(`${name}_cs2`, tx + 0.30, tz - 0.44, Math.PI, lawNode);
    };
    buildLawTable('law_t_fg',   4.18, 13.75);
    buildLawTable('law_t_mid',  4.18, 11.65);
    buildLawTable('law_t_rear', 3.75, 8.65);

    // Seated students at rear Law table (media_1794980167392_435d35fe.png center background)
    box('law_rst1_torso', 0.28, 0.34, 0.18, 3.25, 0.68, 8.65, greyChair, false, lawNode);
    const lrh1 = BABYLON.MeshBuilder.CreateSphere('rs_lrh1', { diameter: 0.17 }, scene);
    lrh1.parent = lawNode; lrh1.position.set(3.25, 0.96, 8.65); lrh1.material = hairBlack;
    box('law_rst2_torso', 0.28, 0.34, 0.18, 4.25, 0.68, 8.65, poloWhite, false, lawNode);
    const lrh2 = BABYLON.MeshBuilder.CreateSphere('rs_lrh2', { diameter: 0.17 }, scene);
    lrh2.parent = lawNode; lrh2.position.set(4.25, 0.96, 8.65); lrh2.material = hairBlack;

    // E. Interior White Structural Pillar (X = 4.98, Z = 11.45) & Brown Computer Monitor Carrel (X = 4.95, Z = 10.15)
    box('law_pillar_body',  0.38, CH, 0.38, 4.98, CH / 2, 11.45, whitePlaster, true, lawNode);
    box('law_pillar_crown', 0.44, 0.10, 0.44, 4.98, CH - 0.05, 11.45, woodTrim, false, lawNode);
    box('law_pillar_sheet', 0.16, 0.22, 0.005, 4.98, 1.48, 11.45 + 0.195, paperMat, false, lawNode);

    box('law_pc_desk',   0.52, 0.74, 0.66, 4.95, 0.37, 10.15, woodMahogany, true, lawNode);
    box('law_pc_hood_s', 0.52, 0.36, 0.03, 4.95, 0.74 + 0.18, 10.15 - 0.31, woodMahogany, false, lawNode);
    box('law_pc_hood_n', 0.52, 0.36, 0.03, 4.95, 0.74 + 0.18, 10.15 + 0.31, woodMahogany, false, lawNode);
    box('law_pc_mon',    0.04, 0.30, 0.42, 5.00, 0.74 + 0.19, 10.15, blackMat, false, lawNode);

    // F. South Back Wall Window with Vertical Blinds & Wall Box AC Unit (Z = 7.60, media_1794980167392_435d35fe.png background!)
    const dtBlinds = new BABYLON.DynamicTexture('dt_rs_law_blinds', { width: 512, height: 256 }, scene, false);
    const blCtx = dtBlinds.getContext();
    blCtx.fillStyle = '#ead7c3';
    blCtx.fillRect(0, 0, 512, 256);
    blCtx.strokeStyle = '#c8b29b';
    blCtx.lineWidth = 3;
    for (let x = 0; x < 512; x += 16) {
      blCtx.beginPath(); blCtx.moveTo(x, 0); blCtx.lineTo(x, 256); blCtx.stroke();
    }
    blCtx.strokeStyle = '#94a3b8';
    blCtx.lineWidth = 8;
    blCtx.strokeRect(4, 4, 504, 248);
    blCtx.strokeRect(170, 4, 172, 248);
    dtBlinds.update();
    plane('law_south_win', 1.35, 0.80, 3.85, 1.82, lawBackZ + 0.015, 0, makeUnlitSignMat('law_blinds', dtBlinds), lawNode);
    box('law_box_ac', 0.52, 0.36, 0.20, 4.85, 2.08, lawBackZ + 0.10, whitePlastic, false, lawNode);
  };
  buildLawLibrarySection();

  // ════════════════════════════════════════════════════════════════════════════
  // ZONE 2: GENERAL REFERENCES (Photo 3 — Middle Section, X = 5.35 -> 7.95)
  // ════════════════════════════════════════════════════════════════════════════
  const aisleX      = 6.85;
  const leftStackX  = 7.65; // Screen LEFT when looking South (Yaw 174°); outer left face at X = 7.94
  const rightStackX = 6.05; // Screen RIGHT when looking South (Yaw 174°); outer right face at X = 5.76
  const shelfLen    = 4.80;
  const zStart      = 9.65;
  const zEnd        = 14.45;
  const shelfH      = 2.26;
  const shelfD      = 0.58;
  const numBays     = 3;
  const bayLen      = shelfLen / numBays;
  const shelfLevels = [0.16, 0.54, 0.92, 1.30, 1.68, 2.06];

  const buildGeneralReferencesStacks = () => {
    const stacksNode = new BABYLON.TransformNode('gen_ref_stacks_node', scene);
    stacksNode.parent = root;

    const leftShelfIds  = ['shelf_1_12', 'shelf_1_8', 'shelf_1_4'];
    const rightShelfIds = ['shelf_2_12', 'shelf_2_8', 'shelf_2_4'];

    // Authentic Reference / Encyclopedia Spine Colors (dark navy, charcoal, crimson, cream, slate, leather)
    const refSpinePalette = [
      mat('ref_sp_navy',    0.13, 0.18, 0.28, { emi: [0.03, 0.04, 0.07] }),
      mat('ref_sp_char',    0.18, 0.19, 0.22, { emi: [0.04, 0.04, 0.05] }),
      mat('ref_sp_crimson', 0.56, 0.14, 0.16, { emi: [0.08, 0.02, 0.02] }),
      mat('ref_sp_cream',   0.86, 0.83, 0.76, { emi: [0.12, 0.11, 0.10] }),
      mat('ref_sp_slate',   0.32, 0.36, 0.40, { emi: [0.05, 0.06, 0.07] }),
      mat('ref_sp_forest',  0.16, 0.32, 0.22, { emi: [0.03, 0.06, 0.04] }),
      mat('ref_sp_leather', 0.42, 0.26, 0.18, { emi: [0.06, 0.04, 0.02] }),
      mat('ref_sp_maroon',  0.46, 0.12, 0.15, { emi: [0.07, 0.02, 0.02] }),
    ];

    const buildMetalShelf = (name, shelfX, isEastStack) => {
      const sRoot = new BABYLON.TransformNode(name, scene);
      sRoot.parent = stacksNode;

      const zPosts = [zStart, zStart + bayLen, zStart + 2 * bayLen, zEnd];
      zPosts.forEach((zp, pIdx) => {
        const isFront = (pIdx === 3);
        const pMat = isFront ? slottedPostMat : metalGrey;
        box(`${name}_post_w_${pIdx}`, 0.052, shelfH, 0.052, shelfX - shelfD / 2 + 0.026, shelfH / 2, zp, pMat, true, sRoot);
        box(`${name}_post_e_${pIdx}`, 0.052, shelfH, 0.052, shelfX + shelfD / 2 - 0.026, shelfH / 2, zp, pMat, true, sRoot);
      });

      // Top horizontal frame rail & corner gussets on North endcap
      box(`${name}_top_rail_n`, shelfD, 0.048, 0.03, shelfX, shelfH - 0.024, zEnd + 0.005, slottedPostMat, false, sRoot);
      box(`${name}_bot_rail_n`, shelfD, 0.042, 0.03, shelfX, 0.16,           zEnd + 0.005, slottedPostMat, false, sRoot);

      // Center longitudinal divider panel inside double-sided rack (stop 0.25m before North endcap so endcap is bright!)
      box(`${name}_center_div`, 0.012, shelfH - 0.16, shelfLen - 0.32, shelfX, shelfH / 2, zStart + (shelfLen - 0.28) / 2, metalGrey, false, sRoot);

      shelfLevels.forEach((sy, sIdx) => {
        box(`${name}_plank_${sIdx}`, shelfD - 0.02, 0.028, shelfLen, shelfX, sy, zStart + shelfLen / 2, metalGrey, true, sRoot);
        // Red shelf-edge strip facing the central aisle (visible on inner shelf edges in Photo 3!)
        const lipX = isEastStack ? (shelfX - shelfD / 2 + 0.005) : (shelfX + shelfD / 2 - 0.005);
        box(`${name}_lip_${sIdx}`, 0.012, 0.024, shelfLen - 0.04, lipX, sy, zStart + shelfLen / 2, shelfLipRed, false, sRoot);
      });

      const bayShelfIds = isEastStack ? leftShelfIds : rightShelfIds;

      for (let bay = 0; bay < numBays; bay++) {
        const bzMid = zStart + bay * bayLen + bayLen / 2;
        const shelfId = bayShelfIds[bay];
        const info = SHELF_INFO[shelfId] || null;

        // Leave last 0.24m at North endcap (bay === 2) free for the dedicated endcap display books!
        const bayBookSpan = (bay === numBays - 1) ? (bayLen - 0.26) : (bayLen - 0.08);

        shelfLevels.forEach((sy, sIdx) => {
          if (sIdx === 0 || sIdx === 5) return; // Bottom base shelf is open grey steel; top canopy is frame
          const numBooks = (bay === numBays - 1) ? 12 : 15;
          const bookThick = bayBookSpan / numBooks;

          for (let b = 0; b < numBooks; b++) {
            const bkZ = zStart + bay * bayLen + 0.04 + b * bookThick + bookThick / 2;
            const bkH = 0.28 + ((b * 3 + sIdx * 2) % 4) * 0.015;
            const bkD = shelfD - 0.08;
            const cMat = refSpinePalette[(b * 3 + sIdx * 5 + bay * 2) % refSpinePalette.length];

            const bMesh = box(`${name}_bk_${bay}_${sIdx}_${b}`, bkD, bkH, bookThick * 0.90, shelfX, sy + bkH / 2 + 0.014, bkZ, cMat, false, sRoot);
            bMesh.isPickable = Boolean(info);

            // White & red call-number spine tag facing the central aisle
            const tagX = isEastStack ? (shelfX - bkD / 2 - 0.002) : (shelfX + bkD / 2 + 0.002);
            box(`${name}_tag_${bay}_${sIdx}_${b}`, 0.004, 0.032, bookThick * 0.72, tagX, sy + 0.045, bkZ, paperMat, false, sRoot);
            box(`${name}_rtag_${bay}_${sIdx}_${b}`, 0.005, 0.012, bookThick * 0.72, tagX, sy + 0.022, bkZ, shelfLipRed, false, sRoot);
          }
        });

        if (info) {
          const trigX = isEastStack ? (shelfX - 0.45) : (shelfX + 0.45);
          const trigger = BABYLON.MeshBuilder.CreateBox(`trigger_${shelfId}`, {
            width: 0.90, height: 2.20, depth: bayLen - 0.10
          }, scene);
          trigger.parent = sRoot;
          trigger.position = new BABYLON.Vector3(trigX, 1.10, bzMid);
          trigger.isVisible = false;
          trigger.isPickable = true;
          trigger.checkCollisions = false;
          trigger.metadata = {
            type: 'bookshelf',
            shelfId: info.id,
            label: info.label,
            category: info.category,
            dewey: info.dewey,
            position: new BABYLON.Vector3(trigX, 1.10, bzMid),
          };
        }
      }

      return sRoot;
    };

    buildMetalShelf('gen_ref_left',  leftStackX,  true);
    buildMetalShelf('gen_ref_right', rightStackX, false);

    // North Endcap Slotted Horizontal Tie Bars & Retaining Straps (Photo 3 Authentic Slotted-Steel Detail!)
    [leftStackX, rightStackX].forEach((sx, sIdx) => {
      shelfLevels.forEach((sy, lIdx) => {
        box(`endcap_tie_${sIdx}_${lIdx}`, shelfD, 0.044, 0.022, sx, sy, zEnd + 0.006, slottedPostMat, false, stacksNode);
        if (lIdx > 0 && lIdx < 5) {
          box(`endcap_brace_${sIdx}_${lIdx}`, shelfD, 0.038, 0.018, sx, sy + 0.19, zEnd + 0.006, slottedPostMat, false, stacksNode);
        }
      });
    });

    // Laminated Placard: "THIS SECTION FOLLOWS OPEN SHELF SYSTEM" on Left Shelf North Endcap
    const placardW = 0.42;
    const placardH = 0.34;
    const placardY = 1.48;
    const placardZ = zEnd + 0.022;

    box('placard_open_shelf_base', placardW, placardH, 0.008, leftStackX, placardY, placardZ, whitePlastic, false, stacksNode);

    const dtOpenShelf = new BABYLON.DynamicTexture('dt_open_shelf', { width: 512, height: 440 }, scene, false);
    const osCtx = dtOpenShelf.getContext();
    osCtx.fillStyle = '#ffffff';
    osCtx.fillRect(0, 0, 512, 440);
    osCtx.lineWidth = 8;
    osCtx.strokeStyle = '#c8aa78';
    osCtx.strokeRect(8, 8, 496, 424);

    osCtx.fillStyle = '#7a1827';
    osCtx.beginPath();
    osCtx.arc(64, 64, 34, 0, Math.PI * 2);
    osCtx.fill();
    osCtx.fillStyle = '#ffd700';
    osCtx.font = 'bold 16px Arial, sans-serif';
    osCtx.textAlign = 'center';
    osCtx.fillText('UB', 64, 70);

    osCtx.fillStyle = '#334155';
    osCtx.font = 'bold 20px Arial, sans-serif';
    osCtx.fillText('THIS SECTION', 165, 130);
    osCtx.fillText('FOLLOWS', 165, 160);
    osCtx.fillStyle = '#1d4ed8';
    osCtx.font = '900 34px "Arial Black", Arial, sans-serif';
    osCtx.fillText('OPEN', 165, 210);
    osCtx.fillText('SHELF', 165, 255);
    osCtx.fillStyle = '#334155';
    osCtx.font = 'bold 22px Arial, sans-serif';
    osCtx.fillText('SYSTEM', 165, 295);

    osCtx.fillStyle = '#b48246';
    osCtx.fillRect(290, 90, 190, 260);
    osCtx.fillStyle = '#5c3a18';
    for (let r = 0; r < 4; r++) {
      osCtx.fillRect(298, 100 + r * 62, 174, 50);
      const bCols = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
      for (let b = 0; b < 8; b++) {
        osCtx.fillStyle = bCols[(b + r * 2) % bCols.length];
        osCtx.fillRect(304 + b * 20, 106 + r * 62, 16, 44);
      }
      osCtx.fillStyle = '#5c3a18';
    }
    dtOpenShelf.update();

    const openShelfMat = makeUnlitSignMat('open_shelf', dtOpenShelf);
    plane('placard_open_shelf_face', placardW - 0.01, placardH - 0.01, leftStackX, placardY, placardZ + 0.005, Math.PI, openShelfMat, stacksNode);

    // Screen-Left Shelf Endcap Volumes (leftStackX = 7.65, all 4 active tiers filled behind the slotted bars!)
    box('endcap_l_top_tan', 0.16, 0.32, 0.18, leftStackX + 0.14, 1.68 + 0.17,  zEnd - 0.11, mat('hiw_tan', 0.78, 0.65, 0.48, { emi: [0.10, 0.08, 0.05] }), false, stacksNode);
    box('endcap_l_top_red', 0.08, 0.33, 0.18, leftStackX + 0.02, 1.68 + 0.175, zEnd - 0.11, mat('hiw_red', 0.62, 0.15, 0.13, { emi: [0.08, 0.02, 0.02] }), false, stacksNode);
    box('endcap_l_top_blk', 0.22, 0.33, 0.18, leftStackX - 0.13, 1.68 + 0.175, zEnd - 0.11, mat('hiw_blk', 0.20, 0.22, 0.25, { emi: [0.04, 0.04, 0.05] }), false, stacksNode);
    box('endcap_l_l4_1',    0.22, 0.30, 0.18, leftStackX + 0.12, 1.30 + 0.16,  zEnd - 0.11, paperMat, false, stacksNode);
    box('endcap_l_l4_2',    0.22, 0.30, 0.18, leftStackX - 0.12, 1.30 + 0.16,  zEnd - 0.11, mat('el_42', 0.22, 0.28, 0.38, { emi: [0.04, 0.05, 0.07] }), false, stacksNode);
    box('endcap_l_mid_1',   0.22, 0.31, 0.18, leftStackX + 0.12, 0.92 + 0.165, zEnd - 0.11, mat('el_m1', 0.18, 0.22, 0.30, { emi: [0.04, 0.05, 0.07] }), false, stacksNode);
    box('endcap_l_mid_2',   0.22, 0.31, 0.18, leftStackX - 0.12, 0.92 + 0.165, zEnd - 0.11, mat('el_m2', 0.16, 0.25, 0.42, { emi: [0.04, 0.06, 0.10] }), false, stacksNode);
    box('endcap_l_low_1',   0.22, 0.32, 0.18, leftStackX + 0.12, 0.54 + 0.17,  zEnd - 0.11, mat('el_l1', 0.38, 0.28, 0.20, { emi: [0.06, 0.04, 0.03] }), false, stacksNode);
    box('endcap_l_low_2',   0.20, 0.29, 0.18, leftStackX - 0.12, 0.54 + 0.155, zEnd - 0.11, paperMat, false, stacksNode);

    // Screen-Right Shelf Endcap Volumes ("Soups" & red/white reference volumes on rightStackX = 6.05)
    box('endcap_r_top_1', 0.22, 0.31, 0.18, rightStackX + 0.12, 1.68 + 0.165, zEnd - 0.11, mat('er_t1', 0.26, 0.24, 0.22, { emi: [0.05, 0.05, 0.04] }), false, stacksNode);
    box('endcap_r_top_2', 0.22, 0.31, 0.18, rightStackX - 0.12, 1.68 + 0.165, zEnd - 0.11, mat('er_t2', 0.80, 0.18, 0.18, { emi: [0.12, 0.03, 0.03] }), false, stacksNode);
    box('endcap_r_l4_1',  0.22, 0.30, 0.18, rightStackX + 0.12, 1.30 + 0.16,  zEnd - 0.11, mat('er_41', 0.68, 0.16, 0.18, { emi: [0.10, 0.02, 0.03] }), false, stacksNode);
    box('endcap_r_l4_2',  0.22, 0.30, 0.18, rightStackX - 0.12, 1.30 + 0.16,  zEnd - 0.11, paperMat, false, stacksNode);
    box('endcap_r_l3_1',  0.22, 0.31, 0.18, rightStackX + 0.12, 0.92 + 0.165, zEnd - 0.11, paperMat, false, stacksNode);
    box('endcap_r_l3_2',  0.22, 0.31, 0.18, rightStackX - 0.12, 0.92 + 0.165, zEnd - 0.11, mat('er_32', 0.38, 0.16, 0.18, { emi: [0.06, 0.02, 0.03] }), false, stacksNode);
    box('endcap_r_l2_1',  0.22, 0.32, 0.18, rightStackX + 0.12, 0.54 + 0.17,  zEnd - 0.11, mat('er_21', 0.18, 0.28, 0.44, { emi: [0.04, 0.06, 0.10] }), false, stacksNode);
    box('endcap_r_l2_2',  0.22, 0.31, 0.18, rightStackX - 0.12, 0.54 + 0.165, zEnd - 0.11, mat('er_22', 0.76, 0.14, 0.16, { emi: [0.10, 0.02, 0.02] }), false, stacksNode);
  };
  buildGeneralReferencesStacks();

  // ─── Suspended Overhead Sign: "GENERAL REFERENCES" & Ceiling Fans ──────────
  const addCeilingOrbitFan = (name, fx, fz) => {
    const fanNode = new BABYLON.TransformNode('fan_' + name, scene);
    fanNode.parent = root;
    const fY = 2.82;
    cyl(`${name}_base`,  0.22, 0.22, 0.08, fx, CH - 0.04, fz, whitePlastic, false, fanNode);
    cyl(`${name}_rod`,   0.04, 0.04, 0.26, fx, CH - 0.17, fz, whitePlastic, false, fanNode);
    cyl(`${name}_motor`, 0.16, 0.16, 0.12, fx, fY,        fz, metalGrey,    false, fanNode);
    cyl(`${name}_cage`,  0.48, 0.48, 0.08, fx, fY - 0.06, fz, mat(`${name}_cg`, 0.85, 0.87, 0.90, { spec: 0.5 }), false, fanNode, 24);
    cyl(`${name}_hub`,   0.10, 0.10, 0.04, fx, fY - 0.07, fz, whitePlastic, false, fanNode);
    const rotor = new BABYLON.TransformNode('rotor_' + name, scene);
    rotor.parent = fanNode;
    rotor.position.set(fx, fY - 0.06, fz);
    for (let b = 0; b < 3; b++) {
      const blade = box(`${name}_bl_${b}`, 0.19, 0.01, 0.06, 0, 0, 0, mat(`${name}_blm`, 0.30, 0.45, 0.65), false, rotor);
      blade.rotation.y = (b * Math.PI * 2) / 3;
    }
    scene.onBeforeRenderObservable.add(() => {
      rotor.rotation.y += 0.06;
    });
  };

  const buildGeneralReferencesOverhead = () => {
    const signZ  = 13.95;
    const signY  = 2.52;
    const width  = 0.88;
    const height = 0.20;
    const signD  = 0.025;

    box('gen_ref_main_board', width, height, signD, aisleX, signY, signZ, whitePlaster);

    const dtGenRef = new BABYLON.DynamicTexture('dt_sign_gen_ref_main', { width: 1024, height: 256 }, scene, false);
    const grCtx = dtGenRef.getContext();
    grCtx.fillStyle = '#ffffff';
    grCtx.fillRect(0, 0, 1024, 256);
    grCtx.lineWidth = 10;
    grCtx.strokeStyle = '#a31c2c';
    grCtx.strokeRect(6, 6, 1012, 244);

    grCtx.textAlign = 'center';
    grCtx.textBaseline = 'middle';
    grCtx.fillStyle = '#9e1b24';
    grCtx.font = '900 84px "Arial Black", Arial, sans-serif';
    grCtx.fillText('GENERAL REFERENCES', 512, 130);
    dtGenRef.update();

    const genRefSignMat = makeUnlitSignMat('gen_ref_main_sign', dtGenRef);
    plane('gen_ref_front', width - 0.01, height - 0.01, aisleX, signY, signZ + signD / 2 + 0.003, Math.PI, genRefSignMat);
    plane('gen_ref_back',  width - 0.01, height - 0.01, aisleX, signY, signZ - signD / 2 - 0.003, 0,       genRefSignMat);

    const rodH = CH - (signY + height / 2);
    const rodY = signY + height / 2 + rodH / 2;
    cyl('gen_ref_rod_l', 0.008, 0.008, rodH, aisleX - width * 0.38, rodY, signZ, metalGrey);
    cyl('gen_ref_rod_r', 0.008, 0.008, rodH, aisleX + width * 0.38, rodY, signZ, metalGrey);

    addCeilingOrbitFan('law_front', 3.55, 13.80);
    addCeilingOrbitFan('law_rear',  3.55, 10.80);
    addCeilingOrbitFan('gr_front',  aisleX + 0.18, 14.55);
    addCeilingOrbitFan('gr_rear',   aisleX - 0.10, 11.40);
    addCeilingOrbitFan('th_main',   9.95, 13.20);
    addCeilingOrbitFan('th_rear',   8.60, 10.40);
  };
  buildGeneralReferencesOverhead();

  // ─── Foreground Varnished Mahogany Low Counters (Photo 3 & Photo 4) ────────
  const buildAisleForegroundBarrier = () => {
    const bH = 0.78;
    const bD = 0.36;

    const barNode = new BABYLON.TransformNode('aisle_barrier_node', scene);
    barNode.parent = root;

    // A. Photo 3 Bottom Foreground Counter (in front of Right Shelf & Central Aisle: X = 5.66 -> 7.24, Z = 15.65)
    // Flush with the East face (X = 5.66) of the X = 5.44 Fire Extinguisher pillar and leaves the Left "OPEN SHELF SYSTEM" rack (X = 7.36 -> 7.94) 100% open!
    const rW = 1.58;
    const rX = 5.66 + rW / 2; // 6.45
    box('aisle_bar_r_body', rW, bH - 0.04, bD, rX, (bH - 0.04) / 2, 15.65, woodMahogany, true, barNode);
    box('aisle_bar_r_top',  rW + 0.03, 0.04, bD + 0.03, rX, bH - 0.02, 15.65, woodMahogany, true, barNode);
    box('aisle_bar_r_kick', rW, 0.08, bD - 0.04, rX, 0.04, 15.65, woodDark, false, barNode);

    // B. Photo 4 Bottom-Left Foreground Low Counter (X = 10.15, Z = 14.72 -> 16.38, parallel to Table 1 & Theses Counter):
    const lNode = new BABYLON.TransformNode('theses_fg_bar_node', scene);
    lNode.parent = barNode;
    lNode.position.set(10.15, 0, 15.55);
    lNode.rotation.y = 0;
    const lLen = 1.65;
    box('aisle_bar_l_body', bD, bH - 0.04, lLen, 0, (bH - 0.04) / 2, 0, woodMahogany, true, lNode);
    box('aisle_bar_l_top',  bD + 0.03, 0.04, lLen + 0.03, 0, bH - 0.02, 0, woodMahogany, true, lNode);
    box('aisle_bar_l_kick', bD - 0.04, 0.08, lLen, 0, 0.04, 0, woodDark, false, lNode);
  };
  buildAisleForegroundBarrier();

  // ─── Right Side Low Reference Bookcase & Window Frame (Photo D Left Edge & Photo 3 Right Edge at X = 5.44) ─
  // Shared transparent window divider extending South from the X = 5.44 Fire Extinguisher column between General References and Law Library!
  const buildRightLowBookcase = () => {
    const bcX = 5.44;
    const bcZ = 13.70;
    const bcD = 0.34;
    const bcL = 3.44;
    const bcH = 1.09;

    const bcNode = new BABYLON.TransformNode('low_bookcase_node', scene);
    bcNode.parent = root;

    box('low_bc_body', bcD, bcH, bcL, bcX, bcH / 2, bcZ, woodMahogany, true, bcNode);
    box('low_bc_top',  bcD + 0.04, 0.04, bcL + 0.04, bcX, bcH + 0.02, bcZ, woodMahogany, true, bcNode);

    const winH = 0.84;
    const winY = bcH + 0.04 + winH / 2;
    box('low_bc_win_top',   0.08, 0.06, bcL, bcX - 0.10, bcH + 0.04 + winH, bcZ, woodMahogany, false, bcNode);
    box('low_bc_win_bot',   0.08, 0.05, bcL, bcX - 0.10, bcH + 0.06,        bcZ, woodMahogany, false, bcNode);
    box('low_bc_win_post1', 0.08, winH, 0.06, bcX - 0.10, winY, bcZ + bcL / 2 - 0.03, woodMahogany, false, bcNode);
    box('low_bc_win_post2', 0.08, winH, 0.06, bcX - 0.10, winY, bcZ,                  woodMahogany, false, bcNode);
    box('low_bc_win_post3', 0.08, winH, 0.06, bcX - 0.10, winY, bcZ - bcL / 2 + 0.03, woodMahogany, false, bcNode);
    box('low_bc_win_glass', 0.012, winH - 0.06, bcL - 0.12, bcX - 0.10, winY, bcZ, clearGlass, false, bcNode);

    const shelfYs = [0.42, 0.78];
    const spineColors = [
      paperMat,
      mat('lbc_sp1', 0.75, 0.72, 0.65),
      mat('lbc_sp2', 0.20, 0.32, 0.48),
      mat('lbc_sp3', 0.48, 0.16, 0.18),
    ];

    shelfYs.forEach((sy, sIdx) => {
      box(`low_bc_sh_${sIdx}`, bcD - 0.02, 0.025, bcL - 0.06, bcX, sy, bcZ, woodDark, false, bcNode);
      const numBooks = 22;
      const bThick = (bcL - 0.12) / numBooks;
      for (let b = 0; b < numBooks; b++) {
        const bz = bcZ - (bcL - 0.12) / 2 + b * bThick + bThick / 2;
        const bh = 0.26 + (b % 3) * 0.02;
        const bd = bcD - 0.06;
        const cMat = spineColors[(b + sIdx * 2) % spineColors.length];
        box(`low_bc_bk_${sIdx}_${b}`, bd, bh, bThick * 0.88, bcX + 0.02, sy + bh / 2 + 0.012, bz, cMat, false, bcNode);
      }
    });
  };
  buildRightLowBookcase();

  // ─── Far End Aisle Study Table with Two Seated Students (Photo 3 Center Background) ─
  const buildAisleStudyTable = () => {
    const atX = aisleX;
    const atZ = 8.40;
    const atW = 1.45;
    const atD = 0.80;
    const atH = 0.74;

    const atNode = new BABYLON.TransformNode('aisle_study_table_node', scene);
    atNode.parent = root;

    box('aisle_t_top', atW, 0.04, atD, atX, atH - 0.02, atZ, woodTable, true, atNode);
    cyl('aisle_t_leg1', 0.04, 0.04, atH - 0.04, atX - atW / 2 + 0.06, (atH - 0.04) / 2, atZ - atD / 2 + 0.06, metalGrey, true, atNode);
    cyl('aisle_t_leg2', 0.04, 0.04, atH - 0.04, atX + atW / 2 - 0.06, (atH - 0.04) / 2, atZ - atD / 2 + 0.06, metalGrey, true, atNode);
    cyl('aisle_t_leg3', 0.04, 0.04, atH - 0.04, atX - atW / 2 + 0.06, (atH - 0.04) / 2, atZ + atD / 2 - 0.06, metalGrey, true, atNode);
    cyl('aisle_t_leg4', 0.04, 0.04, atH - 0.04, atX + atW / 2 - 0.06, (atH - 0.04) / 2, atZ + atD / 2 - 0.06, metalGrey, true, atNode);

    const chLeftX  = atX + 0.26;
    const chRightX = atX - 0.26;
    const chNorthZ = atZ + 0.48;
    createMonoblocChair('chair_aisle_n_l', chLeftX,  chNorthZ, 0, atNode);
    createMonoblocChair('chair_aisle_n_r', chRightX, chNorthZ, 0, atNode);
    createMonoblocChair('chair_aisle_s_l', chLeftX,  atZ - 0.48, Math.PI, atNode);
    createMonoblocChair('chair_aisle_s_r', chRightX, atZ - 0.48, Math.PI, atNode);

    box('aisle_st_l_torso', 0.30, 0.34, 0.18, chLeftX, 0.68, chNorthZ - 0.04, shirtGreen, false, atNode);
    box('aisle_st_l_thigh', 0.26, 0.10, 0.32, chLeftX, 0.46, chNorthZ - 0.14, jeansBlue,  false, atNode);
    const headAL = BABYLON.MeshBuilder.CreateSphere('aisle_st_l_head', { diameter: 0.17 }, scene);
    headAL.parent = atNode;
    headAL.position.set(chLeftX, 0.96, chNorthZ - 0.05);
    headAL.material = hairBlack;

    box('aisle_st_r_torso', 0.32, 0.36, 0.19, chRightX, 0.69, chNorthZ - 0.04, shirtMaroon, false, atNode);
    box('aisle_st_r_thigh', 0.28, 0.10, 0.32, chRightX, 0.46, chNorthZ - 0.14, jeansDark,   false, atNode);
    const headAR = BABYLON.MeshBuilder.CreateSphere('aisle_st_r_head', { diameter: 0.18 }, scene);
    headAR.parent = atNode;
    headAR.position.set(chRightX, 0.99, chNorthZ - 0.05);
    headAR.material = hairBlack;

    box('aisle_t_book1', 0.22, 0.02, 0.28, chLeftX,  atH + 0.01, atZ, paperMat, false, atNode);
    box('aisle_t_book2', 0.22, 0.02, 0.28, chRightX, atH + 0.01, atZ, paperMat, false, atNode);
  };
  buildAisleStudyTable();

  // ════════════════════════════════════════════════════════════════════════════
  // ZONE 3: UNDERGRADUATE THESES & NURSING STUDENTS (Photo 4 & Photo 3 Left Edge)
  // Directly on the South side of the Technical Room's glass storefront (X = 7.57 -> 13.53)!
  // ════════════════════════════════════════════════════════════════════════════
  const buildStudyAreaForeground = () => {
    const tW = 1.68;
    const tD = 0.84;
    const tH = 0.74;

    // Oriented North-South (tNode.rotation.y = -Math.PI / 2) at X = 9.02, Z = 14.32,
    // parallel to Table 2 (X = 8.42, Z = 11.75) and the Theses Counter (X = 11.25)!
    // Student 1 sits on the North-West seat (X = 8.58, Z = 14.70) facing East (+X),
    // and Student 2 sits on the South-West seat (X = 8.56, Z = 13.88) right beside the "OPEN SHELF SYSTEM" rack (X = 7.94)!
    const tNode = new BABYLON.TransformNode('main_study_table_node', scene);
    tNode.parent = root;
    tNode.position.set(9.02, 0, 14.32);
    tNode.rotation.y = -Math.PI / 2;

    // Warm golden-brown wooden top + solid wooden end panels (North +Z & South -Z ends)
    box('study_t1_top',     tW, 0.04, tD, 0, tH - 0.02, 0, woodTable, true, tNode);
    box('study_t1_side_l',  0.04, tH - 0.04, tD - 0.04,  tW / 2 - 0.03, (tH - 0.04) / 2, 0, woodMahogany, true, tNode);
    box('study_t1_side_r',  0.04, tH - 0.04, tD - 0.04, -tW / 2 + 0.03, (tH - 0.04) / 2, 0, woodMahogany, true, tNode);
    box('study_t1_modesty', tW - 0.08, 0.45, 0.03, 0, tH - 0.25, 0, woodMahogany, false, tNode);

    // Opposite (East, +X) Monobloc Chairs tucked under desk
    createMonoblocChair('chair_study_s1', -0.40, -0.50, Math.PI, tNode);
    createMonoblocChair('chair_study_s2',  0.40, -0.50, Math.PI, tNode);

    // Open Laptop in front of Student 1 (screen-left student in Photo 4)
    const lap1X = 0.42;
    const lap1Z = -0.02;
    box('laptop1_base', 0.32, 0.015, 0.24, lap1X, tH + 0.008, lap1Z, blackMat, false, tNode);
    const lap1Screen = box('laptop1_screen_lid', 0.32, 0.22, 0.012, lap1X, tH + 0.11, lap1Z - 0.11, blackMat, false, tNode);
    lap1Screen.rotation.x = 0.24;
    const lap1Display = BABYLON.MeshBuilder.CreatePlane('laptop1_display_glow', { width: 0.30, height: 0.20 }, scene);
    lap1Display.parent = lap1Screen;
    lap1Display.position = new BABYLON.Vector3(0, 0, 0.007);
    lap1Display.material = screenGlow;

    // Beige iced-coffee cup between the two students
    cyl('coffee_cup', 0.075, 0.055, 0.12, 0.06, tH + 0.06, 0.02, mat('cup_bvg', 0.90, 0.80, 0.70), false, tNode);
    cyl('coffee_lid', 0.078, 0.078, 0.02, 0.06, tH + 0.125, 0.02, whitePlastic, false, tNode);

    // Smartphone & spiral notebook on Student 2 side
    box('smartphone', 0.075, 0.008, 0.15, -0.10, tH + 0.005, -0.06, blackMat, false, tNode);
    box('spiral_notebook', 0.24, 0.012, 0.30, -0.38, tH + 0.006, 0.02, paperMat, false, tNode);
    cyl('notebook_coil', 0.012, 0.012, 0.30, -0.26, tH + 0.012, 0.02, metalGrey, false, tNode);

    // Student Uniform Dynamic Textures
    const dtUniform1 = new BABYLON.DynamicTexture('dt_nurse_uniform1', { width: 512, height: 512 }, scene, false);
    const u1Ctx = dtUniform1.getContext();
    u1Ctx.fillStyle = '#f09170';
    u1Ctx.fillRect(0, 0, 512, 185);
    u1Ctx.fillStyle = '#fbfbfe';
    u1Ctx.fillRect(0, 185, 512, 327);
    u1Ctx.fillStyle = '#7a1827';
    u1Ctx.beginPath();
    u1Ctx.arc(125, 92, 44, 0, Math.PI * 2);
    u1Ctx.fill();
    u1Ctx.strokeStyle = '#ffd700';
    u1Ctx.lineWidth = 4;
    u1Ctx.beginPath();
    u1Ctx.arc(125, 92, 38, 0, Math.PI * 2);
    u1Ctx.stroke();
    u1Ctx.fillStyle = '#ffd700';
    u1Ctx.font = '900 18px Arial, sans-serif';
    u1Ctx.textAlign = 'center';
    u1Ctx.textBaseline = 'middle';
    u1Ctx.fillText('UB', 125, 92);
    u1Ctx.fillStyle = '#1a2744';
    u1Ctx.font = 'bold 23px Arial, sans-serif';
    u1Ctx.textAlign = 'left';
    u1Ctx.fillText('COLLEGE OF NURSING', 185, 82);
    u1Ctx.font = 'bold 17px Arial, sans-serif';
    u1Ctx.fillText('AND MIDWIFERY', 185, 114);
    dtUniform1.update();
    const uniformMat1 = makeUnlitSignMat('uniform1', dtUniform1);

    const dtUniform2 = new BABYLON.DynamicTexture('dt_nurse_uniform2', { width: 512, height: 512 }, scene, false);
    const u2Ctx = dtUniform2.getContext();
    u2Ctx.fillStyle = '#f09170';
    u2Ctx.fillRect(0, 0, 512, 512);
    u2Ctx.fillStyle = '#16171a';
    u2Ctx.beginPath();
    u2Ctx.moveTo(0, 0);
    u2Ctx.lineTo(255, 0);
    u2Ctx.lineTo(160, 340);
    u2Ctx.lineTo(0, 340);
    u2Ctx.closePath();
    u2Ctx.fill();
    u2Ctx.fillStyle = '#d4af37';
    u2Ctx.beginPath();
    u2Ctx.arc(285, 85, 38, 0, Math.PI * 2);
    u2Ctx.fill();
    u2Ctx.fillStyle = '#7a1827';
    u2Ctx.font = '900 17px Arial, sans-serif';
    u2Ctx.textAlign = 'center';
    u2Ctx.textBaseline = 'middle';
    u2Ctx.fillText('UB', 285, 85);
    u2Ctx.fillStyle = '#0f172a';
    u2Ctx.font = '900 28px Arial, sans-serif';
    u2Ctx.textAlign = 'center';
    u2Ctx.fillText('COLLEGE OF NURSING', 256, 175);
    dtUniform2.update();
    const uniformMat2 = makeUnlitSignMat('uniform2', dtUniform2);

    // ─── STUDENT 1: Screen-LEFT Student in Photo 4 (Peach/White Polo, Ponytail, Laptop) ───
    const s1X = 0.38;
    const s1Z = 0.44;
    const s1Node = new BABYLON.TransformNode('student_nurse_1', scene);
    s1Node.parent = tNode;
    s1Node.position.set(s1X, 0, s1Z);
    s1Node.rotation.y = -0.08;

    createMonoblocChair('chair_nurse_1', 0, 0, 0, s1Node);

    // Seated legs & shoes
    box('s1_hips',    0.30, 0.11, 0.24,  0,     0.45, -0.02, jeansBlue, false, s1Node);
    box('s1_thigh_l', 0.12, 0.10, 0.34,  0.08,  0.45, -0.18, jeansBlue, false, s1Node);
    box('s1_thigh_r', 0.12, 0.10, 0.34, -0.08,  0.45, -0.18, jeansBlue, false, s1Node);
    cyl('s1_shin_l',  0.09, 0.075, 0.38, 0.08,  0.22, -0.32, jeansBlue, false, s1Node);
    cyl('s1_shin_r',  0.09, 0.075, 0.38, -0.08, 0.22, -0.32, jeansBlue, false, s1Node);
    box('s1_shoe_l',  0.09, 0.055, 0.17, 0.08,  0.03, -0.32, whitePlastic, false, s1Node);
    box('s1_shoe_r',  0.09, 0.055, 0.17, -0.08, 0.03, -0.32, whitePlastic, false, s1Node);

    const s1Torso = new BABYLON.TransformNode('s1_torso', scene);
    s1Torso.parent = s1Node;
    s1Torso.position.set(0, 0.68, -0.05);
    s1Torso.rotation.y = -0.06;
    s1Torso.rotation.x = 0.14; // Leaning forward toward laptop

    box('s1_torso_white', 0.31, 0.36, 0.18, 0, 0, 0, poloWhite, false, s1Torso);
    box('s1_torso_peach', 0.316, 0.15, 0.186, 0, 0.11, 0, poloPeach, false, s1Torso);
    box('s1_collar',      0.15, 0.05, 0.16, 0, 0.19, 0.01, poloPeach, false, s1Torso);
    plane('s1_uniform_back', 0.29, 0.34, 0, 0, 0.095, 0, uniformMat1, s1Torso);

    // Rounded shoulders & articulated arms (left elbow on desk, hand raised to glasses)
    const sh1L = BABYLON.MeshBuilder.CreateSphere('s1_sh_l', { diameter: 0.11 }, scene);
    sh1L.parent = s1Torso; sh1L.position.set(0.16, 0.13, 0); sh1L.material = poloPeach;
    const sh1R = BABYLON.MeshBuilder.CreateSphere('s1_sh_r', { diameter: 0.11 }, scene);
    sh1R.parent = s1Torso; sh1R.position.set(-0.16, 0.13, 0); sh1R.material = poloPeach;

    const arm1L = cyl('s1_arm_l_up', 0.075, 0.065, 0.22, 0.18, 0.04, -0.08, poloPeach, false, s1Torso);
    arm1L.rotation.x = 0.65;
    const fore1L = cyl('s1_arm_l_low', 0.06, 0.05, 0.22, 0.16, 0.08, -0.22, skinTone, false, s1Torso);
    fore1L.rotation.x = -0.85;
    fore1L.rotation.z = 0.22;
    const hand1L = BABYLON.MeshBuilder.CreateSphere('s1_hand_l', { diameter: 0.065 }, scene);
    hand1L.parent = s1Torso; hand1L.position.set(0.11, 0.20, -0.22); hand1L.material = skinTone;

    const arm1R = cyl('s1_arm_r_up', 0.075, 0.065, 0.22, -0.18, 0.04, -0.08, poloPeach, false, s1Torso);
    arm1R.rotation.x = 0.60;
    const fore1R = cyl('s1_arm_r_low', 0.06, 0.05, 0.22, -0.14, 0.01, -0.22, skinTone, false, s1Torso);
    fore1R.rotation.x = 1.25;
    fore1R.rotation.z = -0.25;

    const s1Head = new BABYLON.TransformNode('s1_head', scene);
    s1Head.parent = s1Torso;
    s1Head.position.set(0, 0.28, -0.02);
    s1Head.rotation.y = 0.08;

    cyl('s1_neck', 0.075, 0.085, 0.10, 0, -0.04, 0, skinTone, false, s1Head);
    const head1 = BABYLON.MeshBuilder.CreateSphere('s1_head_mesh', { diameterX: 0.165, diameterY: 0.195, diameterZ: 0.175 }, scene);
    head1.parent = s1Head;
    head1.position.set(0, 0.05, -0.018);
    head1.material = skinTone;

    const hair1 = BABYLON.MeshBuilder.CreateSphere('s1_hair_mesh', { diameterX: 0.182, diameterY: 0.205, diameterZ: 0.195 }, scene);
    hair1.parent = s1Head;
    hair1.position.set(0, 0.065, 0.015);
    hair1.material = hairBlack;

    // Low black ponytail hanging down the back (+Z) of her head
    cyl('s1_ponytail_tie', 0.032, 0.032, 0.02, 0, 0.01, 0.108, mat('tie_red', 0.45, 0.12, 0.16), false, s1Head);
    const pony1 = cyl('s1_ponytail', 0.048, 0.026, 0.20, 0, -0.08, 0.122, hairBlack, false, s1Head);
    pony1.rotation.x = -0.18;
    cyl('s1_earphone', 0.014, 0.010, 0.025, 0.088, 0.035, -0.01, whitePlastic, false, s1Head);

    // ─── STUDENT 2: The Girl "nasa gilid" (Black/Peach "COLLEGE OF NURSING" Polo + White Hair Claw Clip) ───
    // Seated on the South-West seat (world X ≈ 8.56, Z ≈ 13.88, right beside the "OPEN SHELF SYSTEM" shelf X = 7.94),
    // facing East (+X) into the desk while glancing toward Student 1's laptop!
    const s2X = -0.44;
    const s2Z = 0.46;
    const s2Node = new BABYLON.TransformNode('student_nurse_2', scene);
    s2Node.parent = tNode;
    s2Node.position.set(s2X, 0, s2Z);
    s2Node.rotation.y = 0.15;

    createMonoblocChair('chair_nurse_2', 0, 0, 0, s2Node);

    box('s2_hips',    0.30, 0.11, 0.24,  0,     0.45, -0.02, blackMat, false, s2Node);
    box('s2_thigh_l', 0.12, 0.10, 0.34,  0.08,  0.45, -0.18, blackMat, false, s2Node);
    box('s2_thigh_r', 0.12, 0.10, 0.34, -0.08,  0.45, -0.18, blackMat, false, s2Node);
    cyl('s2_shin_l',  0.09, 0.075, 0.38, 0.08,  0.22, -0.30, blackMat, false, s2Node);
    cyl('s2_shin_r',  0.09, 0.075, 0.38, -0.08, 0.22, -0.30, blackMat, false, s2Node);
    box('s2_shoe_l',  0.09, 0.055, 0.17, 0.08,  0.03, -0.30, blackMat, false, s2Node);
    box('s2_shoe_r',  0.09, 0.055, 0.17, -0.08, 0.03, -0.30, blackMat, false, s2Node);

    const s2Torso = new BABYLON.TransformNode('s2_torso', scene);
    s2Torso.parent = s2Node;
    s2Torso.position.set(0, 0.68, -0.05);
    s2Torso.rotation.y = -0.08;
    s2Torso.rotation.x = 0.16; // Natural forward lean into study table

    box('s2_torso_peach',  0.31, 0.36, 0.18, 0, 0, 0, poloPeach, false, s2Torso);
    box('s2_torso_blk_sh', 0.15, 0.19, 0.186, 0.085, 0.09, 0, poloBlack, false, s2Torso);
    box('s2_collar',       0.15, 0.05, 0.16, 0, 0.19, 0.01, poloBlack, false, s2Torso);
    plane('s2_uniform_back', 0.29, 0.34, 0, 0, 0.095, 0, uniformMat2, s2Torso);

    // Rounded shoulders (left = black sleeve with peach trim, right = peach sleeve)
    const sh2L = BABYLON.MeshBuilder.CreateSphere('s2_sh_l', { diameter: 0.11 }, scene);
    sh2L.parent = s2Torso; sh2L.position.set(0.16, 0.13, 0); sh2L.material = poloBlack;
    const sh2R = BABYLON.MeshBuilder.CreateSphere('s2_sh_r', { diameter: 0.11 }, scene);
    sh2R.parent = s2Torso; sh2R.position.set(-0.16, 0.13, 0); sh2R.material = poloPeach;

    const arm2L = cyl('s2_arm_l', 0.078, 0.068, 0.20, 0.18, 0.04, -0.06, poloBlack, false, s2Torso);
    arm2L.rotation.x = 0.55;
    arm2L.rotation.z = -0.15;
    const cuff2L = cyl('s2_cuff_l', 0.072, 0.068, 0.03, 0.19, -0.03, -0.11, poloPeach, false, s2Torso);
    cuff2L.rotation.x = 0.55;
    const fore2L = cyl('s2_arm_l_fore', 0.062, 0.052, 0.22, 0.16, -0.02, -0.20, skinTone, false, s2Torso);
    fore2L.rotation.x = 1.30;
    fore2L.rotation.z = 0.25;

    const arm2R = cyl('s2_arm_r', 0.078, 0.068, 0.20, -0.18, 0.04, -0.06, poloPeach, false, s2Torso);
    arm2R.rotation.x = 0.55;
    const fore2R = cyl('s2_arm_r_fore', 0.062, 0.052, 0.22, -0.16, -0.02, -0.20, skinTone, false, s2Torso);
    fore2R.rotation.x = 1.30;
    fore2R.rotation.z = -0.25;

    const s2Head = new BABYLON.TransformNode('s2_head', scene);
    s2Head.parent = s2Torso;
    s2Head.position.set(0, 0.28, -0.02);
    s2Head.rotation.y = -0.22; // Looking slightly left (North +Z) toward Student 1's laptop
    s2Head.rotation.x = 0.08;

    cyl('s2_neck', 0.075, 0.085, 0.10, 0, -0.04, 0, skinTone, false, s2Head);
    const head2 = BABYLON.MeshBuilder.CreateSphere('s2_head_mesh', { diameterX: 0.165, diameterY: 0.195, diameterZ: 0.175 }, scene);
    head2.parent = s2Head;
    head2.position.set(0, 0.05, -0.020);
    head2.material = skinTone;

    const hair2 = BABYLON.MeshBuilder.CreateSphere('s2_hair_mesh', { diameterX: 0.184, diameterY: 0.208, diameterZ: 0.198 }, scene);
    hair2.parent = s2Head;
    hair2.position.set(0, 0.068, 0.016);
    hair2.material = hairBlack;

    // Gathered black hair bun on the back of her head (+Z)
    const hairBun2 = BABYLON.MeshBuilder.CreateSphere('s2_hair_bun', { diameterX: 0.095, diameterY: 0.115, diameterZ: 0.085 }, scene);
    hairBun2.parent = s2Head;
    hairBun2.position.set(0, 0.075, 0.102);
    hairBun2.material = hairBlack;

    // Iconic Vertical White Rectangular Hair Claw Clip ("[ ]" open-center claw clip design from Photo 3 & Photo 4!)
    box('s2_clip_l',   0.012, 0.058, 0.022,  0.018, 0.078, 0.132, clawClipMat, false, s2Head);
    box('s2_clip_r',   0.012, 0.058, 0.022, -0.018, 0.078, 0.132, clawClipMat, false, s2Head);
    box('s2_clip_top', 0.048, 0.012, 0.022,  0,     0.102, 0.132, clawClipMat, false, s2Head);
    box('s2_clip_bot', 0.048, 0.012, 0.022,  0,     0.054, 0.132, clawClipMat, false, s2Head);
  };
  buildStudyAreaForeground();

  // ─── Second Wooden Study Table, Background Bookcase & "OBSERVE SILENCE" Pillar (Visible in Both Photo 3 & Photo 4!) ─
  const buildSideStudyTableAndPillar = () => {
    // Positioned at X = 8.42, Z = 11.75 right behind Student 2 and right beside the "OPEN SHELF SYSTEM" shelf (X = 7.94)!
    const stX = 8.42;
    const stZ = 11.75;
    const stW = 0.86;
    const stD = 1.72;
    const stH = 0.74;

    const stNode = new BABYLON.TransformNode('side_study_table_node', scene);
    stNode.parent = root;

    box('side_t_top',     stW, 0.04, stD, stX, stH - 0.02, stZ, woodTable, true, stNode);
    box('side_t_panel_n', stW - 0.04, stH - 0.04, 0.04, stX, (stH - 0.04) / 2, stZ + stD / 2 - 0.03, woodMahogany, true, stNode);
    box('side_t_panel_s', stW - 0.04, stH - 0.04, 0.04, stX, (stH - 0.04) / 2, stZ - stD / 2 + 0.03, woodMahogany, true, stNode);

    // Grey chair + maroon chair tucked on right (West, -X) side, maroon chairs on left (East, +X) side
    createMonoblocChair('chair_side_r1', stX - 0.48, stZ + 0.42, -Math.PI / 2, stNode, greyChair);
    createMonoblocChair('chair_side_r2', stX - 0.48, stZ - 0.42, -Math.PI / 2, stNode, maroonChair);
    createMonoblocChair('chair_side_l1', stX + 0.48, stZ + 0.42,  Math.PI / 2, stNode, maroonChair);
    createMonoblocChair('chair_side_l2', stX + 0.48, stZ - 0.42,  Math.PI / 2, stNode, maroonChair);

    // Grey metallic water flask & textbook on front-right corner of Table 2 (visible in both Photo 3 & Photo 4!)
    cyl('side_t_flask', 0.068, 0.068, 0.24, stX - 0.22, stH + 0.12, stZ + 0.64, metalGrey, false, stNode);
    box('side_t_book1', 0.22, 0.04, 0.18, stX + 0.06, stH + 0.02, stZ + 0.62, blackMat,  false, stNode);
    box('side_t_book1_lbl', 0.15, 0.028, 0.004, stX + 0.06, stH + 0.02, stZ + 0.712, paperMat, false, stNode);

    // Sloped Wooden Periodical / Book Display Rack & Dark Mahogany Bookcase behind Table 2 (Z = 9.35, X = 8.45)
    // Visible in the background behind Table 2 in BOTH Photo 3 (left background) and Photo 4 (right background)!
    box('bg_disp_rack_body', 0.90, 1.35, 0.42, 8.40, 0.675, 9.65, woodMahogany, true, stNode);
    for (let tier = 0; tier < 3; tier++) {
      const ty = 0.45 + tier * 0.34;
      box(`bg_disp_shelf_${tier}`, 0.86, 0.03, 0.36, 8.40, ty, 9.68, woodDark, false, stNode);
      for (let m = 0; m < 4; m++) {
        box(`bg_disp_mag_${tier}_${m}`, 0.16, 0.22, 0.02, 8.08 + m * 0.21, ty + 0.12, 9.82, (m % 2 === 0) ? paperMat : metalGrey, false, stNode);
      }
    }
    box('bg_rear_bookcase', 1.15, 1.95, 0.36, 8.55, 0.975, 8.65, woodDark, true, stNode);
    [0.45, 0.92, 1.38, 1.82].forEach((sy, idx) => {
      box(`bg_rear_bc_sh_${idx}`, 1.08, 0.03, 0.32, 8.55, sy, 8.65, woodMahogany, false, stNode);
      for (let b = 0; b < 10; b++) {
        box(`bg_rear_bc_bk_${idx}_${b}`, 0.08, 0.28, 0.26, 8.06 + b * 0.105, sy + 0.15, 8.65, (b % 3 === 0) ? paperMat : thesisMaroon, false, stNode);
      }
    });

    // White Structural Pillar with "OBSERVE SILENCE" (North face) & Blue "NOTICE" Sign (West face) at X = 9.48, Z = 11.20
    const pilX = 9.48;
    const pilZ = 11.20;
    const pilW = 0.42;
    box('obs_pillar_body',  pilW, CH, pilW, pilX, CH / 2, pilZ, whitePlaster, true, stNode);
    box('obs_pillar_crown', pilW + 0.06, 0.10, pilW + 0.06, pilX, CH - 0.05, pilZ, woodTrim, false, stNode);

    // Upper Electrical Conduit & Breaker Box on North/West corner of Pillar (Photo 4!)
    box('obs_elec_box1', 0.09, 0.16, 0.07, pilX - pilW / 2 - 0.02, 2.38, pilZ + 0.08, metalGrey, false, stNode);
    box('obs_elec_box2', 0.07, 0.12, 0.06, pilX + 0.06,            2.34, pilZ + pilW / 2 + 0.02, metalGrey, false, stNode);

    // "OBSERVE SILENCE" Plaque on North (+Z) Face of Pillar
    const dtObs = new BABYLON.DynamicTexture('dt_obs_silence', { width: 256, height: 160 }, scene, false);
    const oCtx = dtObs.getContext();
    oCtx.fillStyle = '#ffffff';
    oCtx.fillRect(0, 0, 256, 160);
    oCtx.strokeStyle = '#9e1b24';
    oCtx.lineWidth = 8;
    oCtx.strokeRect(6, 6, 244, 148);
    oCtx.fillStyle = '#9e1b24';
    oCtx.font = '900 38px "Arial Black", Arial, sans-serif';
    oCtx.textAlign = 'center';
    oCtx.fillText('OBSERVE', 128, 68);
    oCtx.fillText('SILENCE', 128, 122);
    dtObs.update();
    plane('obs_silence_sign', 0.26, 0.17, pilX, 1.72, pilZ + pilW / 2 + 0.005, Math.PI, makeUnlitSignMat('obs_sil', dtObs), stNode);

    // Blue "NOTICE" Sign on West (-X) Face of Pillar (visible on the right side of the pillar in Photo 4!)
    const dtNot = new BABYLON.DynamicTexture('dt_obs_notice', { width: 160, height: 220 }, scene, false);
    const nCtx = dtNot.getContext();
    nCtx.fillStyle = '#ffffff';
    nCtx.fillRect(0, 0, 160, 220);
    nCtx.fillStyle = '#1d4ed8';
    nCtx.fillRect(8, 8, 144, 42);
    nCtx.fillStyle = '#ffffff';
    nCtx.font = 'bold 24px Arial, sans-serif';
    nCtx.textAlign = 'center';
    nCtx.fillText('NOTICE', 80, 38);
    nCtx.strokeStyle = '#dc2626';
    nCtx.lineWidth = 8;
    nCtx.beginPath();
    nCtx.arc(80, 125, 42, 0, Math.PI * 2);
    nCtx.stroke();
    nCtx.moveTo(50, 95);
    nCtx.lineTo(110, 155);
    nCtx.stroke();
    dtNot.update();
    plane('obs_notice_sign', 0.14, 0.19, pilX - pilW / 2 - 0.005, 1.58, pilZ + 0.04, Math.PI / 2, makeUnlitSignMat('obs_not', dtNot), stNode);
  };
  buildSideStudyTableAndPillar();

  // ─── Undergraduate Theses Counter & Wall-to-Wall Bookcases (Photo 4 Left — Under Technical Room Glass Pane) ─
  const buildThesesSection = () => {
    const thNode = new BABYLON.TransformNode('theses_section_node', scene);
    thNode.parent = root;

    // A. East Wall of Theses Section aligned with Technical Room East Wall (X = 13.45, Z = 7.60 -> 15.46):
    //    Leaves the entire Technical Room South glass storefront (X = 7.57 -> 13.53, Z = 18.90) 100% open!
    const eastWallX    = 13.45;
    const eastZStart   = 7.60;
    const eastZEnd     = 15.46;
    const eastWallLen  = eastZEnd - eastZStart;
    const eastWallMidZ = (eastZStart + eastZEnd) / 2;

    box('thesis_east_wall',    0.15, CH, eastWallLen, eastWallX + 0.075, CH / 2, eastWallMidZ, whitePlaster, true, thNode);
    box('thesis_east_cornice', 0.08, 0.10, eastWallLen, eastWallX - 0.02, CH - 0.05, eastWallMidZ, woodTrim, false, thNode);

    // White wall pilasters on East Wall matching Photo 4
    box('thesis_pilaster_mid', 0.22, CH, 0.34, eastWallX - 0.10, CH / 2, 12.82, whitePlaster, false, thNode);
    box('thesis_pilaster_se',  0.34, CH, 0.38, eastWallX - 0.16, CH / 2, 7.82,  whitePlaster, false, thNode);

    // Split-Type Air Conditioner mounted high on East Wall facing West (-X, Photo 4 upper-left!)
    const acZ = 13.85;
    const acY = 2.58;
    box('split_ac_unit', 0.24, 0.32, 1.18, eastWallX - 0.12, acY, acZ, whitePlastic, false, thNode);
    box('ac_louver',     0.02, 0.08, 1.04, eastWallX - 0.24, acY - 0.08, acZ, blackMat, false, thNode);
    cyl('ac_pipe_down',  0.03, 0.03, acY - 0.20, eastWallX - 0.04, (acY - 0.20) / 2, 12.95, blackMat, false, thNode);

    // Hardbound Thesis Spine Palette + Green Call-Number Label Band (Photo 4 East Wall shelves!)
    const thesisSpines = [
      thesisMaroon,
      mat('th_sp_blk',  0.14, 0.15, 0.17),
      mat('th_sp_navy', 0.12, 0.18, 0.28),
      mat('th_sp_grn',  0.12, 0.26, 0.18),
      mat('th_sp_brn',  0.28, 0.16, 0.12),
    ];
    const greenTagMat = mat('th_green_tag', 0.22, 0.68, 0.28, { emissive: [0.05, 0.15, 0.06] });

    // Tall Dark Mahogany Thesis Bookcases along East Wall (X = 13.45, facing West -X)
    const caseH = 2.18;
    const caseD = 0.36;
    const shelfYs = [0.46, 0.90, 1.34, 1.78];
    const eastBays = [
      { zMid: 14.10, len: 2.15 }, // Bay 1: Under AC unit (behind seated student in black!)
      { zMid: 11.45, len: 2.25 }, // Bay 2: Middle bay
      { zMid: 9.10,  len: 2.15 }, // Bay 3: Rear bay
    ];

    eastBays.forEach((bay, b) => {
      const bz = bay.zMid;
      const bLen = bay.len;
      const cx = eastWallX - caseD / 2;
      box(`th_ebay_back_${b}`, 0.02, caseH, bLen - 0.02, eastWallX - 0.01, caseH / 2, bz, woodDark, false, thNode);
      box(`th_ebay_top_${b}`,  caseD, 0.04, bLen, cx, caseH - 0.02, bz, woodMahogany, false, thNode);
      // Tall vertical brown side divider ears protruding +0.26m above the top shelf (distinctive in Photo 4!)
      box(`th_ebay_l_${b}`,    caseD + 0.04, caseH + 0.26, 0.05, cx, (caseH + 0.26) / 2, bz - bLen / 2 + 0.025, woodDark, true, thNode);
      box(`th_ebay_r_${b}`,    caseD + 0.04, caseH + 0.26, 0.05, cx, (caseH + 0.26) / 2, bz + bLen / 2 - 0.025, woodDark, true, thNode);

      shelfYs.forEach((sy, sIdx) => {
        box(`th_esh_${b}_${sIdx}`, caseD - 0.02, 0.025, bLen - 0.04, cx, sy, bz, woodDark, false, thNode);
        const numBooks = 20;
        const bThick = (bLen - 0.12) / numBooks;
        for (let k = 0; k < numBooks; k++) {
          const kz = bz - (bLen - 0.12) / 2 + k * bThick + bThick / 2;
          const bkH = 0.32 + (k % 3) * 0.01;
          const spMat = (b === 0) ? thesisSpines[(k + sIdx * 2) % thesisSpines.length] : ((k % 4 === 0) ? thesisSpines[1] : thesisMaroon);
          const bkMesh = box(`th_ebk_${b}_${sIdx}_${k}`, caseD - 0.06, bkH, bThick * 0.88, cx, sy + bkH / 2 + 0.012, kz, spMat, false, thNode);
          if (k % 5 === 3) bkMesh.rotation.x = 0.08; // Slight natural book lean
          // Gold spine band near top + green/white call-number strip near bottom (Photo 4!)
          box(`th_egld_${b}_${sIdx}_${k}`, 0.004, 0.012, bThick * 0.82, cx - (caseD - 0.06) / 2 - 0.002, sy + bkH * 0.80, kz, goldFoil, false, thNode);
          box(`th_etag_${b}_${sIdx}_${k}`, 0.004, 0.032, bThick * 0.82, cx - (caseD - 0.06) / 2 - 0.002, sy + 0.045, kz, (k % 2 === 0) ? greenTagMat : paperMat, false, thNode);
        }
      });
    });

    // B. Straight Chest-High Mahogany Theses Counter (X = 11.25, Z: 10.60 -> 14.85 in Photo 4 Left):
    const counterH = 1.12;
    const counterD = 0.36;
    const mainCNode = new BABYLON.TransformNode('th_main_counter_node', scene);
    mainCNode.parent = thNode;
    mainCNode.position.set(11.25, 0, 12.72);
    const mainCLen = 4.25;

    box('th_side_counter_body', counterD - 0.04, counterH - 0.05, mainCLen, 0, (counterH - 0.05) / 2, 0, woodMahogany, true, mainCNode);
    box('th_side_counter_top',  counterD + 0.04, 0.04, mainCLen + 0.04, 0, counterH - 0.02, 0, woodMahogany, true, mainCNode);
    box('th_side_counter_kick', counterD - 0.06, 0.10, mainCLen, 0, 0.05, 0, woodDark, false, mainCNode);

    // Seated Student in Black Shirt studying behind the Theses Enclosure Counter (Photo 4 left!)
    const stInX = 12.10;
    const stInZ = 13.55;
    box('th_in_stud_torso', 0.34, 0.36, 0.22, stInX, 0.94, stInZ, poloBlack, false, thNode);
    const headIn = BABYLON.MeshBuilder.CreateSphere('th_in_stud_head', { diameter: 0.19 }, scene);
    headIn.parent = thNode;
    headIn.position.set(stInX - 0.04, 1.18, stInZ - 0.04);
    headIn.material = hairBlack;

    // Rear Counter Return (Z = 10.60, X: 10.40 -> 11.40) with Acrylic Tent Signs (Photo 4 center)
    const retW    = 1.00;
    const retXMid = 10.90;
    const retZ    = 10.60;
    box('th_ret_counter_body', retW, counterH - 0.05, counterD - 0.04, retXMid, (counterH - 0.05) / 2, retZ, woodMahogany, true, thNode);
    box('th_ret_counter_top',  retW + 0.06, 0.04, counterD + 0.04, retXMid, counterH - 0.02, retZ, woodMahogany, true, thNode);

    // Acrylic Tent Sign on Counter ("PLEASE RETURN BORROWED BOOKS HERE")
    const tentH = 0.16;
    const tentW = 0.38;
    const tent1 = box('tent_ret_wedge', tentW, tentH, 0.14, 10.85, counterH + tentH / 2, retZ + 0.05, whitePlastic, false, thNode);
    const dtRet = new BABYLON.DynamicTexture('dt_tent_ret', { width: 512, height: 256 }, scene, false);
    const retCtx = dtRet.getContext();
    retCtx.fillStyle = '#ffffff';
    retCtx.fillRect(0, 0, 512, 256);
    retCtx.fillStyle = '#111111';
    retCtx.font = 'bold 34px Arial, sans-serif';
    retCtx.textAlign = 'center';
    retCtx.fillText('PLEASE RETURN', 256, 110);
    retCtx.fillText('BORROWED BOOKS HERE', 256, 165);
    dtRet.update();
    plane('tent_ret_face', tentW, tentH, 0, 0, 0.072, Math.PI, makeUnlitSignMat('tent_ret', dtRet), tent1);

    // C. Suspended "THESES (Undergraduate)" Sign (Photo 4 Upper Center, just left of OBSERVE SILENCE pillar)
    const signX = 9.95;
    const signZ = 12.40;
    const signY = 2.52;
    const sW = 0.72;
    const sH = 0.24;
    const sD = 0.025;
    box('theses_main_board', sW, sH, sD, signX, signY, signZ, whitePlaster, false, thNode);

    const dtTheses = new BABYLON.DynamicTexture('dt_sign_theses_main', { width: 512, height: 256 }, scene, false);
    const thCtx = dtTheses.getContext();
    thCtx.fillStyle = '#ffffff';
    thCtx.fillRect(0, 0, 512, 256);
    thCtx.lineWidth = 10;
    thCtx.strokeStyle = '#7a1827';
    thCtx.strokeRect(6, 6, 500, 244);
    thCtx.textAlign = 'center';
    thCtx.textBaseline = 'middle';
    thCtx.fillStyle = '#8b1a25';
    thCtx.font = '900 78px "Arial Black", Arial, sans-serif';
    thCtx.fillText('THESES', 256, 98);
    thCtx.font = 'bold 42px Arial, sans-serif';
    thCtx.fillText('(Undergraduate)', 256, 176);
    dtTheses.update();

    const thesesSignMat = makeUnlitSignMat('theses_main_sign', dtTheses);
    plane('theses_front', sW - 0.01, sH - 0.01, signX, signY, signZ + sD / 2 + 0.003, Math.PI, thesesSignMat, thNode);
    plane('theses_back',  sW - 0.01, sH - 0.01, signX, signY, signZ - sD / 2 - 0.003, 0,       thesesSignMat, thNode);
    const rodH = CH - (signY + sH / 2);
    cyl('theses_rod_l', 0.008, 0.008, rodH, signX - sW * 0.35, signY + sH / 2 + rodH / 2, signZ, metalGrey, false, thNode);
    cyl('theses_rod_r', 0.008, 0.008, rodH, signX + sW * 0.35, signY + sH / 2 + rodH / 2, signZ, metalGrey, false, thNode);

    // D. Continuous South Back Wall (Z = 7.60, X: 1.45 -> 13.45) with Mahogany Thesis Bookcase & Grey Slotted Racks
    const southWallZ    = 7.60;
    const southStartX   = 1.45;
    const southEndX     = 13.45;
    const southWallW    = southEndX - southStartX;
    const southWallMidX = (southStartX + southEndX) / 2;

    box('thesis_south_wall',    southWallW, CH, 0.15, southWallMidX, CH / 2, southWallZ - 0.075, whitePlaster, true, thNode);
    box('thesis_south_cornice', southWallW, 0.10, 0.08, southWallMidX, CH - 0.05, southWallZ + 0.02, woodTrim, false, thNode);

    // Mahogany Thesis Bookcase on South Wall (X: 10.60 -> 12.80, Photo 4 center-left background)
    const sBayW = 2.20;
    const bx = 11.70;
    const cz = southWallZ + caseD / 2;
    box('th_sbay_back_0', sBayW - 0.02, caseH, 0.02, bx, caseH / 2, southWallZ + 0.01, woodDark, false, thNode);
    box('th_sbay_top_0',  sBayW, 0.04, caseD, bx, caseH - 0.02, cz, woodMahogany, false, thNode);
    box('th_sbay_l_0',    0.04, caseH + 0.18, caseD, bx - sBayW / 2 + 0.02, (caseH + 0.18) / 2, cz, woodDark, true, thNode);
    box('th_sbay_r_0',    0.04, caseH + 0.18, caseD, bx + sBayW / 2 - 0.02, (caseH + 0.18) / 2, cz, woodDark, true, thNode);
    box('th_sbay_mid_0',  0.04, caseH, caseD, bx, caseH / 2, cz, woodDark, false, thNode);

    shelfYs.forEach((sy, sIdx) => {
      box(`th_ssh_0_${sIdx}`, sBayW - 0.04, 0.025, caseD - 0.02, bx, sy, cz, woodDark, false, thNode);
      const numBooks = 18;
      const bThick = (sBayW - 0.12) / numBooks;
      for (let k = 0; k < numBooks; k++) {
        const kx = bx - (sBayW - 0.12) / 2 + k * bThick + bThick / 2;
        const bkH = 0.32 + (k % 3) * 0.01;
        box(`th_sbk_0_${sIdx}_${k}`, bThick * 0.90, bkH, caseD - 0.06, kx, sy + bkH / 2 + 0.012, cz, thesisMaroon, false, thNode);
        box(`th_sgld_0_${sIdx}_${k}`, bThick * 0.85, 0.012, 0.003, kx, sy + bkH * 0.80, cz + (caseD - 0.06) / 2 + 0.002, goldFoil, false, thNode);
      }
    });

    // Grey Slotted-Steel Thesis Racks with Diagonal X-Bracing (X = 10.25, Z = 10.15, between Return Counter & OBSERVE SILENCE Pillar in Photo 4!)
    const grRackW = 1.35;
    const grRackX = 10.25;
    const grRackZ = 10.15;
    box('th_gr_post1', 0.04, 2.05, 0.04, grRackX - grRackW / 2, 1.025, grRackZ - 0.22, slottedPostMat, false, thNode);
    box('th_gr_post2', 0.04, 2.05, 0.04, grRackX + grRackW / 2, 1.025, grRackZ - 0.22, slottedPostMat, false, thNode);
    box('th_gr_post3', 0.04, 2.05, 0.04, grRackX - grRackW / 2, 1.025, grRackZ + 0.22, slottedPostMat, false, thNode);
    box('th_gr_post4', 0.04, 2.05, 0.04, grRackX + grRackW / 2, 1.025, grRackZ + 0.22, slottedPostMat, false, thNode);
    box('th_gr_post_m1', 0.04, 2.05, 0.04, grRackX, 1.025, grRackZ - 0.22, slottedPostMat, false, thNode);
    box('th_gr_post_m2', 0.04, 2.05, 0.04, grRackX, 1.025, grRackZ + 0.22, slottedPostMat, false, thNode);

    // Diagonal steel X-bracing straps on the side/front of the grey slotted-steel thesis rack (Photo 4 center!)
    const xb1 = box('th_gr_xbrace1', 0.02, 1.35, 0.02, grRackX - grRackW / 2, 1.15, grRackZ, slottedPostMat, false, thNode);
    xb1.rotation.x = 0.32;
    const xb2 = box('th_gr_xbrace2', 0.02, 1.35, 0.02, grRackX - grRackW / 2, 1.15, grRackZ, slottedPostMat, false, thNode);
    xb2.rotation.x = -0.32;
    const xb3 = box('th_gr_xbrace3', 0.02, 1.35, 0.02, grRackX + grRackW / 2, 1.15, grRackZ, slottedPostMat, false, thNode);
    xb3.rotation.x = 0.32;
    const xb4 = box('th_gr_xbrace4', 0.02, 1.35, 0.02, grRackX + grRackW / 2, 1.15, grRackZ, slottedPostMat, false, thNode);
    xb4.rotation.x = -0.32;

    [0.42, 0.86, 1.30, 1.74, 2.02].forEach((ry, rIdx) => {
      box(`th_gr_sh_${rIdx}`, grRackW, 0.025, 0.44, grRackX, ry, grRackZ, metalGrey, false, thNode);
      if (rIdx < 4) {
        box(`th_gr_bk_${rIdx}`, grRackW - 0.12, 0.28, 0.32, grRackX, ry + 0.15, grRackZ, thesisMaroon, false, thNode);
      }
    });
  };
  buildThesesSection();

  // ─── Ceiling Fluorescent Troffers & Ambient Lighting Across All 3 Zones ────
  const buildCeilingLighting = () => {
    const troffers = [
      { x: 2.35, z: 14.20 },
      { x: 2.35, z: 11.40 },
      { x: 4.35, z: 14.20 },
      { x: 4.35, z: 11.40 },
      { x: 6.35, z: 15.60 },
      { x: 7.55, z: 13.80 },
      { x: 6.35, z: 12.60 },
      { x: 6.75, z: 10.40 },
      { x: 8.86, z: 14.20 },
      { x: 11.60, z: 14.10 },
      { x: 10.35, z: 11.40 },
    ];

    troffers.forEach((tc, tIdx) => {
      box(`troffer_bz_${tIdx}`, 0.44, 0.02, 1.24, tc.x, CH - 0.01, tc.z, woodTrim);
      box(`troffer_df_${tIdx}`, 0.36, 0.01, 1.16, tc.x, CH - 0.02, tc.z, trofferLight);
    });

    const lawLight = new BABYLON.PointLight('pt_law_lib', new BABYLON.Vector3(3.35, 2.75, 12.80), scene);
    lawLight.intensity = 0.55;
    lawLight.range = 14.0;
    lawLight.diffuse = new BABYLON.Color3(1.0, 0.98, 0.94);

    const refAisleLight = new BABYLON.PointLight('pt_ref_aisle', new BABYLON.Vector3(aisleX, 2.75, 13.20), scene);
    refAisleLight.intensity = 0.60;
    refAisleLight.range = 14.0;
    refAisleLight.diffuse = new BABYLON.Color3(1.0, 0.98, 0.94);

    const thesesPtLight = new BABYLON.PointLight('pt_theses_study', new BABYLON.Vector3(10.20, 2.75, 13.20), scene);
    thesesPtLight.intensity = 0.55;
    thesesPtLight.range = 14.0;
    thesesPtLight.diffuse = new BABYLON.Color3(1.0, 0.98, 0.94);
  };
  buildCeilingLighting();

  return root;
}
