/**
 * internetHallway.js — Authentic UB LRC Internet Room Corridor & Lounge Area.
 *
 * Faithfully reproduces the authentic campus reference photo (media_1792145966376_ae02cc57.png):
 * 1. Continuous High-Gloss Porcelain Tile Floor Overlay:
 *    - Spans 6.00m width (X = -11.33 to -5.33, 10 full 60cm tiles across) and extends
 *      continuously from Z = 10.65 (Internet Room glass entrance) to Z = 18.80 (past viewer).
 *
 * 2. Left Side Two-Tone Chocolate Brown & Golden Mustard Yellow Lounge Area (X = -5.33):
 *    - Foreground Curved L-Return / Ottoman (Z = 15.80 to 16.90) in the bottom-left foreground.
 *    - Main 3-Seater Sofa Bench (Z = 13.20 to 15.80) beneath the 4-bay dark-tinted mahogany window.
 *    - Low Black Rectangular Smoke-Glass Coffee Table (X = -6.58, Z = 14.50).
 *    - Standalone Matching Two-Tone Armchair Cube (X = -5.78, Z = 12.42, slightly angled).
 *    - Tall 4-Tier Open-Frame Slotted-Steel Book/Periodical Rack (X = -5.70, Z = 11.45).
 *    - "Knowledge Resource Collection" 4-Tier Display Rack (X = -6.28, Z = 10.88) & Roll-Up Banner (X = -7.12, Z = 10.86).
 *
 * 3. Right Side Structural Wall Pillar with Switch & Open-Back Slotted-Steel Racks (X = -11.22 to -9.55):
 *    - White Ceramic Potted Dracaena Plant beside sliding door frame (X = -9.55, Z = 10.92).
 *    - Unobstructed view through the right glass partition directly to the green-tinted glass-top
 *      Logbook Reception Desk and green-framed standee sign inside the Internet Room.
 *    - Prominent Right-Wall White Structural Pillar / Pilaster (X = -11.04, Z = 12.15) wrapped with
 *      dark mahogany crown molding, secondary trim band, chair rail, baseboard, and waist-high light switch box.
 *    - Open-Back Slotted-Angle Light-Grey Steel Shelf Unit (X = -10.35, Z = 12.95) with compact royal-blue
 *      category plaques ("NURSING AND MIDWIFERY", "EDUCATION", "PSYCHOLOGY") and face-out textbooks,
 *      allowing clear sightlines through the open frame to the glass partition and interior brown door.
 *    - Foreground Right Open-Frame Slotted-Steel Periodical Display Rack (X = -10.92, Z = 15.35) with
 *      slender corner angle-iron posts (no solid side slabs).
 *
 * 4. Internet Room Glass Partition, White Aluminum Sliding Door & Crimson "INTERNET ROOM" Sign (Z = 10.65):
 *    - Full-width dark mahogany framed glass partition with upper transom glass.
 *    - Compact crimson red "INTERNET ROOM" sign mounted on the mahogany transom header bar above the doorway.
 *    - White/silver powder-coated aluminum sliding door leaf with mid-rail and notice card on the left edge
 *      of the doorway, leaving wide open passage into the Internet Room.
 *
 * 5. STRICT CONSTRAINT: Zero humanoid student meshes or avatars anywhere in corridor or lab.
 */

import { CH } from '../layout/anchors.js';

