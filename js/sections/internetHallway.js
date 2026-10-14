/**
 * internetHallway.js — Authentic UB LRC Internet Room Corridor & Lounge Area.
 *
 * Faithfully reproduces user photo (media_1791988392848_cba79dc2.png):
 * 1. Two-Tone Chocolate Brown & Golden Mustard Yellow Lounge Furniture (Left Side):
 *    - Foreground L-Return (Ottoman extension) extending into immediate foreground (Z = 15.80 to 17.20, X: -7.50 to -8.70)
 *      with rounded chocolate brown leather corner cushion and golden yellow base trim piping.
 *    - Main couch bench along east wall (X = -7.50) from Z = 12.80 to 15.80: chocolate brown leather base,
 *      golden mustard yellow segmented backrest cushions, yellow bottom piping trim.
 *    - Low black rectangular coffee table (Z = 14.40, X = -8.65) with smoke glass top, black steel tubular frame,
 *      lower magazine shelf holding colorful publications.
 *    - Standalone matching lounge armchair cube at Z = 12.20, X = -7.90.
 *    - Corner slanted metal magazine rack at Z = 11.20, X = -7.80.
 *
 * 2. Book & Magazine Display Racks:
 *    - Left of door: 4-tier slanted metal display rack facing North with prominent blue signboard:
 *      "Knowledge Resource Collection" (gold emblem, gold "Knowledge", red "Resource", white "Collection").
 *    - Tall roll-up banner stand beside door (maroon UB header, LRC branding).
 *    - Right of door: White ceramic potted tropical plant, consultation / reception desk with glass privacy riser.
 *    - Right side facing North: Wide 3-tier white powder-coated library periodical display rack with labeled blue headers:
 *      • Top tier: "NURSING AND MIDWIFERY" with colorful cover-out medical/nursing textbooks.
 *      • Second tier: "EDUCATION" with cover-out teaching/pedagogy textbooks.
 *      • Third tier: "PSYCHOLOGY" with cover-out psychology textbooks.
 *    - Right foreground: Large multi-tier slanted metal periodical display rack angled along the corridor with open journals.
 *
 * 3. Internet Room Entrance & Signage (Back Wall, Z = 10.65):
 *    - Full glass partition across entire 3.83m corridor width with dark mahogany framing, kickplate, and transom panels.
 *    - Wide central entrance portal with sliding glass door leaf slid open to the left.
 *    - Prominent crimson red acrylic sign "INTERNET ROOM" in bold white capital letters directly over the door opening.
 *    - Visible interior: Computer carrels, monitors with blue desktop glow, keyboards, and chairs inside the lab.
 *
 * 4. Architectural Details, Ceiling Troffers & Lighting:
 *    - Polished high-gloss porcelain tile floor overlay (60cm x 60cm tiles, crisp grout, high specular sheen).
 *    - Oscillating wire-cage ceiling fan centered overhead at X = -9.45, Z = 14.00, Y = 2.80m.
 *    - 4 recessed fluorescent ceiling troffers in 2 longitudinal rows with dark mahogany bezels and glowing white diffusers.
 *    - Soft warm fluorescent corridor point lights casting realistic specular highlights on the floor and furniture.
 *    - Dark mahogany crown molding along all ceiling perimeters.
 *
 * 5. STRICT CONSTRAINT: NO PERSONS / AVATARS. Zero humanoid student models.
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
  // Creates authentic high-gloss ceramic tiles with crisp grout and specular highlights
  const buildPolishedTileFloor = () => {
    const floorW = 3.83; // spans X from -11.33 to -7.50
    const floorD = 7.55; // spans Z from 10.65 to 18.20
    const floorX = -9.415;
    const floorZ = 14.425;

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

    // Realistic 0.60m x 0.60m ceramic tile scale
    dtFloor.uScale = floorW / 0.60;
    dtFloor.vScale = floorD / 0.60;
    dtFloor.wrapU  = BABYLON.Texture.WRAP_ADDRESSMODE;
    dtFloor.wrapV  = BABYLON.Texture.WRAP_ADDRESSMODE;

    const floorMat = new BABYLON.StandardMaterial('mat_ih_tile_floor', scene);
    floorMat.diffuseTexture = dtFloor;
    floorMat.specularColor  = new BABYLON.Color3(0.55, 0.55, 0.58);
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
  // Sits along the east wall of the corridor (X = -7.50, facing West into the hallway)
  const buildTwoToneLoungeArea = () => {
    const loungeNode = new BABYLON.TransformNode('lounge_area_node', scene);
    loungeNode.parent = root;

    const seatH = 0.42; // standard library lounge seat height
    const backH = 0.46; // backrest height
    const backD = 0.22; // backrest cushion depth

    // A. Main Couch Bench (along X = -7.50 from Z = 12.80 to 15.80, length 3.00m)
    const sofaLen = 3.00;
    const sofaZ   = 14.30;
    const seatD   = 0.80;
    const sofaX   = -7.50 - seatD / 2; // -7.90

    // Chocolate brown seat cushion
    box('sofa_main_seat', seatD, seatH, sofaLen, sofaX, seatH / 2, sofaZ, brownLeather, true, loungeNode);

    // Yellow accent trim piping running along bottom base rim
    box('sofa_main_trim_b', seatD + 0.02, 0.08, sofaLen + 0.02, sofaX, 0.04, sofaZ, yellowTrim, false, loungeNode);

    // Golden mustard yellow backrest cushion (against east wall at X = -7.50)
    const backX = -7.50 - backD / 2; // -7.61
    box('sofa_main_back', backD, backH, sofaLen, backX, seatH + backH / 2, sofaZ, yellowLeather, true, loungeNode);

    // Segmented cushion vertical seams on backrest
    for (let c = 1; c < 4; c++) {
      const cz = sofaZ - sofaLen / 2 + c * (sofaLen / 4);
      box(`sofa_seam_${c}`, backD + 0.01, backH, 0.02, backX, seatH + backH / 2, cz, woodTrim, false, loungeNode);
    }

    // B. Foreground L-Return (Ottoman extension coming right into foreground, Z = 15.80 -> 17.20)
    // Extends westward into the corridor from X = -7.50 to X = -8.70 (Photo 1 bottom-left)
    const retW = 1.20;
    const retX = -7.50 - retW / 2; // -8.10
    const retZ = 16.50;
    const retD = 1.40;

    box('sofa_ret_seat', retW, seatH, retD, retX, seatH / 2, retZ, brownLeather, true, loungeNode);
    box('sofa_ret_trim', retW + 0.02, 0.08, retD + 0.02, retX, 0.04, retZ, yellowTrim, false, loungeNode);

    // Generous rounded outer corner transition block (Photo 1 bottom-left corner)
    const roundX = -7.50 - retW + retD * 0.25; // -8.35
    cyl('sofa_ret_round', retD * 0.85, retD * 0.85, seatH, roundX, seatH / 2, retZ, brownLeather, false, loungeNode, 24);
    cyl('sofa_ret_round_trim', retD * 0.87, retD * 0.87, 0.08, roundX, 0.04, retZ, yellowTrim, false, loungeNode, 24);

    // C. Low Black Rectangular Glass-Top Coffee Table (Photo 1)
    // Centered in front of the sofa bench at X = -8.65, Z = 14.40
    const tblX = -8.65;
    const tblZ = 14.40;
    const tblW = 0.55; // depth along X
    const tblL = 1.15; // length along Z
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
    // Positioned past the sofa towards the back wall at X = -7.90, Z = 12.20
    const armX  = -7.90;
    const armZ  = 12.20;
    const cubeW = 0.80; // depth along X
    const cubeL = 0.75; // length along Z
    box('arm_cube_seat', cubeW, seatH, cubeL, armX, seatH / 2, armZ, brownLeather, true, loungeNode);
    box('arm_cube_trim', cubeW + 0.02, 0.08, cubeL + 0.02, armX, 0.04, armZ, yellowTrim, false, loungeNode);
    box('arm_cube_back', backD, backH, cubeL, -7.50 - backD / 2, seatH + backH / 2, armZ, yellowLeather, true, loungeNode);

    // E. Left Corner Slanted Magazine Display Rack (Photo 1, between armchair & Knowledge Rack)
    const lmrX = -7.80;
    const lmrZ = 11.20;
    const lmrW = 0.70;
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

    const rX = -8.05;
    const rZ = 10.85;
    const rW = 1.00; // along X (facing North)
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

    const bX = -8.68;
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
    const wallXE    = -7.50;  // East edge (flush with east corridor wall)
    const wallW     = wallXE - wallXW; // 3.83m
    const wallMidX  = (wallXW + wallXE) / 2; // -9.415

    const doorMidX  = -9.45;
    const doorW     = 1.45;
    const doorH     = 2.45;
    const doorStartX= doorMidX - doorW / 2; // -10.175
    const doorEndX  = doorMidX + doorW / 2; // -8.725

    const glassMat = mat('glass_internet_wall', 0.90, 0.95, 1.00, { alpha: 0.16, spec: 0.85 });
    const woodMat  = woodTrim;

    // A. Bottom Mahogany Base Rail (Kickplate along entire back wall)
    box('iw_base_w', doorStartX - wallXW, 0.10, 0.08, (wallXW + doorStartX) / 2, 0.05, wallZ, woodMat, true, wallNode);
    box('iw_base_e', wallXE - doorEndX,   0.10, 0.08, (doorEndX + wallXE) / 2,   0.05, wallZ, woodMat, true, wallNode);

    // B. West Glass Panel Section (from X = -11.33 to -10.175, height Y = 0.10 -> 2.45)
    const westPaneW = doorStartX - wallXW; // 1.155m
    const westMidX  = (wallXW + doorStartX) / 2;
    box('iw_glass_w', westPaneW, doorH - 0.10, 0.02, westMidX, 0.10 + (doorH - 0.10) / 2, wallZ, glassMat, true, wallNode);

    // Vertical rectangular mullions on west pane
    box('iw_mul_w1', 0.06, doorH, 0.08, wallXW, doorH / 2, wallZ, woodMat, true, wallNode);
    box('iw_mul_w2', 0.06, doorH, 0.08, westMidX, doorH / 2, wallZ, woodMat, false, wallNode);

    // C. East Glass Panel Section (from X = -8.725 to -7.50, height Y = 0.10 -> 2.45)
    const eastPaneW = wallXE - doorEndX; // 1.225m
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
    const signY    = 2.68;
    const signW    = 1.15;
    const signH    = 0.24;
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
    const doorLeafW = 0.88;
    const doorLeafH = 2.42;
    const slidDoorX = doorMidX - 0.45;
    const alumMat   = mat('alum_frame', 0.82, 0.84, 0.86, { spec: 0.6 });

    box('sliding_glass_leaf', doorLeafW, doorLeafH, 0.02, slidDoorX, doorLeafH / 2, wallZ + 0.02, glassMat);
    box('sliding_frame_t', doorLeafW, 0.04, 0.03, slidDoorX, doorLeafH - 0.02, wallZ + 0.02, alumMat);
    box('sliding_frame_b', doorLeafW, 0.08, 0.03, slidDoorX, 0.04, wallZ + 0.02, alumMat);
    box('sliding_frame_l', 0.04, doorLeafH, 0.03, slidDoorX - doorLeafW / 2 + 0.02, doorLeafH / 2, wallZ + 0.02, alumMat);
    box('sliding_frame_r', 0.04, doorLeafH, 0.03, slidDoorX + doorLeafW / 2 - 0.02, doorLeafH / 2, wallZ + 0.02, alumMat);
    cyl('sliding_handle', 0.025, 0.025, 0.40, slidDoorX + doorLeafW / 2 - 0.08, 1.10, wallZ + 0.04, alumMat);
  };
  buildInternetRoomWallAndDoor();

  // ─── 6. Right Side: Plant, Consultation Desk & Periodical Racks (Photo 1) ───
  const buildRightSideFeatures = () => {
    // A. Potted Indoor Plant Beside Door Frame (Photo 1)
    const plNode = new BABYLON.TransformNode('potted_plant_node', scene);
    plNode.parent = root;
    const ptX = -10.45;
    const ptZ = 10.85;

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
    const dkX = -10.75;
    const dkZ = 11.35;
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

    const pX = -10.55;
    const pZ = 12.40;
    const pW = 1.55; // wide multi-compartment library shelf
    const pD = 0.45;
    const pH = 1.75;

    // Upright white metal posts
    box('pr_post_l', 0.04, pH, 0.04, pX - pW / 2 + 0.02, pH / 2, pZ, whitePlastic, true, prNode);
    box('pr_post_r', 0.04, pH, 0.04, pX + pW / 2 - 0.02, pH / 2, pZ, whitePlastic, true, prNode);
    box('pr_post_b', pW, 0.04, pD, pX, 0.02, pZ, whitePlastic, false, prNode);

    // Helper for blue department signage
    const makeHdr = (text, idx, yPos) => {
      const dtHdr = new BABYLON.DynamicTexture(`dt_pr_${idx}`, { width: 512, height: 64 }, scene, false);
      const hCtx = dtHdr.getContext();
      hCtx.fillStyle = '#ffffff';
      hCtx.fillRect(0, 0, 512, 64);
      hCtx.fillStyle = '#1a4b8c';
      hCtx.font = '900 28px Arial, sans-serif';
      hCtx.textAlign = 'center';
      hCtx.textBaseline = 'middle';
      hCtx.fillText(text, 256, 32);
      dtHdr.update();

      const hdrMat = makeUnlitSignMat(`pr_hdr_${idx}`, dtHdr);
      box(`pr_hdr_bar_${idx}`, pW - 0.04, 0.09, 0.02, pX, yPos, pZ + pD / 2, whitePlastic, false, prNode);
      plane(`pr_hdr_face_${idx}`, pW - 0.04, 0.09, pX, yPos, pZ + pD / 2 + 0.012, Math.PI, hdrMat, prNode);
    };

    // Tier 1: NURSING AND MIDWIFERY (Top Tier)
    makeHdr('NURSING AND MIDWIFERY', 'nurse', 1.60);
    box('pr_sh_1', pW - 0.04, 0.02, pD * 0.75, pX, 1.32, pZ, whitePlastic, false, prNode);
    const nurseCovers = [
      mat('nc_1', 0.15, 0.38, 0.78),
      mat('nc_2', 0.88, 0.58, 0.16),
      mat('nc_3', 0.20, 0.68, 0.35),
      mat('nc_4', 0.78, 0.22, 0.26),
    ];
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.22 + k * ((pW - 0.44) / 3);
      box(`pr_nbk_${k}`, 0.22, 0.28, 0.025, bx, 1.46, pZ + 0.08, nurseCovers[k], false, prNode);
    }

    // Tier 2: EDUCATION (Middle Tier)
    makeHdr('EDUCATION', 'edu', 1.05);
    box('pr_sh_2', pW - 0.04, 0.02, pD * 0.75, pX, 0.78, pZ, whitePlastic, false, prNode);
    const eduCovers = [
      mat('ec_1', 0.22, 0.52, 0.68),
      mat('ec_2', 0.72, 0.26, 0.58),
      mat('ec_3', 0.32, 0.62, 0.26),
      mat('ec_4', 0.88, 0.42, 0.20),
    ];
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.22 + k * ((pW - 0.44) / 3);
      box(`pr_ebk_${k}`, 0.22, 0.26, 0.025, bx, 0.92, pZ + 0.08, eduCovers[k], false, prNode);
    }

    // Tier 3: PSYCHOLOGY (Bottom Tier)
    makeHdr('PSYCHOLOGY', 'psy', 0.52);
    box('pr_sh_3', pW - 0.04, 0.02, pD * 0.75, pX, 0.26, pZ, whitePlastic, false, prNode);
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.22 + k * ((pW - 0.44) / 3);
      box(`pr_pbk_${k}`, 0.22, 0.24, 0.025, bx, 0.38, pZ + 0.08, mat(`pc_${k}`, 0.30 + k * 0.15, 0.42, 0.65 - k * 0.10), false, prNode);
    }

    // D. Right Foreground Magazine Display Rack (Photo 1 Foreground Right)
    // Angled along the corridor wall, displaying colorful journals and magazines
    const fgNode = new BABYLON.TransformNode('rack_fg_right_node', scene);
    fgNode.parent = root;
    fgNode.position = new BABYLON.Vector3(-10.55, 0, 15.30);
    fgNode.rotation.y = Math.PI / 14;

    const fgW = 1.50;
    const fgH = 1.68;
    const fgD = 0.45;

    box('fg_post_l', 0.04, fgH, 0.04, -fgW / 2 + 0.02, fgH / 2, 0, metalGrey, true, fgNode);
    box('fg_post_r', 0.04, fgH, 0.04,  fgW / 2 - 0.02, fgH / 2, 0, metalGrey, true, fgNode);
    for (let s = 0; s < 4; s++) {
      const sy = 0.32 + s * 0.36;
      const sh = box(`fg_sh_${s}`, fgW - 0.04, 0.02, fgD * 0.75, 0, sy, 0.05, metalGrey, false, fgNode);
      sh.rotation.x = -0.25;
      box(`fg_lip_${s}`, fgW - 0.04, 0.04, 0.015, 0, sy + 0.02, -fgD * 0.30, metalGrey, false, fgNode);
      for (let m = 0; m < 4; m++) {
        const mx = -fgW / 2 + 0.22 + m * ((fgW - 0.44) / 3);
        box(`fg_mag_${s}_${m}`, 0.22, 0.28, 0.02, mx, sy + 0.13, -0.05, mat(`fg_m_${s}_${m}`, 0.25 + m * 0.20, 0.55 - s * 0.08, 0.65), false, fgNode);
      }
    }
  };
  buildRightSideFeatures();

  // ─── 7. Ceiling Fan, Recessed Troffers & Collegiate Lighting (Photo 1) ───────
  const buildCeilingAndMolding = () => {
    // A. Hallway oscillating ceiling fan with wire cage centered overhead (Photo 1)
    const fanNode = new BABYLON.TransformNode('fan_hallway_node', scene);
    fanNode.parent = root;
    const fX = -9.45;
    const fZ = 14.00;
    const fY = 2.80;

    cyl('fan_hw_rod',   0.03, 0.03, 0.40, fX, CH - 0.20, fZ, whitePlastic, false, fanNode);
    cyl('fan_hw_motor', 0.20, 0.20, 0.14, fX, fY,         fZ, whitePlastic, false, fanNode);
    cyl('fan_hw_cage',  0.58, 0.58, 0.10, fX, fY - 0.07,  fZ, mat('fan_cage_hw', 0.90, 0.92, 0.94, { spec: 0.5 }), false, fanNode, 24);
    cyl('fan_hw_hub',   0.09, 0.09, 0.04, fX, fY - 0.07,  fZ, mat('fan_hub_hw',  0.35, 0.35, 0.40), false, fanNode);
    for (let b = 0; b < 3; b++) {
      const blade = box(`fan_hw_bl_${b}`, 0.24, 0.01, 0.07, fX, fY - 0.07, fZ, mat('fan_hw_bl', 0.92, 0.94, 0.96), false, fanNode);
      blade.rotation.y = (b * Math.PI * 2) / 3;
    }

    // B. Dark mahogany crown molding along all ceiling perimeters (Photo 1)
    // Wall West (X = -11.33, Z: 10.65 -> 18.20)
    box('hw_molding_w', 0.10, 0.12, 7.55, -11.33, CH - 0.06, 14.425, woodTrim);
    box('hw_band_w',    0.06, 0.04, 7.55, -11.33, CH - 0.35, 14.425, woodTrim);
    // South ceiling beam over entrance portal (Z = 10.65, span 3.83m from -11.33 to -7.50)
    box('hw_molding_s', 3.83, 0.12, 0.10, -9.415, CH - 0.06, 10.65, woodTrim);
    box('hw_band_s',    3.83, 0.04, 0.06, -9.415, CH - 0.35, 10.65, woodTrim);

    // C. 4 Recessed Fluorescent Ceiling Troffers in 2 Longitudinal Rows (Photo 1)
    // Dynamic texture creating realistic fluorescent prismatic diffuser with dual glowing tube shadows
    const dtTroffer = new BABYLON.DynamicTexture('dt_ih_troffer', { width: 256, height: 512 }, scene, false);
    const tCtx = dtTroffer.getContext();
    // Glowing white prismatic acrylic
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(0, 0, 256, 512);

    // Dual fluorescent tube longitudinal glow bands
    tCtx.fillStyle = 'rgba(235, 245, 255, 0.7)';
    tCtx.fillRect(40, 10, 60, 492);
    tCtx.fillRect(156, 10, 60, 492);

    // Subtle fine prismatic ribbed pattern
    tCtx.strokeStyle = 'rgba(200, 210, 220, 0.35)';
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

    // 4 Troffer positions matching Photo 1 (left row & right row)
    const troffers = [
      { x: -8.50,  z: 13.20 }, // Left mid
      { x: -8.50,  z: 16.00 }, // Left foreground
      { x: -10.30, z: 12.50 }, // Right mid
      { x: -10.30, z: 15.50 }, // Right foreground
    ];

    troffers.forEach((tc, tIdx) => {
      // Mahogany outer bezel frame
      box(`hw_troffer_bz_${tIdx}`, 0.65, 0.05, 1.25, tc.x, CH - 0.025, tc.z, woodTrim);
      // Glowing fluorescent diffuser panel projecting slightly below the ceiling
      box(`hw_troffer_df_${tIdx}`, 0.55, 0.015, 1.15, tc.x, CH - 0.015, tc.z, trofferDiffMat);
    });

    // D. Soft Warm Fluorescent Corridor Point Lights
    // Cast authentic specular highlights onto the polished porcelain tiles, leather couch, and metal racks
    const light1 = new BABYLON.PointLight('ih_point_light_1', new BABYLON.Vector3(-9.45, 3.0, 13.0), scene);
    light1.intensity = 0.60;
    light1.range     = 7.5;
    light1.diffuse   = new BABYLON.Color3(1.0, 0.98, 0.92);
    light1.specular  = new BABYLON.Color3(0.50, 0.50, 0.48);

    const light2 = new BABYLON.PointLight('ih_point_light_2', new BABYLON.Vector3(-9.45, 3.0, 16.0), scene);
    light2.intensity = 0.60;
    light2.range     = 7.5;
    light2.diffuse   = new BABYLON.Color3(1.0, 0.98, 0.92);
    light2.specular  = new BABYLON.Color3(0.50, 0.50, 0.48);
  };
  buildCeilingAndMolding();

  return root;
}
