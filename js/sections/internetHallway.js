/**
 * internetHallway.js — Authentic UB LRC Internet Room Corridor & Lounge Area.
 *
 * Faithfully reproduces user reference photo (media_1791988392848_cba79dc2.png):
 * 1. Expansive Corridor Proportions matching authentic library photo (media_1792056550220_e20cb165.png):
 *    - Length: Exactly 5.00m from Z = 10.65 (Internet Room glass entrance) to Z = 15.65 (corridor mouth into lobby).
 *    - Width: 6.00m from X = -11.33 (West staircase wall) to X = -5.33 (East office wall) — exactly 10 full tiles across!
 *    - Walkway: Over 4.1m of completely open, unobstructed floor space between sofa coffee table and right wall racks.
 *    - Clean West Wall: Removed interior door from west wall matching authentic photo (no door here).
 *
 * 2. Two-Tone Chocolate Brown & Golden Mustard Yellow Lounge Furniture (Left Side, X = -5.33):
 *    - Foreground Curved L-Return / Ottoman (Z = 14.85 to 15.65) extending into immediate foreground
 *      with chocolate brown leather seat cushion, rounded outer corner block, and golden-yellow base piping.
 *    - Main 3-Seater Sofa Bench (Z = 12.65 to 14.85): chocolate brown leather seat, golden mustard-yellow
 *      segmented backrest cushions against East wall, and yellow base trim piping.
 *    - Low Black Rectangular Coffee Table (Z = 13.75, X = -6.53) with smoke tempered glass top, black steel tubular frame,
 *      lower magazine shelf holding colorful publications.
 *    - Standalone Matching Lounge Armchair Cube at Z = 11.85, X = -5.72.
 *    - Corner Slanted Metal Magazine Display Rack at Z = 11.00, X = -5.68.
 *
 * 3. Right Side Periodical Displays & Props (West Side, X = -11.33 to -9.60):
 *    - Wide 3-Tier White Library Periodical Shelf (Z = 12.60, X = -10.45) facing North towards camera with labeled royal blue headers:
 *      • Top Tier: "NURSING AND MIDWIFERY" with 4 colorful medical & nursing textbooks displayed face-out.
 *      • Middle Tier: "EDUCATION" with 4 colorful education textbooks displayed face-out.
 *      • Bottom Tier: "PSYCHOLOGY" with 4 colorful psychology textbooks displayed face-out.
 *    - Foreground Slanted Periodical Display Rack (Z = 14.10 to 15.60, X = -11.05) mounted FLUSH along West wall
 *      with 4 tiers of colorful journals and magazines facing inward (+X) so the central aisle remains completely open!
 *    - White ceramic potted tropical plant (Z = 10.90, X = -9.60) beside door frame.
 *    - Consultation / Reception Desk (Z = 11.40, X = -10.35) with dark mahogany base, white top, and glass privacy riser.
 *
 * 4. Internet Room Entrance & Signage (Back Wall, Z = 10.65):
 *    - Full glass partition across 6.00m width with dark mahogany framing, kickplate, and transom panels.
 *    - Central sliding glass door leaf slid open to the left at X = -8.80.
 *    - Prominent Crimson Red Acrylic Sign "INTERNET ROOM" in bold white capital letters directly over the door opening at X = -8.33.
 *    - "Knowledge Resource Collection" 4-tier slanted metal rack (Z = 10.85, X = -6.25) with prominent blue signboard.
 *    - Roll-up standing banner stand (Z = 10.85, X = -7.10) with LRC branding.
 *    - Visible interior: Computer carrels, monitors with blue desktop glow, keyboards, and red chairs inside the lab.
 *
 * 5. Ceiling Troffers & Collegiate Lighting:
 *    - 4 Recessed Fluorescent Troffers in 2 longitudinal rows (X = -6.90 and X = -9.70):
 *      LUMINOUS, GLOWING WHITE DIFFUSERS with dual fluorescent tube shadows and fine prismatic ribbing,
 *      framed by thin dark mahogany perimeter bezels (NO solid brown blocks!).
 *    - Two warm fluorescent point lights casting authentic specular gleam on floor tiles, sofa leather, and metal racks.
 *    - Oscillating circular wire-cage ceiling fan centered overhead at X = -8.33, Z = 13.25, Y = 2.75m.
 *    - High-gloss polished porcelain tile floor overlay (60cm x 60cm tiles, crisp grout, specular sheen, 10 tiles wide).
 *
 * 6. STRICT CONSTRAINT: Zero humanoid student meshes or avatars anywhere in corridor or lab.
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

  // Authentic Materials matching Reference Photo (Photo 1)
  const brownLeather  = mat('brown_leather',   0.24, 0.12, 0.07, { spec: 0.24, power: 32 }); // Deep chocolate brown
  const yellowLeather = mat('yellow_leather',  0.92, 0.68, 0.14, { spec: 0.28, power: 28 }); // Golden mustard yellow
  const yellowTrim    = mat('yellow_trim',     0.95, 0.72, 0.16, { spec: 0.32, power: 36 });
  const woodTrim      = mat('wood_trim_ih',    0.35, 0.16, 0.08, { spec: 0.20, power: 32 }); // Rich dark mahogany
  const metalGrey     = mat('metal_grey_ih',   0.72, 0.74, 0.77, { spec: 0.50, power: 48 }); // Anodized aluminum / steel
  const whitePlastic  = mat('white_plastic_ih',0.94, 0.95, 0.96, { spec: 0.40, power: 32 }); // White metal shelving
  const blackSteel    = mat('black_steel_ih',  0.10, 0.10, 0.11, { spec: 0.45, power: 48 }); // Coffee table frame
  const plantLeaf     = mat('plant_leaf_ih',   0.16, 0.50, 0.22, { spec: 0.30, power: 32 });
  const plantSoil     = mat('plant_soil_ih',   0.18, 0.12, 0.08);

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

  // ─── 1. Polished Porcelain Tile Corridor Floor Overlay (Photo 1) ───────────
  // Spans exact 5.00m blueprint length from Z = 10.65 to 15.65 across width 3.83m
  // ─── 1. Polished Porcelain Tile Corridor Floor Overlay (Photo 1) ───────────
  // Spans exact 5.00m blueprint length from Z = 10.65 to 15.65 across expansive width 6.00m (10 full tiles)
  const buildPolishedTileFloor = () => {
    const floorW = 6.00; // spans X from -11.33 to -5.33
    const floorD = 5.10; // spans Z from 10.65 to 15.75
    const floorX = -8.33;
    const floorZ = 13.20;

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

    // Authentic 0.60m x 0.60m ceramic tile scale (exactly 10.0 tiles across matching Photo 1)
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

  // ─── 2. Authentic Two-Tone Lounge Furniture (Photo 1) ──────────────────────
  // Arranged along the east wall (X = -5.33) from Z = 11.00 to 15.65
  const buildTwoToneLoungeArea = () => {
    const loungeNode = new BABYLON.TransformNode('lounge_area_node', scene);
    loungeNode.parent = root;

    const wallX = -5.33; // East corridor wall face
    const seatH = 0.42;  // standard library lounge seat height
    const backH = 0.46;  // backrest height
    const backD = 0.20;  // backrest cushion depth

    // A. Main Couch Bench (along X = -5.33 from Z = 12.65 to 14.85, length 2.20m)
    const sofaLen = 2.20;
    const sofaZ   = 13.75;
    const seatD   = 0.78;
    const sofaX   = wallX - seatD / 2; // -5.72

    // Chocolate brown seat cushion
    box('sofa_main_seat', seatD, seatH, sofaLen, sofaX, seatH / 2, sofaZ, brownLeather, true, loungeNode);

    // Yellow accent trim piping running along bottom base rim
    box('sofa_main_trim_b', seatD + 0.02, 0.08, sofaLen + 0.02, sofaX, 0.04, sofaZ, yellowTrim, false, loungeNode);

    // Golden mustard yellow backrest cushion (against east wall at X = -5.33)
    const backX = wallX - backD / 2; // -5.43
    box('sofa_main_back', backD, backH, sofaLen, backX, seatH + backH / 2, sofaZ, yellowLeather, true, loungeNode);

    // Segmented cushion vertical seams on backrest (3 cushions)
    for (let c = 1; c < 3; c++) {
      const cz = sofaZ - sofaLen / 2 + c * (sofaLen / 3);
      box(`sofa_seam_${c}`, backD + 0.01, backH, 0.02, backX, seatH + backH / 2, cz, woodTrim, false, loungeNode);
    }

    // B. Foreground L-Return (Ottoman extension at corridor mouth, Z = 14.85 -> 15.65)
    // Extends westward into the corridor from X = -5.33 to X = -6.43 (Photo 1 bottom-left)
    const retW = 1.10;
    const retX = wallX - retW / 2; // -5.88
    const retZ = 15.25;
    const retD = 0.80;

    box('sofa_ret_seat', retW, seatH, retD, retX, seatH / 2, retZ, brownLeather, true, loungeNode);
    box('sofa_ret_trim', retW + 0.02, 0.08, retD + 0.02, retX, 0.04, retZ, yellowTrim, false, loungeNode);

    // Generous rounded outer corner transition block (Photo 1 bottom-left corner)
    const roundX = wallX - retW + retD * 0.35; // -6.15
    cyl('sofa_ret_round', retD * 0.90, retD * 0.90, seatH, roundX, seatH / 2, retZ, brownLeather, false, loungeNode, 24);
    cyl('sofa_ret_round_trim', retD * 0.92, retD * 0.92, 0.08, roundX, 0.04, retZ, yellowTrim, false, loungeNode, 24);

    // C. Low Black Rectangular Glass-Top Coffee Table (Photo 1)
    // Centered in front of the sofa bench at X = -6.53, Z = 13.75
    const tblX = -6.53;
    const tblZ = 13.75;
    const tblW = 0.55; // depth along X
    const tblL = 1.10; // length along Z
    const tblH = 0.42;

    // Tinted tempered smoke glass top with high specular sheen
    const glassMat = mat('glass_smoke', 0.12, 0.15, 0.19, { spec: 0.90, power: 64, alpha: 0.40 });
    box('coffee_tbl_glass', tblW, 0.015, tblL, tblX, tblH - 0.0075, tblZ, glassMat, true, loungeNode);

    // Black tubular steel frame perimeter
    box('coffee_frame_t', tblW + 0.01, 0.025, tblL + 0.01, tblX, tblH - 0.02, tblZ, blackSteel, true, loungeNode);

    // 4 tubular steel legs
    const lx = tblW / 2 - 0.04;
    const lz = tblL / 2 - 0.04;
    cyl('coffee_leg_1', 0.03, 0.03, tblH - 0.02, tblX - lx, (tblH - 0.02) / 2, tblZ - lz, blackSteel, false, loungeNode);
    cyl('coffee_leg_2', 0.03, 0.03, tblH - 0.02, tblX + lx, (tblH - 0.02) / 2, tblZ - lz, blackSteel, false, loungeNode);
    cyl('coffee_leg_3', 0.03, 0.03, tblH - 0.02, tblX - lx, (tblH - 0.02) / 2, tblZ + lz, blackSteel, false, loungeNode);
    cyl('coffee_leg_4', 0.03, 0.03, tblH - 0.02, tblX + lx, (tblH - 0.02) / 2, tblZ + lz, blackSteel, false, loungeNode);

    // Cross stretchers connecting legs
    box('coffee_str_x1', tblW - 0.08, 0.02, 0.02, tblX, 0.12, tblZ - lz, blackSteel, false, loungeNode);
    box('coffee_str_x2', tblW - 0.08, 0.02, 0.02, tblX, 0.12, tblZ + lz, blackSteel, false, loungeNode);

    // Lower slatted magazine shelf at Y = 0.15m
    box('coffee_low_shelf', tblW - 0.08, 0.015, tblL - 0.08, tblX, 0.15, tblZ, blackSteel, false, loungeNode);
    box('coffee_mag_1', 0.22, 0.012, 0.28, tblX - 0.06, 0.165, tblZ - 0.18, mat('mag_c1', 0.85, 0.22, 0.18), false, loungeNode);
    box('coffee_mag_2', 0.20, 0.012, 0.26, tblX + 0.04, 0.165, tblZ + 0.18, mat('mag_c2', 0.18, 0.45, 0.80), false, loungeNode);

    // D. Standalone Matching Lounge Armchair / Cube Seat (Photo 1)
    // Positioned past the sofa towards the back wall at X = -5.72, Z = 11.85
    const armX  = -5.72;
    const armZ  = 11.85;
    const cubeW = 0.78; // depth along X
    const cubeL = 0.70; // length along Z
    box('arm_cube_seat', cubeW, seatH, cubeL, armX, seatH / 2, armZ, brownLeather, true, loungeNode);
    box('arm_cube_trim', cubeW + 0.02, 0.08, cubeL + 0.02, armX, 0.04, armZ, yellowTrim, false, loungeNode);
    box('arm_cube_back', backD, backH, cubeL, wallX - backD / 2, seatH + backH / 2, armZ, yellowLeather, true, loungeNode);

    // E. Left Corner Slanted Magazine Display Rack (Photo 1, between armchair & Knowledge Rack)
    const lmrX = -5.68;
    const lmrZ = 11.00;
    const lmrW = 0.65;
    const lmrH = 1.45;
    box('lmr_post_l', 0.03, lmrH, 0.03, lmrX, lmrH / 2, lmrZ - lmrW / 2 + 0.02, metalGrey, false, loungeNode);
    box('lmr_post_r', 0.03, lmrH, 0.03, lmrX, lmrH / 2, lmrZ + lmrW / 2 - 0.02, metalGrey, false, loungeNode);
    for (let s = 0; s < 3; s++) {
      const sy = 0.35 + s * 0.38;
      const sh = box(`lmr_sh_${s}`, 0.28, 0.02, lmrW - 0.04, lmrX, sy, lmrZ, metalGrey, false, loungeNode);
      sh.rotation.z = -0.25;
      box(`lmr_mag_${s}`, 0.22, 0.24, 0.02, lmrX - 0.04, sy + 0.10, lmrZ, mat(`lmr_m_${s}`, 0.85 - s * 0.2, 0.32, 0.20 + s * 0.25), false, loungeNode);
    }
  };
  buildTwoToneLoungeArea();

  // ─── 3. "Knowledge Resource Collection" Metal Display Rack (Photo 1) ────────
  // Positioned along back wall, left of door at X = -8.05, Z = 10.85, facing NORTH towards camera
  const buildKnowledgeResourceRack = () => {
    const rackNode = new BABYLON.TransformNode('rack_knowledge_node', scene);
    rackNode.parent = root;

    const rX = -6.25;
    const rZ = 10.85;
    const rW = 0.95; // along X (facing North)
    const rD = 0.42;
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

    // Top Prominent Blue Signboard: "Knowledge Resource Collection" (Photo 1)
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

    // Top small white text
    kCtx.fillStyle = '#ffffff';
    kCtx.font = 'bold 16px Arial, sans-serif';
    kCtx.textAlign = 'left';
    kCtx.fillText('UNIVERSITY OF BATANGAS - LRC', 120, 48);

    // Title: "Knowledge Resource Collection"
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

  // ─── 4. Roll-up Standing Banner (Photo 1 beside door) ──────────────────────
  const buildRollUpBanner = () => {
    const bNode = new BABYLON.TransformNode('banner_rollup_node', scene);
    bNode.parent = root;

    const bX = -7.10;
    const bZ = 10.85;
    const bW = 0.48;
    const bH = 1.90;

    // Aluminum cassette base
    box('banner_base', bW + 0.05, 0.06, 0.12, bX, 0.03, bZ, metalGrey, false, bNode);
    cyl('banner_pole', 0.015, 0.015, bH, bX, bH / 2, bZ - 0.04, metalGrey, false, bNode);

    // Banner graphics face
    const dtBanner = new BABYLON.DynamicTexture('dt_banner_lrc', { width: 512, height: 1024 }, scene, false);
    const bnCtx = dtBanner.getContext();
    bnCtx.fillStyle = '#ffffff';
    bnCtx.fillRect(0, 0, 512, 1024);

    // Top maroon band
    bnCtx.fillStyle = '#7a1828';
    bnCtx.fillRect(0, 0, 512, 180);

    // Gold UB torch crest
    bnCtx.fillStyle = '#ffd700';
    bnCtx.beginPath();
    bnCtx.arc(256, 90, 42, 0, Math.PI * 2);
    bnCtx.fill();

    // Banner Text
    bnCtx.fillStyle = '#ffffff';
    bnCtx.font = 'bold 32px Arial, sans-serif';
    bnCtx.textAlign = 'center';
    bnCtx.fillText('UNIVERSITY OF BATANGAS', 256, 160);

    bnCtx.fillStyle = '#7a1828';
    bnCtx.font = '900 44px "Arial Black", Arial, sans-serif';
    bnCtx.fillText('LEARNING RESOURCE', 256, 260);
    bnCtx.fillText('CENTER', 256, 310);

    // Middle photo graphic placeholder
    bnCtx.fillStyle = '#e8ecf4';
    bnCtx.fillRect(40, 360, 432, 400);
    bnCtx.strokeStyle = '#c0c8d8';
    bnCtx.lineWidth = 4;
    bnCtx.strokeRect(40, 360, 432, 400);

    bnCtx.fillStyle = '#1a5fb4';
    bnCtx.font = 'bold 36px Arial, sans-serif';
    bnCtx.fillText('DISCOVER • LEARN', 256, 540);
    bnCtx.fillText('SUCCEED', 256, 590);

    // Bottom footer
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

  // ─── 5. Full Internet Room Partition Wall & Entrance Portal (Z = 10.65, Photo 1) ───
  const buildInternetRoomWallAndDoor = () => {
    const wallNode = new BABYLON.TransformNode('internet_wall_node', scene);
    wallNode.parent = root;

    const wallZ     = 10.65;
    const wallXW    = -11.33; // West edge
    const wallXE    = -5.33;  // East edge (flush with east corridor wall)
    const wallW     = wallXE - wallXW; // 6.00m
    const wallMidX  = (wallXW + wallXE) / 2; // -8.33

    const doorMidX  = -8.33;
    const doorW     = 1.70;
    const doorH     = 2.45;
    const doorStartX= doorMidX - doorW / 2; // -9.18
    const doorEndX  = doorMidX + doorW / 2; // -7.48

    const glassMat = mat('glass_internet_wall', 0.90, 0.95, 1.00, { alpha: 0.16, spec: 0.85 });
    const woodMat  = woodTrim;

    // A. Bottom Mahogany Base Rail (Kickplate along entire back wall)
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
    box('iw_door_transom_bar', wallW, 0.06, 0.08, wallMidX, doorH + 0.03, wallZ, woodMat, true, wallNode);

    // E. Upper Transom Glass Section (Y = 2.48m -> 3.20m, height 0.72m)
    box('iw_transom_glass', wallW, CH - (doorH + 0.06), 0.02, wallMidX, doorH + 0.06 + (CH - doorH - 0.06) / 2, wallZ, glassMat, true, wallNode);
    box('iw_transom_post_l', 0.06, CH - (doorH + 0.06), 0.08, doorStartX, doorH + 0.06 + (CH - doorH - 0.06) / 2, wallZ, woodMat, false, wallNode);
    box('iw_transom_post_r', 0.06, CH - (doorH + 0.06), 0.08, doorEndX,   doorH + 0.06 + (CH - doorH - 0.06) / 2, wallZ, woodMat, false, wallNode);

    // F. Crimson Red Acrylic Signboard directly above door opening (Photo 1)
    const signY    = 2.65;
    const signW    = 1.25;
    const signH    = 0.26;
    const signD    = 0.02;

    box('door_sign_base', signW, signH, signD, doorMidX, signY, wallZ, mat('red_acrylic', 0.75, 0.10, 0.16));

    const dtDoor = new BABYLON.DynamicTexture('dt_door_internet', { width: 512, height: 128 }, scene, false);
    const dCtx = dtDoor.getContext();
    dCtx.fillStyle = '#c41828';
    dCtx.fillRect(0, 0, 512, 128);

    dCtx.lineWidth = 6;
    dCtx.strokeStyle = '#ffffff';
    dCtx.strokeRect(6, 6, 500, 116);

    dCtx.fillStyle = '#ffffff';
    dCtx.font = '900 52px "Arial Black", Arial, sans-serif';
    dCtx.textAlign = 'center';
    dCtx.textBaseline = 'middle';
    dCtx.fillText('INTERNET ROOM', 256, 64);
    dtDoor.update();

    const doorSignMat = makeUnlitSignMat('door_sign', dtDoor);
    plane('door_sign_front', signW - 0.01, signH - 0.01, doorMidX, signY, wallZ + signD / 2 + 0.002, Math.PI, doorSignMat);
    plane('door_sign_back',  signW - 0.01, signH - 0.01, doorMidX, signY, wallZ - signD / 2 - 0.002, 0,       doorSignMat);

    // G. Aluminum Sliding Door Leaf (slid open to the left, matching Photo 1)
    const doorLeafW = 0.92;
    const doorLeafH = 2.42;
    const slidDoorX = doorMidX - 0.45;
    const alumMat   = mat('alum_frame', 0.82, 0.84, 0.86, { spec: 0.6 });

    box('sliding_glass_leaf', doorLeafW, doorLeafH, 0.02, slidDoorX, doorLeafH / 2, wallZ + 0.02, glassMat);
    box('sliding_frame_t', doorLeafW, 0.04, 0.03, slidDoorX, doorLeafH - 0.02, wallZ + 0.02, alumMat);
    box('sliding_frame_b', doorLeafW, 0.08, 0.03, slidDoorX, 0.04, wallZ + 0.02, alumMat);
    box('sliding_frame_l', 0.04, doorLeafH, 0.03, slidDoorX - doorLeafW / 2 + 0.02, doorLeafH / 2, wallZ + 0.02, alumMat);
    box('sliding_frame_r', 0.04, doorLeafH, 0.03, slidDoorX + doorLeafW / 2 - 0.02, doorLeafH / 2, wallZ + 0.02, alumMat);
    cyl('sliding_handle', 0.025, 0.025, 0.40, slidDoorX + doorLeafW / 2 - 0.08, 1.10, wallZ + 0.04, alumMat);

    // H. Visible Internet Room Interior through Doorway (matching Photo 1)
    // Directly visible through open doorway at Z in [8.50, 9.80], X in [-9.18, -7.48]
    const interiorNode = new BABYLON.TransformNode('door_visible_interior_node', scene);
    interiorNode.parent = root;

    const mkVisibleCarrel = (name, cx, cz, rotY, screenColor = [0.18, 0.50, 0.90]) => {
      const cNode = new BABYLON.TransformNode('vis_carrel_' + name, scene);
      cNode.parent = interiorNode;
      cNode.position = new BABYLON.Vector3(cx, 0, cz);
      cNode.rotation.y = rotY;

      const dW = 0.85, dD = 0.60, dH = 0.74, divH = 0.48;
      // Dark mahogany carrel desk & dividers
      box(name + '_dtop', dW, 0.03, dD, 0, dH - 0.015, 0, woodTrim, true, cNode);
      box(name + '_dback', dW, dH, 0.02, 0, dH / 2, -dD / 2 + 0.01, woodTrim, false, cNode);
      box(name + '_ddiv_l', 0.03, dH + divH, dD, -dW / 2 + 0.015, (dH + divH) / 2, 0, woodTrim, false, cNode);
      box(name + '_ddiv_r', 0.03, dH + divH, dD,  dW / 2 - 0.015, (dH + divH) / 2, 0, woodTrim, false, cNode);

      // Desktop LCD monitor with luminous blue screen (Photo 1)
      const monMat = mat('vis_mon_' + name, 0.12, 0.12, 0.14, { spec: 0.4 });
      const scrMat = mat('vis_scr_' + name, screenColor[0], screenColor[1], screenColor[2], {
        emi: [screenColor[0] * 1.2, screenColor[1] * 1.2, screenColor[2] * 1.2],
        spec: 0.6
      });
      box(name + '_mbase', 0.20, 0.015, 0.15, 0, dH + 0.008, -0.05, monMat, false, cNode);
      box(name + '_mpole', 0.03, 0.18, 0.03, 0, dH + 0.10, -0.08, monMat, false, cNode);
      box(name + '_mbody', 0.52, 0.32, 0.03, 0, dH + 0.26, -0.06, monMat, false, cNode);
      box(name + '_mface', 0.48, 0.28, 0.008, 0, dH + 0.26, -0.045, scrMat, false, cNode);

      // Keyboard & mouse
      box(name + '_kbd', 0.42, 0.012, 0.14, 0, dH + 0.006, 0.15, monMat, false, cNode);
      box(name + '_mouse', 0.05, 0.02, 0.09, 0.25, dH + 0.01, 0.15, monMat, false, cNode);

      // Burgundy / Red library chair tucked under desk (Photo 1)
      const chairRed = mat('vis_ch_red_' + name, 0.62, 0.12, 0.16, { spec: 0.2 });
      const chY = 0.44;
      box(name + '_cseat', 0.42, 0.04, 0.40, 0, chY, 0.38, chairRed, false, cNode);
      box(name + '_cback', 0.42, 0.38, 0.03, 0, chY + 0.20, 0.56, chairRed, false, cNode);
      cyl(name + '_cleg_1', 0.02, 0.02, chY, -0.17, chY / 2, 0.22, metalGrey, false, cNode);
      cyl(name + '_cleg_2', 0.02, 0.02, chY,  0.17, chY / 2, 0.22, metalGrey, false, cNode);
      cyl(name + '_cleg_3', 0.02, 0.02, chY, -0.17, chY / 2, 0.52, metalGrey, false, cNode);
      cyl(name + '_cleg_4', 0.02, 0.02, chY,  0.17, chY / 2, 0.52, metalGrey, false, cNode);
    };

    // Station 1: West side inside doorway (visible through glass & door)
    mkVisibleCarrel('door_w', -8.80, 9.50, 0, [0.15, 0.52, 0.88]);
    // Station 2: Center-East inside doorway (directly in view through open sliding door)
    mkVisibleCarrel('door_c', -7.90, 9.50, 0, [0.18, 0.55, 0.92]);
    // Station 3: Deep workstation row facing camera/entrance
    mkVisibleCarrel('door_deep', -8.33, 8.20, 0, [0.12, 0.48, 0.85]);

    // Ceiling fluorescent troffer inside lab casting soft downlight
    const labLight = new BABYLON.PointLight('ir_door_point_light', new BABYLON.Vector3(-8.33, 3.0, 9.20), scene);
    labLight.intensity = 0.50;
    labLight.range     = 6.0;
    labLight.diffuse   = new BABYLON.Color3(0.95, 0.96, 1.0);
    labLight.specular  = new BABYLON.Color3(0.40, 0.40, 0.45);
  };
  buildInternetRoomWallAndDoor();

  // ─── 6. Right Side: Plant, Consultation Desk & Periodical Racks (Photo 1) ───
  const buildRightSideFeatures = () => {
    // A. Potted Indoor Plant Beside Door Frame (Photo 1)
    const plNode = new BABYLON.TransformNode('potted_plant_node', scene);
    plNode.parent = root;
    const ptX = -9.60;
    const ptZ = 10.90;

    cyl('pot_body', 0.30, 0.24, 0.38, ptX, 0.19, ptZ, whitePlastic, true, plNode, 24);
    cyl('pot_soil', 0.27, 0.27, 0.04, ptX, 0.36, ptZ, plantSoil, false, plNode, 24);

    const numLeaves = 10;
    for (let i = 0; i < numLeaves; i++) {
      const angle = (i * Math.PI * 2) / numLeaves;
      const leafH = 0.40 + (i % 3) * 0.06;
      const leafW = 0.14;
      const lx = ptX + Math.sin(angle) * 0.15;
      const lz = ptZ + Math.cos(angle) * 0.15;
      const ly = 0.50 + (i % 4) * 0.05;

      const lf = box(`plant_leaf_${i}`, leafW, leafH, 0.008, lx, ly, lz, plantLeaf, false, plNode);
      lf.rotation.y = angle;
      lf.rotation.x = 0.38;
    }

    // B. Consultation / Service Desk (Photo 1 behind plant)
    const dkNode = new BABYLON.TransformNode('consult_desk_node', scene);
    dkNode.parent = root;
    const dkX = -10.35;
    const dkZ = 11.40;
    const dkW = 0.95;
    const dkH = 0.74;
    const dkD = 0.48;

    box('consult_base', dkW, dkH, dkD, dkX, dkH / 2, dkZ, woodTrim, true, dkNode);
    box('consult_top',  dkW + 0.04, 0.03, dkD + 0.04, dkX, dkH + 0.015, dkZ, whitePlastic, true, dkNode);
    box('consult_glass_riser', dkW - 0.10, 0.32, 0.015, dkX, dkH + 0.19, dkZ + dkD / 2 - 0.02, mat('gl_riser', 0.9, 0.95, 1.0, { alpha: 0.35 }), false, dkNode);

    // C. Wide 3-Tier White Library Periodical Display Unit (Photo 1)
    // Sits against the right wall facing North towards camera
    const prNode = new BABYLON.TransformNode('rack_periodical_node', scene);
    prNode.parent = root;

    const pX = -10.45;
    const pZ = 12.60;
    const pW = 1.40; // wide multi-compartment library shelf
    const pD = 0.42;
    const pH = 1.75;

    // Solid white powder-coated side panels and back
    box('pr_side_l', 0.04, pH, pD, pX - pW / 2 + 0.02, pH / 2, pZ, whitePlastic, true, prNode);
    box('pr_side_r', 0.04, pH, pD, pX + pW / 2 - 0.02, pH / 2, pZ, whitePlastic, true, prNode);
    box('pr_back',   pW,   pH, 0.02, pX,               pH / 2, pZ - pD / 2 + 0.01, whitePlastic, false, prNode);
    box('pr_base',   pW,   0.04, pD, pX,               0.02,   pZ, whitePlastic, false, prNode);

    // Helper for blue department signage
    const makeHdr = (text, idx, yPos) => {
      const dtHdr = new BABYLON.DynamicTexture(`dt_pr_${idx}`, { width: 512, height: 64 }, scene, false);
      const hCtx = dtHdr.getContext();
      hCtx.fillStyle = '#1a4b8c';
      hCtx.fillRect(0, 0, 512, 64);
      hCtx.strokeStyle = '#ffffff';
      hCtx.lineWidth = 3;
      hCtx.strokeRect(4, 4, 504, 56);
      hCtx.fillStyle = '#ffffff';
      hCtx.font = '900 28px Arial, sans-serif';
      hCtx.textAlign = 'center';
      hCtx.textBaseline = 'middle';
      hCtx.fillText(text, 256, 32);
      dtHdr.update();

      const hdrMat = makeUnlitSignMat(`pr_hdr_${idx}`, dtHdr);
      box(`pr_hdr_bar_${idx}`, pW - 0.08, 0.09, 0.02, pX, yPos, pZ + pD / 2, whitePlastic, false, prNode);
      plane(`pr_hdr_face_${idx}`, pW - 0.08, 0.09, pX, yPos, pZ + pD / 2 + 0.012, Math.PI, hdrMat, prNode);
    };

    // Tier 1: NURSING AND MIDWIFERY (Top Tier)
    makeHdr('NURSING AND MIDWIFERY', 'nurse', 1.62);
    box('pr_sh_1', pW - 0.08, 0.02, pD * 0.75, pX, 1.34, pZ, whitePlastic, false, prNode);
    const nurseCovers = [
      mat('nc_1', 0.15, 0.38, 0.78),
      mat('nc_2', 0.88, 0.58, 0.16),
      mat('nc_3', 0.20, 0.68, 0.35),
      mat('nc_4', 0.78, 0.22, 0.26),
    ];
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.20 + k * ((pW - 0.40) / 3);
      box(`pr_nbk_${k}`, 0.22, 0.28, 0.025, bx, 1.48, pZ + 0.08, nurseCovers[k], false, prNode);
    }

    // Tier 2: EDUCATION (Middle Tier)
    makeHdr('EDUCATION', 'edu', 1.08);
    box('pr_sh_2', pW - 0.08, 0.02, pD * 0.75, pX, 0.80, pZ, whitePlastic, false, prNode);
    const eduCovers = [
      mat('ec_1', 0.22, 0.52, 0.68),
      mat('ec_2', 0.72, 0.26, 0.58),
      mat('ec_3', 0.32, 0.62, 0.26),
      mat('ec_4', 0.88, 0.42, 0.20),
    ];
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.20 + k * ((pW - 0.40) / 3);
      box(`pr_ebk_${k}`, 0.22, 0.26, 0.025, bx, 0.94, pZ + 0.08, eduCovers[k], false, prNode);
    }

    // Tier 3: PSYCHOLOGY (Bottom Tier)
    makeHdr('PSYCHOLOGY', 'psy', 0.54);
    box('pr_sh_3', pW - 0.08, 0.02, pD * 0.75, pX, 0.26, pZ, whitePlastic, false, prNode);
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.20 + k * ((pW - 0.40) / 3);
      box(`pr_pbk_${k}`, 0.22, 0.24, 0.025, bx, 0.40, pZ + 0.08, mat(`pc_${k}`, 0.30 + k * 0.15, 0.42, 0.65 - k * 0.10), false, prNode);
    }

    // D. Right Foreground Magazine Display Rack (Photo 1 Foreground Right)
    // Sits FLUSH along the right wall from Z = 14.10 to 15.60, facing INWARD to corridor (+X)
    // Leaving the entire central walkway (3.3m wide) completely open and unobstructed!
    const fgNode = new BABYLON.TransformNode('rack_fg_right_node', scene);
    fgNode.parent = root;

    const fgX = -11.05; // hugged against the right wall (face at -10.90)
    const fgZ = 14.85; // centered in foreground (Z: 14.10 -> 15.60)
    const fgD = 0.30;  // depth along X into corridor
    const fgL = 1.50;  // length along Z
    const fgH = 1.65;  // height

    // Slender side frames at South and North ends of the rack
    box('fg_side_s', fgD, fgH, 0.035, fgX, fgH / 2, fgZ - fgL / 2 + 0.0175, metalGrey, true, fgNode);
    box('fg_side_n', fgD, fgH, 0.035, fgX, fgH / 2, fgZ + fgL / 2 - 0.0175, metalGrey, true, fgNode);
    // Back support rail along west wall
    box('fg_back_t', 0.02, 0.03, fgL, fgX - fgD / 2 + 0.01, fgH - 0.05, fgZ, metalGrey, false, fgNode);
    box('fg_back_b', 0.02, 0.03, fgL, fgX - fgD / 2 + 0.01, 0.10,        fgZ, metalGrey, false, fgNode);

    // 4 Slanted magazine display shelves running North-South, tilted facing +X (into corridor)
    for (let s = 0; s < 4; s++) {
      const sy = 0.32 + s * 0.36;
      const sh = box(`fg_sh_${s}`, fgD * 0.85, 0.02, fgL - 0.07, fgX, sy, fgZ, metalGrey, false, fgNode);
      sh.rotation.z = 0.25; // tilted down towards corridor (+X)
      box(`fg_lip_${s}`, 0.015, 0.04, fgL - 0.07, fgX + fgD * 0.38, sy + 0.02, fgZ, metalGrey, false, fgNode);

      // 4 colorful journals/magazines displayed per shelf along Z
      for (let m = 0; m < 4; m++) {
        const mz = fgZ - fgL / 2 + 0.20 + m * ((fgL - 0.40) / 3);
        const mag = box(`fg_mag_${s}_${m}`, 0.02, 0.28, 0.22, fgX + 0.02, sy + 0.12, mz, mat(`fg_m_${s}_${m}`, 0.25 + m * 0.20, 0.55 - s * 0.08, 0.65), false, fgNode);
        mag.rotation.z = 0.25;
      }
    }
  };
  buildRightSideFeatures();

  // ─── 7. Ceiling Fan, Recessed Fluorescent Troffers & Lighting (Photo 1) ──────
  const buildCeilingAndMolding = () => {
    // A. Hallway oscillating ceiling fan with wire cage centered overhead (Photo 1)
    const fanNode = new BABYLON.TransformNode('fan_hallway_node', scene);
    fanNode.parent = root;
    const fX = -8.33;
    const fZ = 13.25;
    const fY = 2.75;

    cyl('fan_hw_rod',   0.03, 0.03, 0.40, fX, CH - 0.20, fZ, whitePlastic, false, fanNode);
    cyl('fan_hw_motor', 0.22, 0.22, 0.14, fX, fY,         fZ, whitePlastic, false, fanNode);
    // Wire safety cage outer ring
    cyl('fan_hw_cage',  0.60, 0.60, 0.08, fX, fY - 0.07,  fZ, mat('fan_cage_hw', 0.90, 0.92, 0.94, { spec: 0.5 }), false, fanNode, 24);

    const bladesNode = new BABYLON.TransformNode('fan_blades_node', scene);
    bladesNode.parent = fanNode;
    bladesNode.position = new BABYLON.Vector3(fX, fY - 0.07, fZ);

    cyl('fan_hw_hub',   0.10, 0.10, 0.04, 0, 0, 0, mat('fan_hub_hw', 0.40, 0.40, 0.45), false, bladesNode);
    for (let b = 0; b < 3; b++) {
      const blade = box(`fan_hw_bl_${b}`, 0.24, 0.01, 0.07, 0, 0, 0, mat('fan_hw_bl', 0.92, 0.94, 0.96), false, bladesNode);
      blade.rotation.y = (b * Math.PI * 2) / 3;
    }
    scene.onBeforeRenderObservable.add(() => {
      bladesNode.rotation.y += 0.035;
    });

    // B. Dark mahogany crown molding along all ceiling perimeters (Photo 1)
    // Wall West (X = -11.33, Z: 10.65 -> 15.65, length 5.00m)
    box('hw_molding_w', 0.10, 0.12, 5.00, -11.33, CH - 0.06, 13.15, woodTrim);
    box('hw_band_w',    0.06, 0.04, 5.00, -11.33, CH - 0.35, 13.15, woodTrim);
    // South ceiling beam over entrance portal (Z = 10.65, span 6.00m from -11.33 to -5.33)
    box('hw_molding_s', 6.00, 0.12, 0.10, -8.33, CH - 0.06, 10.65, woodTrim);
    box('hw_band_s',    6.00, 0.04, 0.06, -8.33, CH - 0.35, 10.65, woodTrim);

    // C. 4 Recessed Fluorescent Ceiling Troffers in 2 Longitudinal Rows (Photo 1)
    // TRUE LUMINOUS GLOWING WHITE DIFFUSERS with thin perimeter mahogany frames (NO solid brown blocks!)
    const dtTroffer = new BABYLON.DynamicTexture('dt_ih_troffer', { width: 256, height: 512 }, scene, false);
    const tCtx = dtTroffer.getContext();
    // Glowing white prismatic acrylic
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(0, 0, 256, 512);

    // Dual fluorescent tube longitudinal glow bands
    tCtx.fillStyle = 'rgba(235, 248, 255, 0.8)';
    tCtx.fillRect(40, 10, 60, 492);
    tCtx.fillRect(156, 10, 60, 492);

    // Subtle fine prismatic ribbed pattern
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

    // 4 Troffer positions matching Photo 1 (left row & right row across 6.00m corridor)
    const troffers = [
      { x: -6.90,  z: 12.00 }, // Left rear
      { x: -6.90,  z: 14.40 }, // Left foreground
      { x: -9.70,  z: 12.00 }, // Right rear
      { x: -9.70,  z: 14.40 }, // Right foreground
    ];

    troffers.forEach((tc, tIdx) => {
      const tW = 0.58;
      const tL = 1.18;
      // 1. Glowing white diffuser face mounted flush at ceiling (projects slightly down)
      box(`hw_troffer_df_${tIdx}`, tW, 0.012, tL, tc.x, CH - 0.006, tc.z, trofferDiffMat);

      // 2. Thin dark mahogany perimeter trim frame around diffuser (open center, NOT solid!)
      const fThick = 0.04;
      const fH = 0.03;
      // North & South border strips
      box(`hw_troffer_fn_${tIdx}`, tW + fThick * 2, fH, fThick, tc.x, CH - fH / 2, tc.z + tL / 2 + fThick / 2, woodTrim);
      box(`hw_troffer_fs_${tIdx}`, tW + fThick * 2, fH, fThick, tc.x, CH - fH / 2, tc.z - tL / 2 - fThick / 2, woodTrim);
      // East & West border strips
      box(`hw_troffer_fe_${tIdx}`, fThick, fH, tL, tc.x + tW / 2 + fThick / 2, CH - fH / 2, tc.z, woodTrim);
      box(`hw_troffer_fw_${tIdx}`, fThick, fH, tL, tc.x - tW / 2 - fThick / 2, CH - fH / 2, tc.z, woodTrim);
    });

    // D. Soft Warm Fluorescent Corridor Point Lights
    // Cast authentic specular highlights onto the polished porcelain tiles, leather couch, and metal racks
    const light1 = new BABYLON.PointLight('ih_point_light_1', new BABYLON.Vector3(-8.33, 3.0, 12.0), scene);
    light1.intensity = 0.65;
    light1.range     = 7.0;
    light1.diffuse   = new BABYLON.Color3(1.0, 0.98, 0.92);
    light1.specular  = new BABYLON.Color3(0.55, 0.55, 0.52);

    const light2 = new BABYLON.PointLight('ih_point_light_2', new BABYLON.Vector3(-8.33, 3.0, 14.4), scene);
    light2.intensity = 0.65;
    light2.range     = 7.0;
    light2.diffuse   = new BABYLON.Color3(1.0, 0.98, 0.92);
    light2.specular  = new BABYLON.Color3(0.55, 0.55, 0.52);
  };
  buildCeilingAndMolding();

  return root;
}