export function buildInternetHallway(scene, parent) {
  const root = new BABYLON.TransformNode('internet_hallway_root', scene);
  root.parent = parent;

  // ── Material Helpers ────────────────────────────────────────────────────────
  const mat = (name, r, g, b, { spec = 0.05, power = 16, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_ih_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  const makeUnlitSignMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_unlit_ih_' + name, scene);
    m.diffuseTexture  = dt;
    m.emissiveTexture = dt;
    m.emissiveColor   = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  // Authentic Materials matching Reference Photo (media_1792145966376_ae02cc57.png)
  const brownLeather  = mat('brown_leather',    0.24, 0.12, 0.07, { spec: 0.24, power: 32 }); // Deep chocolate brown
  const yellowLeather = mat('yellow_leather',   0.92, 0.68, 0.14, { spec: 0.28, power: 28 }); // Golden mustard yellow
  const yellowTrim    = mat('yellow_trim',      0.95, 0.72, 0.16, { spec: 0.32, power: 36 });
  const woodTrim      = mat('wood_trim_ih',     0.35, 0.16, 0.08, { spec: 0.20, power: 32 }); // Rich dark mahogany
  const metalGrey     = mat('metal_grey_ih',    0.74, 0.76, 0.78, { spec: 0.45, power: 40 }); // Slotted-angle light grey steel
  const whitePlastic  = mat('white_plastic_ih', 0.94, 0.95, 0.96, { spec: 0.40, power: 32 });
  const wallWhite     = mat('wall_white_ih',    0.94, 0.94, 0.93, { spec: 0.05, power: 16 });
  const blackSteel    = mat('black_steel_ih',   0.10, 0.10, 0.11, { spec: 0.45, power: 48 }); // Coffee table frame
  const plantLeaf     = mat('plant_leaf_ih',    0.16, 0.50, 0.22, { spec: 0.30, power: 32 });
  const plantSoil     = mat('plant_soil_ih',    0.18, 0.12, 0.08);

  // ── Primitive Helpers ───────────────────────────────────────────────────────
  const box = (name, w, h, d, x, y, z, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('ih_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(x, y, z);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, x, y, z, m, coll = false, par = root, tess = 24) => {
    const c = BABYLON.MeshBuilder.CreateCylinder('ih_' + name, {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(x, y, z);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  const plane = (name, w, h, x, y, z, rotY, m, par = root) => {
    const p = BABYLON.MeshBuilder.CreatePlane('ih_' + name, { width: w, height: h }, scene);
    p.parent = par;
    p.position = new BABYLON.Vector3(x, y, z);
    p.rotation.y = rotY;
    p.material = m;
    return p;
  };

  // ─── 1. Continuous Polished Porcelain Tile Corridor Floor Overlay ───────────
  // Spans Z = 10.65 to 15.65 across 6.00m width (authentic corridor length)
  const buildPolishedTileFloor = () => {
    const floorW = 6.00; // spans X from -11.33 to -5.33
    const floorD = 5.00; // spans Z from 10.65 to 15.65 cleanly
    const floorX = -8.33;
    const floorZ = 13.15;

    const res = 1024;
    const dtFloor = new BABYLON.DynamicTexture('dt_ih_floor', { width: res, height: res }, scene, false);
    const fCtx = dtFloor.getContext();

    // High-gloss porcelain tile base
    fCtx.fillStyle = '#f4f5f8';
    fCtx.fillRect(0, 0, res, res);

    // Subtle ceramic inner bevel
    fCtx.fillStyle = '#fafbfc';
    fCtx.fillRect(6, 6, res - 12, res - 12);

    // Clean distinct gray grout seams (3mm authentic joint)
    fCtx.fillStyle = '#b0b3b9';
    fCtx.fillRect(0, 0, res, 6);
    fCtx.fillRect(0, 0, 6, res);
    fCtx.fillRect(res - 6, 0, 6, res);
    fCtx.fillRect(0, res - 6, res, 6);
    dtFloor.update();

    // Authentic 0.60m x 0.60m ceramic tile scale (10.0 tiles wide)
    dtFloor.uScale = floorW / 0.60;
    dtFloor.vScale = floorD / 0.60;
    dtFloor.wrapU  = BABYLON.Texture.WRAP_ADDRESSMODE;
    dtFloor.wrapV  = BABYLON.Texture.WRAP_ADDRESSMODE;

    const floorMat = new BABYLON.StandardMaterial('mat_ih_tile_floor', scene);
    floorMat.diffuseTexture = dtFloor;
    floorMat.specularColor  = new BABYLON.Color3(0.65, 0.65, 0.68);
    floorMat.specularPower  = 64;
    floorMat.maxSimultaneousLights = 8;

    const flMesh = BABYLON.MeshBuilder.CreateGround('ih_tile_floor_overlay', { width: floorW, height: floorD }, scene);
    flMesh.parent = root;
    flMesh.position = new BABYLON.Vector3(floorX, 0.003, floorZ);
    flMesh.material = floorMat;
    flMesh.checkCollisions = false;
    flMesh.receiveShadows  = true;
  };
  buildPolishedTileFloor();

  // ─── 2. Authentic Two-Tone Lounge Furniture & Left Slotted-Steel Rack ───────
  // Arranged along the east wall (X = -5.33) from Z = 11.20 to 15.60
  const buildTwoToneLoungeArea = () => {
    const loungeNode = new BABYLON.TransformNode('lounge_area_node', scene);
    loungeNode.parent = root;

    const wallX = -5.33; // East corridor wall face
    const seatH = 0.42;  // standard library lounge seat height
    const backH = 0.46;  // backrest height (reaches Y = 0.88m right under window sill)
    const backD = 0.20;  // backrest cushion depth

    // A. Main 3-Seater Couch Bench (along X = -5.33 from Z = 12.95 to 15.05, length 2.10m)
    const sofaLen = 2.10;
    const sofaZ   = 14.00;
    const seatD   = 0.80;
    const sofaX   = wallX - seatD / 2; // -5.73

    // Chocolate brown leather seat cushion
    box('sofa_main_seat', seatD, seatH, sofaLen, sofaX, seatH / 2, sofaZ, brownLeather, true, loungeNode);

    // Golden-yellow accent trim piping running along bottom base rim
    box('sofa_main_trim_b', seatD + 0.02, 0.08, sofaLen + 0.02, sofaX, 0.04, sofaZ, yellowTrim, false, loungeNode);

    // Golden mustard-yellow backrest cushion (against east wall below the 4-bay window)
    const backX = wallX - backD / 2; // -5.43
    box('sofa_main_back', backD, backH, sofaLen, backX, seatH + backH / 2, sofaZ, yellowLeather, true, loungeNode);

    // Segmented cushion vertical seams on backrest (3 cushions)
    for (let c = 1; c < 3; c++) {
      const cz = sofaZ - sofaLen / 2 + c * (sofaLen / 3);
      box(`sofa_seam_${c}`, backD + 0.01, backH, 0.02, backX, seatH + backH / 2, cz, woodTrim, false, loungeNode);
    }

    // B. Foreground Curved L-Return / Ottoman (Z = 15.05 -> 15.60, bottom-left foreground of photo)
    const retW = 0.95;
    const retX = wallX - retW / 2;
    const retZ = 15.325;
    const retD = 0.55;

    box('sofa_ret_seat', retW, seatH, retD, retX, seatH / 2, retZ, brownLeather, true, loungeNode);
    box('sofa_ret_trim', retW + 0.02, 0.08, retD + 0.02, retX, 0.04, retZ, yellowTrim, false, loungeNode);

    // Generous rounded outer corner transition cylinder (bottom-left foreground curve)
    const roundX = wallX - retW + retD * 0.32;
    cyl('sofa_ret_round', retD * 0.94, retD * 0.94, seatH, roundX, seatH / 2, retZ, brownLeather, false, loungeNode, 28);
    cyl('sofa_ret_round_trim', retD * 0.96, retD * 0.96, 0.08, roundX, 0.04, retZ, yellowTrim, false, loungeNode, 28);

    // C. Low Black Rectangular Smoke-Glass Coffee Table (Centered in front of sofa at X = -6.58, Z = 14.00)
    const tblX = -6.58;
    const tblZ = 14.00;
    const tblW = 0.58; // depth along X
    const tblL = 1.20; // length along Z
    const tblH = 0.42;

    const glassMat = mat('glass_smoke', 0.10, 0.13, 0.16, { spec: 0.92, power: 64, alpha: 0.48 });
    box('coffee_tbl_glass', tblW, 0.015, tblL, tblX, tblH - 0.0075, tblZ, glassMat, true, loungeNode);
    box('coffee_frame_t', tblW + 0.015, 0.028, tblL + 0.015, tblX, tblH - 0.02, tblZ, blackSteel, true, loungeNode);

    const lx = tblW / 2 - 0.04;
    const lz = tblL / 2 - 0.04;
    cyl('coffee_leg_1', 0.032, 0.032, tblH - 0.02, tblX - lx, (tblH - 0.02) / 2, tblZ - lz, blackSteel, false, loungeNode);
    cyl('coffee_leg_2', 0.032, 0.032, tblH - 0.02, tblX + lx, (tblH - 0.02) / 2, tblZ - lz, blackSteel, false, loungeNode);
    cyl('coffee_leg_3', 0.032, 0.032, tblH - 0.02, tblX - lx, (tblH - 0.02) / 2, tblZ + lz, blackSteel, false, loungeNode);
    cyl('coffee_leg_4', 0.032, 0.032, tblH - 0.02, tblX + lx, (tblH - 0.02) / 2, tblZ + lz, blackSteel, false, loungeNode);

    box('coffee_str_x1', tblW - 0.08, 0.02, 0.02, tblX, 0.12, tblZ - lz, blackSteel, false, loungeNode);
    box('coffee_str_x2', tblW - 0.08, 0.02, 0.02, tblX, 0.12, tblZ + lz, blackSteel, false, loungeNode);

    box('coffee_low_shelf', tblW - 0.08, 0.015, tblL - 0.08, tblX, 0.15, tblZ, blackSteel, false, loungeNode);
    box('coffee_mag_1', 0.22, 0.012, 0.28, tblX - 0.06, 0.165, tblZ - 0.22, mat('mag_c1', 0.85, 0.22, 0.18), false, loungeNode);
    box('coffee_mag_2', 0.20, 0.012, 0.26, tblX + 0.04, 0.165, tblZ + 0.22, mat('mag_c2', 0.18, 0.45, 0.80), false, loungeNode);

    // D. Standalone Matching Lounge Armchair Cube (Positioned at X = -5.78, Z = 12.42, slightly angled)
    const armNode = new BABYLON.TransformNode('arm_cube_node', scene);
    armNode.parent = loungeNode;
    armNode.position = new BABYLON.Vector3(-5.78, 0, 12.42);
    armNode.rotation.y = -0.16; // Slightly angled toward the coffee table as in reference photo

    const cubeW = 0.78;
    const cubeL = 0.74;
    box('arm_cube_seat', cubeW, seatH, cubeL, 0, seatH / 2, 0, brownLeather, true, armNode);
    box('arm_cube_trim', cubeW + 0.02, 0.08, cubeL + 0.02, 0, 0.04, 0, yellowTrim, false, armNode);
    box('arm_cube_back', backD, backH, cubeL, cubeW / 2 - backD / 2, seatH + backH / 2, 0, yellowLeather, true, armNode);

    // E. Tall 4-Tier Open-Frame Grey Slotted-Steel Book/Periodical Rack (between armchair & Knowledge Rack)
    // Clearly visible in reference photo against the solid white left wall at Z = 11.50
    const lmrNode = new BABYLON.TransformNode('left_steel_rack_node', scene);
    lmrNode.parent = loungeNode;
    const lmrX = -5.66;
    const lmrZ = 11.52;
    const lmrD = 0.38; // depth along X
    const lmrW = 0.82; // width along Z
    const lmrH = 1.72;

    // 4 Open-frame slotted-angle steel corner uprights
    [[-lmrD / 2 + 0.016, -lmrW / 2 + 0.016], [lmrD / 2 - 0.016, -lmrW / 2 + 0.016],
     [-lmrD / 2 + 0.016,  lmrW / 2 - 0.016], [lmrD / 2 - 0.016,  lmrW / 2 - 0.016]].forEach(([ox, oz], pIdx) => {
      box(`lmr_post_${pIdx}`, 0.032, lmrH, 0.032, lmrX + ox, lmrH / 2, lmrZ + oz, metalGrey, true, lmrNode);
    });

    // 5 Horizontal grey steel shelf tiers with upright reference volumes/binders
    const lmrLevels = [0.18, 0.56, 0.94, 1.32, 1.68];
    lmrLevels.forEach((sy, sIdx) => {
      box(`lmr_sh_${sIdx}`, lmrD, 0.022, lmrW, lmrX, sy, lmrZ, metalGrey, false, lmrNode);
      if (sIdx < 4) {
        for (let b = 0; b < 5; b++) {
          const bz = lmrZ - lmrW / 2 + 0.12 + b * 0.14;
          const bCol = mat(`lmr_bk_${sIdx}_${b}`, 0.22 + ((b + sIdx) % 3) * 0.25, 0.32 + (b % 2) * 0.20, 0.52);
          box(`lmr_vol_${sIdx}_${b}`, 0.22, 0.26, 0.045, lmrX, sy + 0.14, bz, bCol, false, lmrNode);
        }
      }
    });
  };
  buildTwoToneLoungeArea();

  // ─── 3. "Knowledge Resource Collection" Metal Display Rack ──────────────────
  // Positioned along back wall, left of door at X = -6.28, Z = 10.88, facing NORTH towards camera
  const buildKnowledgeResourceRack = () => {
    const rackNode = new BABYLON.TransformNode('rack_knowledge_node', scene);
    rackNode.parent = root;

    const rX = -6.28;
    const rZ = 10.88;
    const rW = 0.92; // along X (facing North)
    const rD = 0.40;
    const rH = 1.68;

    // Upright steel posts
    box('kr_post_l', 0.035, rH, 0.035, rX - rW / 2 + 0.02, rH / 2, rZ, metalGrey, true, rackNode);
    box('kr_post_r', 0.035, rH, 0.035, rX + rW / 2 - 0.02, rH / 2, rZ, metalGrey, true, rackNode);
    box('kr_base_l', 0.035, 0.035, rD,  rX - rW / 2 + 0.02, 0.02,   rZ + rD / 4, metalGrey, false, rackNode);
    box('kr_base_r', 0.035, 0.035, rD,  rX + rW / 2 - 0.02, 0.02,   rZ + rD / 4, metalGrey, false, rackNode);

    // 4 Slanted Display Shelves facing North
    const shelfTiers = [0.35, 0.68, 1.00, 1.32];
    shelfTiers.forEach((ty, tIdx) => {
      const sh = box(`kr_shelf_${tIdx}`, rW - 0.04, 0.02, rD * 0.75, rX, ty, rZ + 0.05, metalGrey, false, rackNode);
      sh.rotation.x = 0.22;
      box(`kr_lip_${tIdx}`, rW - 0.04, 0.04, 0.015, rX, ty + 0.02, rZ + rD * 0.40, metalGrey, false, rackNode);

      const bookColors = [
        mat(`kr_b_${tIdx}_1`, 0.20, 0.45, 0.80),
        mat(`kr_b_${tIdx}_2`, 0.85, 0.25, 0.20),
        mat(`kr_b_${tIdx}_3`, 0.18, 0.60, 0.32),
      ];
      for (let k = 0; k < 3; k++) {
        const bx = rX - rW / 3 + k * (rW / 3);
        const bk = box(`kr_bk_${tIdx}_${k}`, 0.22, 0.26, 0.025, bx, ty + 0.13, rZ + rD * 0.30, bookColors[k], false, rackNode);
        bk.rotation.x = 0.22;
      }
    });

    // Top Prominent Blue Signboard: "Knowledge Resource Collection"
    const signW = rW - 0.02;
    const signH = 0.28;
    const signY = rH + 0.02;
    box('kr_sign_backing', signW, signH, 0.02, rX, signY, rZ, whitePlastic, false, rackNode);

    const dtKR = new BABYLON.DynamicTexture('dt_kr_sign', { width: 512, height: 256 }, scene, false);
    const kCtx = dtKR.getContext();
    kCtx.fillStyle = '#1a5fb4';
    kCtx.fillRect(0, 0, 512, 256);

    // Gold emblem logo on left
    kCtx.fillStyle = '#ffd700';
    kCtx.beginPath();
    kCtx.arc(60, 128, 40, 0, Math.PI * 2);
    kCtx.fill();
    kCtx.fillStyle = '#1a5fb4';
    kCtx.beginPath();
    kCtx.arc(60, 128, 30, 0, Math.PI * 2);
    kCtx.fill();
    kCtx.fillStyle = '#ffd700';
    kCtx.beginPath();
    kCtx.moveTo(45, 160);
    kCtx.lineTo(35, 215);
    kCtx.lineTo(60, 200);
    kCtx.lineTo(85, 215);
    kCtx.lineTo(75, 160);
    kCtx.fill();

    kCtx.fillStyle = '#ffffff';
    kCtx.font = 'bold 16px Arial, sans-serif';
    kCtx.textAlign = 'left';
    kCtx.fillText('UNIVERSITY OF BATANGAS - LRC', 120, 48);

    kCtx.fillStyle = '#ffd700';
    kCtx.font = '900 38px "Arial Black", Arial, sans-serif';
    kCtx.fillText('Knowledge', 120, 95);

    kCtx.fillStyle = '#ff4d4d';
    kCtx.font = '900 34px "Arial Black", Arial, sans-serif';
    kCtx.fillText('Resource', 120, 142);

    kCtx.fillStyle = '#ffffff';
    kCtx.font = 'bold 32px "Arial Black", Arial, sans-serif';
    kCtx.fillText('Collection', 285, 142);

    kCtx.fillStyle = '#d0e0ff';
    kCtx.font = 'italic 16px Arial, sans-serif';
    kCtx.fillText('Curated Reference & Specialized Archives', 120, 192);
    dtKR.update();

    const krMat = makeUnlitSignMat('kr_sign', dtKR);
    plane('kr_sign_face', signW, signH, rX, signY, rZ + 0.015, Math.PI, krMat, rackNode);
  };
  buildKnowledgeResourceRack();

  // ─── 4. Roll-up Standing Banner (Beside East Glass Partition) ───────────────
  const buildRollUpBanner = () => {
    const bNode = new BABYLON.TransformNode('banner_rollup_node', scene);
    bNode.parent = root;

    const bX = -7.12;
    const bZ = 10.86;
    const bW = 0.46;
    const bH = 1.88;

    box('banner_base', bW + 0.05, 0.06, 0.12, bX, 0.03, bZ, metalGrey, false, bNode);
    cyl('banner_pole', 0.015, 0.015, bH, bX, bH / 2, bZ - 0.04, metalGrey, false, bNode);

    const dtBanner = new BABYLON.DynamicTexture('dt_banner_lrc', { width: 512, height: 1024 }, scene, false);
    const bnCtx = dtBanner.getContext();
    bnCtx.fillStyle = '#ffffff';
    bnCtx.fillRect(0, 0, 512, 1024);

    bnCtx.fillStyle = '#7a1828';
    bnCtx.fillRect(0, 0, 512, 180);

    bnCtx.fillStyle = '#ffd700';
    bnCtx.beginPath();
    bnCtx.arc(256, 90, 42, 0, Math.PI * 2);
    bnCtx.fill();

    bnCtx.fillStyle = '#ffffff';
    bnCtx.font = 'bold 32px Arial, sans-serif';
    bnCtx.textAlign = 'center';
    bnCtx.fillText('UNIVERSITY OF BATANGAS', 256, 160);

    bnCtx.fillStyle = '#7a1828';
    bnCtx.font = '900 44px "Arial Black", Arial, sans-serif';
    bnCtx.fillText('LEARNING RESOURCE', 256, 260);
    bnCtx.fillText('CENTER', 256, 310);

    bnCtx.fillStyle = '#e8ecf4';
    bnCtx.fillRect(40, 360, 432, 400);
    bnCtx.strokeStyle = '#c0c8d8';
    bnCtx.lineWidth = 4;
    bnCtx.strokeRect(40, 360, 432, 400);

    bnCtx.fillStyle = '#1a5fb4';
    bnCtx.font = 'bold 36px Arial, sans-serif';
    bnCtx.fillText('DISCOVER • LEARN', 256, 540);
    bnCtx.fillText('SUCCEED', 256, 590);

    bnCtx.fillStyle = '#101011';
    bnCtx.fillRect(0, 920, 512, 104);
    bnCtx.fillStyle = '#ffffff';
    bnCtx.font = 'bold 24px Arial, sans-serif';
    bnCtx.fillText('www.ub.edu.ph', 256, 975);
    dtBanner.update();

    const bannerMat = makeUnlitSignMat('banner_mat', dtBanner);
    plane('banner_face', bW, bH, bX, bH / 2 + 0.03, bZ + 0.005, Math.PI, bannerMat, bNode);
  };
  buildRollUpBanner();

  // ─── 5. Full Internet Room Partition Wall & Entrance Portal (Z = 10.65) ─────
  const buildInternetRoomWallAndDoor = () => {
    const wallNode = new BABYLON.TransformNode('internet_wall_node', scene);
    wallNode.parent = root;

    const wallZ      = 10.65;
    const wallXW     = -11.33; // West edge
    const wallXE     = -5.33;  // East edge (flush with east corridor wall)
    const wallW      = wallXE - wallXW; // 6.00m
    const wallMidX   = (wallXW + wallXE) / 2; // -8.33

    const doorMidX   = -8.33;
    const doorW      = 1.70;
    const doorH      = 2.45;
    const doorStartX = doorMidX - doorW / 2; // -9.18
    const doorEndX   = doorMidX + doorW / 2; // -7.48

    const glassMat = mat('glass_internet_wall', 0.90, 0.95, 1.00, { alpha: 0.14, spec: 0.88 });
    const woodMat  = woodTrim;

    // A. Bottom Mahogany Base Rail (Kickplate along back wall)
    box('iw_base_w', doorStartX - wallXW, 0.10, 0.08, (wallXW + doorStartX) / 2, 0.05, wallZ, woodMat, true, wallNode);
    box('iw_base_e', wallXE - doorEndX,   0.10, 0.08, (doorEndX + wallXE) / 2,   0.05, wallZ, woodMat, true, wallNode);

    // B. West Glass Panel Section (from X = -11.33 to -9.18, height Y = 0.10 -> 2.45)
    const westPaneW = doorStartX - wallXW; // 2.15m
    const westMidX  = (wallXW + doorStartX) / 2;
    box('iw_glass_w', westPaneW, doorH - 0.10, 0.02, westMidX, 0.10 + (doorH - 0.10) / 2, wallZ, glassMat, true, wallNode);

    // Vertical rectangular mullions on west pane
    box('iw_mul_w1', 0.06, doorH, 0.08, wallXW, doorH / 2, wallZ, woodMat, true, wallNode);
    box('iw_mul_w2', 0.06, doorH, 0.08, westMidX, doorH / 2, wallZ, woodMat, false, wallNode);

    // C. East Glass Panel Section (from X = -7.48 to -5.33, height Y = 0.10 -> 2.45)
    const eastPaneW = wallXE - doorEndX; // 2.15m
    const eastMidX  = (doorEndX + wallXE) / 2;
    box('iw_glass_e', eastPaneW, doorH - 0.10, 0.02, eastMidX, 0.10 + (doorH - 0.10) / 2, wallZ, glassMat, true, wallNode);

    // Vertical rectangular mullions on east pane
    box('iw_mul_e1', 0.06, doorH, 0.08, eastMidX, doorH / 2, wallZ, woodMat, false, wallNode);
    box('iw_mul_e2', 0.06, doorH, 0.08, wallXE, doorH / 2, wallZ, woodMat, true, wallNode);

    // D. Entrance Portal Frame (Jambs & Transom Header Beam at Y = 2.45m)
    box('iw_door_jamb_l', 0.08, doorH, 0.08, doorStartX, doorH / 2, wallZ, woodMat, true, wallNode);
    box('iw_door_jamb_r', 0.08, doorH, 0.08, doorEndX,   doorH / 2, wallZ, woodMat, true, wallNode);
    box('iw_door_transom_bar', wallW, 0.07, 0.09, wallMidX, doorH + 0.035, wallZ, woodMat, true, wallNode);

    // E. Upper Transom Glass Section (Y = 2.52m -> 3.20m)
    box('iw_transom_glass', wallW, CH - (doorH + 0.07), 0.02, wallMidX, doorH + 0.07 + (CH - doorH - 0.07) / 2, wallZ, glassMat, true, wallNode);
    box('iw_transom_post_l', 0.06, CH - (doorH + 0.07), 0.08, doorStartX, doorH + 0.07 + (CH - doorH - 0.07) / 2, wallZ, woodMat, false, wallNode);
    box('iw_transom_post_r', 0.06, CH - (doorH + 0.07), 0.08, doorEndX,   doorH + 0.07 + (CH - doorH - 0.07) / 2, wallZ, woodMat, false, wallNode);
    box('iw_transom_post_m', 0.05, CH - (doorH + 0.07), 0.08, doorMidX,   doorH + 0.07 + (CH - doorH - 0.07) / 2, wallZ, woodMat, false, wallNode);

    // F. Sleek Crimson Red Acrylic "INTERNET ROOM" Signboard on Header Beam (matching media_1792145966376_ae02cc57.png)
    const signX = -8.52;
    const signY = 2.50;
    const signW = 0.68;
    const signH = 0.13;
    const signD = 0.025;

    box('door_sign_base', signW, signH, signD, signX, signY, wallZ + 0.035, mat('red_acrylic', 0.75, 0.10, 0.16));

    const dtDoor = new BABYLON.DynamicTexture('dt_door_internet', { width: 512, height: 112 }, scene, false);
    const dCtx = dtDoor.getContext();
    dCtx.fillStyle = '#c41828';
    dCtx.fillRect(0, 0, 512, 112);

    dCtx.lineWidth = 5;
    dCtx.strokeStyle = '#ffffff';
    dCtx.strokeRect(5, 5, 502, 102);

    dCtx.fillStyle = '#ffffff';
    dCtx.font = '900 48px "Arial Black", Arial, sans-serif';
    dCtx.textAlign = 'center';
    dCtx.textBaseline = 'middle';
    dCtx.fillText('INTERNET ROOM', 256, 56);
    dtDoor.update();

    const doorSignMat = makeUnlitSignMat('door_sign', dtDoor);
    plane('door_sign_front', signW - 0.01, signH - 0.01, signX, signY, wallZ + 0.035 + signD / 2 + 0.002, Math.PI, doorSignMat);
    plane('door_sign_back',  signW - 0.01, signH - 0.01, signX, signY, wallZ + 0.035 - signD / 2 - 0.002, 0,       doorSignMat);

    // G. White/Silver Aluminum Sliding Door Leaf (slid open to left edge of doorway, leaving 1.50m clear passage)
    const doorLeafW = 0.90;
    const doorLeafH = 2.42;
    const slidDoorX = doorStartX - doorLeafW / 2 + 0.18; // -9.45 (shows white aluminum edge & notice card while leaving doorway wide open)
    const alumMat   = mat('alum_frame', 0.90, 0.91, 0.93, { spec: 0.55 });

    // Overhead white aluminum sliding track rail
    box('sliding_track_rail', doorLeafW * 2.1, 0.055, 0.045, doorStartX, doorLeafH + 0.025, wallZ + 0.03, alumMat);

    box('sliding_glass_leaf', doorLeafW, doorLeafH, 0.018, slidDoorX, doorLeafH / 2, wallZ + 0.03, glassMat);
    box('sliding_frame_t', doorLeafW, 0.05, 0.035, slidDoorX, doorLeafH - 0.025, wallZ + 0.03, alumMat);
    box('sliding_frame_b', doorLeafW, 0.09, 0.035, slidDoorX, 0.045, wallZ + 0.03, alumMat);
    box('sliding_frame_m', doorLeafW, 0.045, 0.035, slidDoorX, 1.12, wallZ + 0.03, alumMat); // Authentic horizontal mid-rail!
    box('sliding_frame_l', 0.05, doorLeafH, 0.035, slidDoorX - doorLeafW / 2 + 0.025, doorLeafH / 2, wallZ + 0.03, alumMat);
    box('sliding_frame_r', 0.05, doorLeafH, 0.035, slidDoorX + doorLeafW / 2 - 0.025, doorLeafH / 2, wallZ + 0.03, alumMat);
    cyl('sliding_handle', 0.022, 0.022, 0.34, slidDoorX + doorLeafW / 2 - 0.07, 1.12, wallZ + 0.05, alumMat);

    // Small pink/white door notice card mounted above the sliding door mid-rail (visible in reference photo!)
    box('sliding_door_notice_bg', 0.22, 0.15, 0.006, slidDoorX + 0.16, 1.26, wallZ + 0.042, mat('sd_pink', 0.92, 0.58, 0.66));
    box('sliding_door_notice_fg', 0.18, 0.11, 0.008, slidDoorX + 0.16, 1.26, wallZ + 0.044, whitePlastic);

    // H. Ceiling fluorescent troffer inside lab casting soft downlight into hallway
    const labLight = new BABYLON.PointLight('ir_door_point_light', new BABYLON.Vector3(-8.33, 3.0, 9.20), scene);
    labLight.intensity = 0.55;
    labLight.range     = 6.5;
    labLight.diffuse   = new BABYLON.Color3(0.95, 0.96, 1.0);
    labLight.specular  = new BABYLON.Color3(0.40, 0.40, 0.45);
  };
  buildInternetRoomWallAndDoor();

  // ─── 6. Right Side: Potted Plant, Structural Wall Pillar with Switch & Open-Back Steel Racks ───
  const buildRightSideFeatures = () => {
    // A. White Ceramic Potted Indoor Plant Beside Door Frame (X = -9.55, Z = 10.92)
    const plNode = new BABYLON.TransformNode('potted_plant_node', scene);
    plNode.parent = root;
    const ptX = -9.55;
    const ptZ = 10.92;

    cyl('pot_body', 0.30, 0.24, 0.38, ptX, 0.19, ptZ, whitePlastic, true, plNode, 24);
    cyl('pot_soil', 0.27, 0.27, 0.04, ptX, 0.36, ptZ, plantSoil, false, plNode, 24);

    const numLeaves = 12;
    for (let i = 0; i < numLeaves; i++) {
      const angle = (i * Math.PI * 2) / numLeaves;
      const leafH = 0.42 + (i % 3) * 0.06;
      const leafW = 0.13;
      const lx = ptX + Math.sin(angle) * 0.15;
      const lz = ptZ + Math.cos(angle) * 0.15;
      const ly = 0.50 + (i % 4) * 0.05;

      const lf = box(`plant_leaf_${i}`, leafW, leafH, 0.008, lx, ly, lz, plantLeaf, false, plNode);
      lf.rotation.y = angle;
      lf.rotation.x = 0.38;
    }

    // B. Authentic Right-Wall White Structural Pillar / Pilaster with Light Switch Box
    // Visible on the right wall of media_1792145966376_ae02cc57.png right behind the Nursing & Midwifery shelf!
    const pilNode = new BABYLON.TransformNode('hw_right_pillar_node', scene);
    pilNode.parent = root;
    const pilW = 0.36; // projects 0.36m into corridor from X = -11.22 to -10.86
    const pilD = 0.44; // along Z
    const pilX = -11.22 + pilW / 2; // -11.04
    const pilZ = 12.15;
    const pilInnerX = -11.22 + pilW; // -10.86 (inner corridor-facing surface)

    box('hw_right_pillar', pilW, CH - 0.01, pilD, pilX, (CH - 0.01) / 2, pilZ, wallWhite, true, pilNode);

    // Dark mahogany crown molding wrapping around top of right-wall pillar
    box('hw_pil_crown_f', 0.06, 0.12, pilD + 0.12, pilInnerX + 0.02, CH - 0.06, pilZ, woodTrim, false, pilNode);
    box('hw_pil_crown_n', pilW + 0.06, 0.12, 0.06, pilX + 0.02, CH - 0.06, pilZ + pilD / 2 + 0.02, woodTrim, false, pilNode);
    box('hw_pil_crown_s', pilW + 0.06, 0.12, 0.06, pilX + 0.02, CH - 0.06, pilZ - pilD / 2 - 0.02, woodTrim, false, pilNode);

    // Secondary decorative mahogany trim band ~35cm below ceiling wrapping around pillar
    box('hw_pil_band_f', 0.04, 0.04, pilD + 0.08, pilInnerX + 0.015, CH - 0.35, pilZ, woodTrim, false, pilNode);
    box('hw_pil_band_n', pilW + 0.04, 0.04, 0.04, pilX + 0.015, CH - 0.35, pilZ + pilD / 2 + 0.015, woodTrim, false, pilNode);
    box('hw_pil_band_s', pilW + 0.04, 0.04, 0.04, pilX + 0.015, CH - 0.35, pilZ - pilD / 2 - 0.015, woodTrim, false, pilNode);

    // Mid-wall mahogany chair rail & bottom baseboard wrapping around pillar
    box('hw_pil_rail_f', 0.05, 0.04, pilD + 0.08, pilInnerX + 0.02, 0.90, pilZ, woodTrim, false, pilNode);
    box('hw_pil_rail_n', pilW + 0.05, 0.04, 0.05, pilX + 0.02, 0.90, pilZ + pilD / 2 + 0.02, woodTrim, false, pilNode);
    box('hw_pil_rail_s', pilW + 0.05, 0.04, 0.05, pilX + 0.02, 0.90, pilZ - pilD / 2 - 0.02, woodTrim, false, pilNode);
    box('hw_pil_base_f', 0.05, 0.10, pilD + 0.08, pilInnerX + 0.02, 0.05, pilZ, woodTrim, false, pilNode);
    box('hw_pil_base_n', pilW + 0.05, 0.10, 0.05, pilX + 0.02, 0.05, pilZ + pilD / 2 + 0.02, woodTrim, false, pilNode);
    box('hw_pil_base_s', pilW + 0.05, 0.10, 0.05, pilX + 0.02, 0.05, pilZ - pilD / 2 - 0.02, woodTrim, false, pilNode);

    // Waist-high Beige Double-Gang Wall Light Switch Box & Vertical PVC Conduit on Pillar Face (matching reference photo!)
    const swBeigeMat  = mat('hw_sw_beige', 0.85, 0.81, 0.68, { spec: 0.25 });
    const swBorderMat = mat('hw_sw_border', 0.55, 0.50, 0.38);
    const swY = 1.32;
    box('hw_pil_sw_box', 0.028, 0.13, 0.14, pilInnerX + 0.014, swY, pilZ, swBeigeMat, false, pilNode);
    box('hw_pil_sw_rim_1', 0.008, 0.095, 0.052, pilInnerX + 0.029, swY, pilZ - 0.032, swBorderMat, false, pilNode);
    box('hw_pil_sw_rim_2', 0.008, 0.095, 0.052, pilInnerX + 0.029, swY, pilZ + 0.032, swBorderMat, false, pilNode);
    box('hw_pil_sw_rocker_1', 0.010, 0.055, 0.034, pilInnerX + 0.033, swY, pilZ - 0.032, whitePlastic, false, pilNode);
    box('hw_pil_sw_rocker_2', 0.010, 0.055, 0.034, pilInnerX + 0.033, swY, pilZ + 0.032, whitePlastic, false, pilNode);
    // Vertical PVC conduit running up from switch box to ceiling
    const condH = (CH - 0.10) - (swY + 0.065);
    box('hw_pil_sw_conduit', 0.016, condH, 0.024, pilInnerX + 0.008, swY + 0.065 + condH / 2, pilZ, whitePlastic, false, pilNode);

    // C. Open-Back Slotted-Angle Grey Steel "NURSING AND MIDWIFERY / EDUCATION / PSYCHOLOGY" Shelf Unit
    // Sits at X = -10.32, Z = 13.05 facing North (+Z) with OPEN BACK & OPEN SIDES so the glass partition,
    // potted plant, and interior brown wooden door are clearly visible through the shelves!
    const prNode = new BABYLON.TransformNode('rack_periodical_node', scene);
    prNode.parent = root;

    const pX = -10.32;
    const pZ = 13.05;
    const pW = 1.30; // width along X
    const pD = 0.38; // depth along Z
    const pH = 1.76;

    // 4 Slender Slotted-Angle Grey Steel Corner Posts (NO solid back wall or side slabs!)
    const postHalfW = pW / 2 - 0.018;
    const postHalfD = pD / 2 - 0.018;
    [[-postHalfW, -postHalfD], [postHalfW, -postHalfD],
     [-postHalfW,  postHalfD], [postHalfW,  postHalfD]].forEach(([ox, oz], idx) => {
      box(`pr_angle_post_${idx}`, 0.035, pH, 0.035, pX + ox, pH / 2, pZ + oz, metalGrey, true, prNode);
    });

    // Top & bottom side tie-bars connecting front and rear posts
    [0.06, 0.54, 1.06, 1.58, pH - 0.02].forEach((barY, bIdx) => {
      box(`pr_tie_l_${bIdx}`, 0.028, 0.028, pD, pX - postHalfW, barY, pZ, metalGrey, false, prNode);
      box(`pr_tie_r_${bIdx}`, 0.028, 0.028, pD, pX + postHalfW, barY, pZ, metalGrey, false, prNode);
    });

    // Helper for Compact Centered Royal-Blue Category Plaques on shelf lips (matching media_1792145966376_ae02cc57.png)
    const makeCompactPlaque = (text, idx, yPos) => {
      const plaqueW = 0.44;
      const plaqueH = 0.068;
      const dtHdr = new BABYLON.DynamicTexture(`dt_pr_${idx}`, { width: 512, height: 80 }, scene, false);
      const hCtx = dtHdr.getContext();
      hCtx.fillStyle = '#15488a';
      hCtx.fillRect(0, 0, 512, 80);
      hCtx.strokeStyle = '#ffffff';
      hCtx.lineWidth = 4;
      hCtx.strokeRect(4, 4, 504, 72);
      hCtx.fillStyle = '#ffffff';
      hCtx.font = '900 30px Arial, sans-serif';
      hCtx.textAlign = 'center';
      hCtx.textBaseline = 'middle';
      hCtx.fillText(text, 256, 40);
      dtHdr.update();

      const hdrMat = makeUnlitSignMat(`pr_hdr_${idx}`, dtHdr);
      // Full-width thin grey steel shelf lip beam
      box(`pr_shelf_beam_${idx}`, pW, 0.034, 0.025, pX, yPos, pZ + pD / 2, metalGrey, false, prNode);
      // Compact blue category plaque centered on the steel beam
      box(`pr_plaque_bg_${idx}`, plaqueW, plaqueH, 0.012, pX, yPos, pZ + pD / 2 + 0.014, whitePlastic, false, prNode);
      plane(`pr_plaque_face_${idx}`, plaqueW - 0.01, plaqueH - 0.01, pX, yPos, pZ + pD / 2 + 0.022, Math.PI, hdrMat, prNode);
    };

    // Top Canopy Shelf & "NURSING AND MIDWIFERY" Plaque (Y = 1.72m)
    box('pr_sh_top_cap', pW, 0.025, pD, pX, pH - 0.015, pZ, metalGrey, false, prNode);
    makeCompactPlaque('NURSING AND MIDWIFERY', 'nurse', 1.71);

    // Tier 1 Deck (Y = 1.32m) with 4 face-out Nursing & Midwifery textbooks + "EDUCATION" Plaque on lip
    box('pr_sh_1', pW - 0.04, 0.025, pD, pX, 1.32, pZ, metalGrey, false, prNode);
    box('pr_wire_1', pW - 0.06, 0.012, 0.012, pX, 1.48, pZ - pD / 2 + 0.04, metalGrey, false, prNode);
    const nurseCovers = [
      mat('nc_1', 0.16, 0.40, 0.78),
      mat('nc_2', 0.90, 0.62, 0.16),
      mat('nc_3', 0.92, 0.93, 0.95),
      mat('nc_4', 0.20, 0.64, 0.36),
    ];
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.22 + k * ((pW - 0.44) / 3);
      const bk = box(`pr_nbk_${k}`, 0.20, 0.26, 0.025, bx, 1.46, pZ + 0.04, nurseCovers[k], false, prNode);
      bk.rotation.x = 0.16;
    }

    // Tier 2 Deck (Y = 0.80m) with "EDUCATION" Plaque on Tier 1 lip & "PSYCHOLOGY" Plaque on Tier 2 lip
    makeCompactPlaque('EDUCATION', 'edu', 1.31);
    box('pr_sh_2', pW - 0.04, 0.025, pD, pX, 0.80, pZ, metalGrey, false, prNode);
    box('pr_wire_2', pW - 0.06, 0.012, 0.012, pX, 0.96, pZ - pD / 2 + 0.04, metalGrey, false, prNode);
    const eduCovers = [
      mat('ec_1', 0.22, 0.52, 0.68),
      mat('ec_2', 0.86, 0.78, 0.22),
      mat('ec_3', 0.32, 0.62, 0.26),
      mat('ec_4', 0.88, 0.42, 0.20),
    ];
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.22 + k * ((pW - 0.44) / 3);
      const bk = box(`pr_ebk_${k}`, 0.20, 0.25, 0.025, bx, 0.94, pZ + 0.04, eduCovers[k], false, prNode);
      bk.rotation.x = 0.16;
    }

    // Tier 3 Deck (Y = 0.26m) with "PSYCHOLOGY" Plaque on Tier 2 lip
    makeCompactPlaque('PSYCHOLOGY', 'psy', 0.79);
    box('pr_sh_3', pW - 0.04, 0.025, pD, pX, 0.26, pZ, metalGrey, false, prNode);
    box('pr_wire_3', pW - 0.06, 0.012, 0.012, pX, 0.42, pZ - pD / 2 + 0.04, metalGrey, false, prNode);
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.22 + k * ((pW - 0.44) / 3);
      const bk = box(`pr_pbk_${k}`, 0.20, 0.24, 0.025, bx, 0.39, pZ + 0.04, mat(`pc_${k}`, 0.30 + k * 0.15, 0.42, 0.65 - k * 0.10), false, prNode);
      bk.rotation.x = 0.16;
    }

    // D. Foreground Right Open-Frame Slotted-Steel Periodical Display Rack (Z = 14.20 -> 15.50)
    // Open corner angle-iron posts (NO solid north/south side slabs!) facing inward (+X)
    const fgNode = new BABYLON.TransformNode('rack_fg_right_node', scene);
    fgNode.parent = root;

    const fgX = -10.95; // hugged against the right wall
    const fgZ = 14.85;  // spans Z = 14.20 -> 15.50 (cleanly inside hallway before lobby mouth)
    const fgD = 0.34;   // depth along X into corridor
    const fgL = 1.30;   // length along Z
    const fgH = 1.72;   // height

    // Slender open-frame slotted-angle steel posts (South and North pairs)
    [-fgL / 2 + 0.02, fgL / 2 - 0.02].forEach((zOff, zIdx) => {
      box(`fg_post_w_${zIdx}`, 0.032, fgH, 0.032, fgX - fgD / 2 + 0.016, fgH / 2, fgZ + zOff, metalGrey, true, fgNode);
      box(`fg_post_e_${zIdx}`, 0.032, fgH, 0.032, fgX + fgD / 2 - 0.016, fgH / 2, fgZ + zOff, metalGrey, true, fgNode);
      // Horizontal crossbars connecting West & East posts at each end
      [0.12, 0.52, 0.92, 1.32, fgH - 0.02].forEach((by, bIdx) => {
        box(`fg_xbar_${zIdx}_${bIdx}`, fgD, 0.024, 0.024, fgX, by, fgZ + zOff, metalGrey, false, fgNode);
      });
    });

    // Top flat steel canopy shelf + 4 slanted periodical display tiers facing +X into corridor
    box('fg_top_canopy', fgD, 0.025, fgL, fgX, fgH - 0.015, fgZ, metalGrey, false, fgNode);

    for (let s = 0; s < 4; s++) {
      const sy = 0.30 + s * 0.36;
      const sh = box(`fg_sh_${s}`, fgD * 0.86, 0.02, fgL - 0.06, fgX, sy, fgZ, metalGrey, false, fgNode);
      sh.rotation.z = 0.22; // tilted towards corridor (+X)
      box(`fg_lip_${s}`, 0.018, 0.038, fgL - 0.06, fgX + fgD * 0.40, sy + 0.02, fgZ, metalGrey, false, fgNode);

      // Colorful journals & magazines displayed along Z
      for (let m = 0; m < 4; m++) {
        const mz = fgZ - fgL / 2 + 0.18 + m * ((fgL - 0.36) / 3);
        const mag = box(`fg_mag_${s}_${m}`, 0.02, 0.26, 0.20, fgX + 0.02, sy + 0.11, mz, mat(`fg_m_${s}_${m}`, 0.22 + m * 0.16, 0.55 - s * 0.08, 0.68), false, fgNode);
        mag.rotation.z = 0.22;
      }
    }
  };
  buildRightSideFeatures();

  // ─── 7. Ceiling Fan, Recessed Fluorescent Troffers & Lighting ───────────────
  const buildCeilingAndMolding = () => {
    // A. Hallway oscillating ceiling fan with wire cage centered overhead
    const fanNode = new BABYLON.TransformNode('fan_hallway_node', scene);
    fanNode.parent = root;
    const fX = -8.33;
    const fZ = 13.50;
    const fY = 2.75;

    cyl('fan_hw_rod',   0.03, 0.03, 0.40, fX, CH - 0.20, fZ, whitePlastic, false, fanNode);
    cyl('fan_hw_motor', 0.22, 0.22, 0.14, fX, fY,         fZ, whitePlastic, false, fanNode);
    cyl('fan_hw_cage',  0.60, 0.60, 0.08, fX, fY - 0.07,  fZ, mat('fan_cage_hw', 0.90, 0.92, 0.94, { spec: 0.5 }), false, fanNode, 24);

    const bladesNode = new BABYLON.TransformNode('fan_blades_node', scene);
    bladesNode.parent = fanNode;
    bladesNode.position = new BABYLON.Vector3(fX, fY - 0.07, fZ);

    cyl('fan_hw_hub', 0.10, 0.10, 0.04, 0, 0, 0, mat('fan_hub_hw', 0.40, 0.40, 0.45), false, bladesNode);
    for (let b = 0; b < 3; b++) {
      const blade = box(`fan_hw_bl_${b}`, 0.24, 0.01, 0.07, 0, 0, 0, mat('fan_hw_bl', 0.92, 0.94, 0.96), false, bladesNode);
      blade.rotation.y = (b * Math.PI * 2) / 3;
    }
    scene.onBeforeRenderObservable.add(() => {
      bladesNode.rotation.y += 0.035;
    });

    // B. Dark mahogany crown molding along South ceiling beam over entrance portal (Z = 10.65)
    box('hw_molding_s', 6.00, 0.12, 0.10, -8.33, CH - 0.06, 10.65, woodTrim);
    box('hw_band_s',    6.00, 0.04, 0.06, -8.33, CH - 0.35, 10.65, woodTrim);

    // C. 4 Recessed Fluorescent Ceiling Troffers in 2 Longitudinal Rows
    const dtTroffer = new BABYLON.DynamicTexture('dt_ih_troffer', { width: 256, height: 512 }, scene, false);
    const tCtx = dtTroffer.getContext();
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(0, 0, 256, 512);

    tCtx.fillStyle = 'rgba(235, 248, 255, 0.8)';
    tCtx.fillRect(40, 10, 60, 492);
    tCtx.fillRect(156, 10, 60, 492);

    tCtx.strokeStyle = 'rgba(210, 220, 230, 0.4)';
    tCtx.lineWidth = 2;
    for (let y = 10; y < 512; y += 8) {
      tCtx.beginPath();
      tCtx.moveTo(0, y);
      tCtx.lineTo(256, y);
      tCtx.stroke();
    }
    dtTroffer.update();

    const trofferDiffMat = new BABYLON.StandardMaterial('mat_ih_troffer_diffuser', scene);
    trofferDiffMat.diffuseTexture  = dtTroffer;
    trofferDiffMat.emissiveTexture = dtTroffer;
    trofferDiffMat.emissiveColor   = new BABYLON.Color3(1.0, 0.98, 0.94);
    trofferDiffMat.disableLighting = true;
    trofferDiffMat.backFaceCulling = false;

    const troffers = [
      { x: -6.90, z: 12.20 }, // Left rear
      { x: -6.90, z: 15.10 }, // Left foreground
      { x: -9.70, z: 12.20 }, // Right rear
      { x: -9.70, z: 15.10 }, // Right foreground
    ];

    troffers.forEach((tc, tIdx) => {
      const tW = 0.58;
      const tL = 1.18;
      box(`hw_troffer_df_${tIdx}`, tW, 0.012, tL, tc.x, CH - 0.006, tc.z, trofferDiffMat);

      const fThick = 0.04;
      const fH = 0.03;
      box(`hw_troffer_fn_${tIdx}`, tW + fThick * 2, fH, fThick, tc.x, CH - fH / 2, tc.z + tL / 2 + fThick / 2, woodTrim);
      box(`hw_troffer_fs_${tIdx}`, tW + fThick * 2, fH, fThick, tc.x, CH - fH / 2, tc.z - tL / 2 - fThick / 2, woodTrim);
      box(`hw_troffer_fe_${tIdx}`, fThick, fH, tL, tc.x + tW / 2 + fThick / 2, CH - fH / 2, tc.z, woodTrim);
      box(`hw_troffer_fw_${tIdx}`, fThick, fH, tL, tc.x - tW / 2 - fThick / 2, CH - fH / 2, tc.z, woodTrim);
    });

    // D. Soft Warm Fluorescent Corridor Point Lights
    const light1 = new BABYLON.PointLight('ih_point_light_1', new BABYLON.Vector3(-8.33, 3.0, 12.2), scene);
    light1.intensity = 0.65;
    light1.range     = 7.5;
    light1.diffuse   = new BABYLON.Color3(1.0, 0.98, 0.92);
    light1.specular  = new BABYLON.Color3(0.55, 0.55, 0.52);

    const light2 = new BABYLON.PointLight('ih_point_light_2', new BABYLON.Vector3(-8.33, 3.0, 15.2), scene);
    light2.intensity = 0.65;
    light2.range     = 7.5;
    light2.diffuse   = new BABYLON.Color3(1.0, 0.98, 0.92);
    light2.specular  = new BABYLON.Color3(0.55, 0.55, 0.52);
  };
  buildCeilingAndMolding();

  return root;
}
