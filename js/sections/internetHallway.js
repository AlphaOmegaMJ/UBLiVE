/**
 * internetHallway.js — Authentic UB LRC Internet Room Corridor & Lounge Area.
 *
 * Faithfully reproduces user photo (media_1791038857932.png):
 * 1. Two-Tone Chocolate Brown & Golden Mustard Yellow Lounge Furniture (Left Side):
 *    - Main couch bench along east wall (X = -4.50) from Z = 12.80 to 15.20.
 *    - Base & seat: Deep chocolate brown leather with satin sheen.
 *    - Backrest: Vivid golden mustard yellow leather against X = -4.50 wall.
 *    - Bottom trim: Yellow accent piping along base perimeter.
 *    - Foreground L-Return (Ottoman extension) at Z = 15.20 to 16.05 extending toward corridor center.
 *    - Low black rectangular glass-top coffee table with black tubular metal frame and lower magazine shelf.
 *    - Seated Nursing Student: Wearing white clinical nursing dress uniform with maroon collar/epaulets,
 *      white stockings, reading on a mobile tablet.
 *    - Matching standalone single armchair / cube seat at Z = 12.30.
 *    - Left corner: Slanted metal periodical / magazine display rack.
 *
 * 2. Book & Magazine Display Racks:
 *    - Left of door against back wall: 4-tier slanted metal display rack facing North with prominent blue signboard:
 *      "Knowledge Resource Collection" (yellow emblem, yellow "Knowledge", red "Resource", white "Collection").
 *    - Roll-up banner stand beside door.
 *    - Right of door: Potted tropical plant, consultation / service desk.
 *    - Right side facing North: 3-tier white/grey metal periodical display rack with labeled blue headers:
 *      • Top tier: "NURSING AND MIDWIFERY" with colorful cover-out medical/nursing textbooks.
 *      • Second tier: "EDUCATION" with cover-out teaching textbooks.
 *      • Third tier: "PSYCHOLOGY" with cover-out textbooks.
 *    - Right foreground: Slanted magazine / journal display rack extending along corridor.
 *
 * 3. Internet Room Entrance & Signage (Back Wall, Z = 10.65):
 *    - Sliding glass double-door entrance into the computer lab, left leaf slid open.
 *    - Mounted on glass transom: Crimson red acrylic sign "INTERNET ROOM" in bold white capital letters.
 *    - Entering CICT Student: Walking into the room in a black T-shirt with bold white "CICT" lettering
 *      and gold crest across the back, blue denim jeans, and sneakers.
 *    - Visible interior: Computer carrels, monitors, and red chairs.
 *
 * 4. Architectural Details & Decor:
 *    - Hallway oscillating wire-cage ceiling fan centered overhead.
 *    - Dark mahogany crown molding along all ceiling perimeters.
 *    - Recessed fluorescent light troffers casting authentic library lighting.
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
    m.diffuseTexture = dt;
    m.emissiveTexture = dt;
    m.emissiveColor = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  // Authentic Lounge Leather Materials (Photo 1)
  const brownLeather  = mat('brown_leather',  0.22, 0.11, 0.06, { spec: 0.22, power: 32 }); // Deep chocolate brown
  const yellowLeather = mat('yellow_leather', 0.88, 0.65, 0.14, { spec: 0.25, power: 28 }); // Golden mustard yellow
  const yellowTrim    = mat('yellow_trim',    0.90, 0.68, 0.15, { spec: 0.30, power: 36 });
  const woodTrim      = mat('wood_trim_ih',   0.30, 0.13, 0.06, { spec: 0.18, power: 32 }); // Mahogany crown molding
  const metalGrey     = mat('metal_grey_ih',  0.72, 0.74, 0.76, { spec: 0.45, power: 48 }); // Light gray / silver steel
  const whitePlastic  = mat('white_plastic_ih',0.94, 0.94, 0.92, { spec: 0.40, power: 32 });
  const blackSteel    = mat('black_steel_ih', 0.10, 0.10, 0.11, { spec: 0.40, power: 40 });
  const paperMat      = mat('paper_ih',       0.96, 0.95, 0.92, { emi: [0.12, 0.12, 0.11] });
  const plantLeaf     = mat('plant_leaf_ih',  0.15, 0.52, 0.20, { spec: 0.30, power: 32 });
  const plantSoil     = mat('plant_soil_ih',  0.18, 0.12, 0.08);
  const trofferLight  = mat('troffer_ih',     1.00, 0.98, 0.92, { emi: [0.95, 0.95, 0.90] });
  const redChairMat   = mat('red_chair_ih',   0.75, 0.12, 0.18, { spec: 0.30 });

  // ── Primitive Helpers ───────────────────────────────────────────────────────
  const box = (name, w, h, d, x, y, z, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('ih_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(x, y, z);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, x, y, z, m, coll = false, par = root, tess = 16) => {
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

  // ─── 1. Authentic Two-Tone Lounge Furniture (Photo 1) ──────────────────────
  // Sits along the east wall of the corridor (er_w at X = -4.50, facing West into the hallway)
  const buildTwoToneLoungeArea = () => {
    const loungeNode = new BABYLON.TransformNode('lounge_area_node', scene);
    loungeNode.parent = root;

    // A. Main Couch Bench (along X = -4.50 from Z = 12.80 to 15.20)
    const sofaLen = 2.40;
    const sofaZ = 14.00;
    const seatD = 0.75;
    const seatH = 0.40;
    const backH = 0.42;
    const backD = 0.20;
    const sofaX = -4.50 - seatD / 2; // -4.875

    // Chocolate brown seat cushion
    box('sofa_main_seat', seatD, seatH, sofaLen, sofaX, seatH / 2, sofaZ, brownLeather, true, loungeNode);

    // Yellow accent trim piping running along bottom base rim
    box('sofa_main_trim_b', seatD + 0.02, 0.08, sofaLen + 0.02, sofaX, 0.04, sofaZ, yellowTrim, false, loungeNode);

    // Golden mustard yellow backrest cushion (against east wall at X = -4.50)
    const backX = -4.50 - backD / 2;
    box('sofa_main_back', backD, backH, sofaLen, backX, seatH + backH / 2, sofaZ, yellowLeather, true, loungeNode);

    // B. Foreground L-Return (Ottoman extension at North end, Z = 15.20 -> 16.05)
    // Extends westward into the room from X = -4.50 to X = -5.90
    const retW = 1.40;
    const retX = -4.50 - retW / 2; // -5.20
    const retZ = 15.625;
    const retD = 0.85;

    box('sofa_ret_seat', retW, seatH, retD, retX, seatH / 2, retZ, brownLeather, true, loungeNode);
    box('sofa_ret_trim', retW + 0.02, 0.08, retD + 0.02, retX, 0.04, retZ, yellowTrim, false, loungeNode);

    // Rounded outer corner transition block
    cyl('sofa_ret_round', retD * 0.95, retD * 0.95, seatH, -5.85, seatH / 2, retZ, brownLeather, false, loungeNode, 18);
    cyl('sofa_ret_round_trim', retD * 0.97, retD * 0.97, 0.08, -5.85, 0.04, retZ, yellowTrim, false, loungeNode, 18);

    // C. Standalone Matching Lounge Armchair / Cube Seat (Photo 1)
    // Positioned past the couch towards the back wall at X = -4.85, Z = 12.30
    const armX = -4.85;
    const armZ = 12.30;
    const cubeW = 0.75;
    const cubeD = 0.75;
    box('arm_cube_seat', cubeD, seatH, cubeW, armX, seatH / 2, armZ, brownLeather, true, loungeNode);
    box('arm_cube_trim', cubeD + 0.02, 0.08, cubeW + 0.02, armX, 0.04, armZ, yellowTrim, false, loungeNode);
    box('arm_cube_back', backD, backH, cubeW, -4.50 - backD / 2, seatH + backH / 2, armZ, yellowLeather, true, loungeNode);

    // D. Left Corner Slanted Magazine Rack (Between Armchair & Knowledge Rack)
    const lmrX = -4.75;
    const lmrZ = 11.25;
    const lmrW = 0.65;
    const lmrH = 1.40;
    box('lmr_post_l', 0.03, lmrH, 0.03, lmrX, lmrH / 2, lmrZ - lmrW / 2 + 0.02, metalGrey, false, loungeNode);
    box('lmr_post_r', 0.03, lmrH, 0.03, lmrX, lmrH / 2, lmrZ + lmrW / 2 - 0.02, metalGrey, false, loungeNode);
    for (let s = 0; s < 3; s++) {
      const sy = 0.35 + s * 0.38;
      const sh = box(`lmr_sh_${s}`, 0.28, 0.02, lmrW - 0.04, lmrX, sy, lmrZ, metalGrey, false, loungeNode);
      sh.rotation.z = -0.25;
      box(`lmr_mag_${s}`, 0.22, 0.22, 0.02, lmrX - 0.04, sy + 0.10, lmrZ, mat(`lmr_m_${s}`, 0.8 - s * 0.2, 0.3, 0.2 + s * 0.2), false, loungeNode);
    }

    // E. Low Black Rectangular Glass-Top Coffee Table (Photo 1)
    // Centered in front of the sofa at X = -5.80, Z = 13.90
    const tblX = -5.80;
    const tblZ = 13.90;
    const tblW = 0.60; // depth along X
    const tblL = 1.10; // length along Z
    const tblH = 0.40;

    // Tinted tempered smoke glass top
    const glassMat = mat('glass_smoke', 0.15, 0.18, 0.22, { spec: 0.9, power: 64, alpha: 0.45 });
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

    // Lower slatted magazine shelf at Y = 0.14
    box('coffee_low_shelf', tblW - 0.08, 0.015, tblL - 0.08, tblX, 0.14, tblZ, blackSteel, false, loungeNode);
    box('coffee_mag_1', 0.22, 0.01, 0.28, tblX - 0.05, 0.155, tblZ - 0.15, mat('mag_c1', 0.85, 0.25, 0.20), false, loungeNode);
    box('coffee_mag_2', 0.20, 0.01, 0.26, tblX + 0.02, 0.155, tblZ + 0.15, mat('mag_c2', 0.20, 0.45, 0.75), false, loungeNode);

    // F. Seated Nursing Student on the Sofa (Photo 1)
    // Seated at X = -4.85, Z = 14.15, facing West into the corridor (rotY = -Math.PI / 2)
    const sNode = new BABYLON.TransformNode('seated_nurse_lounge', scene);
    sNode.parent = loungeNode;
    sNode.position = new BABYLON.Vector3(-4.85, 0, 14.15);
    sNode.rotation.y = -Math.PI / 2;

    const whiteUniform  = mat('nurse_white_uniform', 0.96, 0.96, 0.97, { spec: 0.2 });
    const maroonTrimMat = mat('nurse_maroon_trim',   0.50, 0.08, 0.12);
    const whiteTights   = mat('nurse_white_tights',  0.92, 0.92, 0.94);
    const skinMat       = mat('nurse_skin',          0.82, 0.65, 0.52);
    const hairMat       = mat('nurse_hair_dark',     0.08, 0.06, 0.05);

    // Seated legs in white tights
    box('nl_thigh_l', 0.11, 0.10, 0.36, -0.08, 0.40, 0.12, whiteTights, false, sNode);
    box('nl_thigh_r', 0.11, 0.10, 0.36,  0.08, 0.40, 0.12, whiteTights, false, sNode);
    box('nl_shin_l',  0.09, 0.38, 0.09, -0.08, 0.19, 0.26, whiteTights, false, sNode);
    box('nl_shin_r',  0.09, 0.38, 0.09,  0.08, 0.19, 0.26, whiteTights, false, sNode);
    // Dark nursing shoes
    box('nl_shoe_l', 0.10, 0.06, 0.16, -0.08, 0.03, 0.30, blackSteel, false, sNode);
    box('nl_shoe_r', 0.10, 0.06, 0.16,  0.08, 0.03, 0.30, blackSteel, false, sNode);

    // White clinical dress uniform torso
    box('nl_torso', 0.34, 0.42, 0.20, 0, 0.64, 0, whiteUniform, false, sNode);
    // Maroon epaulets / collar trim (authentic UB College of Nursing uniform)
    box('nl_collar', 0.22, 0.04, 0.06, 0, 0.83, 0.08, maroonTrimMat, false, sNode);
    box('nl_ep_l',   0.08, 0.02, 0.12, -0.16, 0.83, 0, maroonTrimMat, false, sNode);
    box('nl_ep_r',   0.08, 0.02, 0.12,  0.16, 0.83, 0, maroonTrimMat, false, sNode);

    // Neck & Head
    cyl('nl_neck', 0.08, 0.08, 0.07, 0, 0.87, 0.02, skinMat, false, sNode);
    const nHead = BABYLON.MeshBuilder.CreateSphere('nl_head', { diameterX: 0.18, diameterY: 0.20, diameterZ: 0.18 }, scene);
    nHead.parent = sNode;
    nHead.position = new BABYLON.Vector3(0, 0.98, 0.03);
    nHead.material = skinMat;
    nHead.rotation.x = 0.28; // Tilted looking down at tablet

    // Dark hair in professional bun
    const nHair = BABYLON.MeshBuilder.CreateSphere('nl_hair', { diameterX: 0.19, diameterY: 0.15, diameterZ: 0.19 }, scene);
    nHair.parent = sNode;
    nHair.position = new BABYLON.Vector3(0, 1.04, 0.01);
    nHair.material = hairMat;
    const nBun = BABYLON.MeshBuilder.CreateSphere('nl_bun', { diameter: 0.10 }, scene);
    nBun.parent = sNode;
    nBun.position = new BABYLON.Vector3(0, 1.05, -0.09);
    nBun.material = hairMat;

    // Arms resting on lap holding mobile tablet/phone (Photo 1)
    box('nl_arm_l', 0.08, 0.08, 0.26, -0.18, 0.65, 0.10, whiteUniform, false, sNode);
    box('nl_arm_r', 0.08, 0.08, 0.26,  0.18, 0.65, 0.10, whiteUniform, false, sNode);
    box('nl_hand_l', 0.07, 0.04, 0.10, -0.09, 0.52, 0.24, skinMat, false, sNode);
    box('nl_hand_r', 0.07, 0.04, 0.10,  0.09, 0.52, 0.24, skinMat, false, sNode);
    const tablet = box('nl_tablet', 0.14, 0.008, 0.22, 0, 0.53, 0.25, blackSteel, false, sNode);
    tablet.rotation.x = -0.35;
    const tabScreen = BABYLON.MeshBuilder.CreatePlane('nl_tab_screen', { width: 0.13, height: 0.20 }, scene);
    tabScreen.parent = tablet;
    tabScreen.position = new BABYLON.Vector3(0, 0.005, 0);
    tabScreen.rotation.x = Math.PI / 2;
    tabScreen.material = mat('tab_glow', 0.2, 0.5, 0.8, { emi: [0.3, 0.6, 0.9] });
  };
  buildTwoToneLoungeArea();

  // ─── 2. "Knowledge Resource Collection" Metal Display Rack (Photo 1) ────────
  // Positioned along back wall, left of door at X = -5.65, Z = 10.85, facing NORTH towards camera
  const buildKnowledgeResourceRack = () => {
    const rackNode = new BABYLON.TransformNode('rack_knowledge_node', scene);
    rackNode.parent = root;

    const rX = -5.65;
    const rZ = 10.85;
    const rW = 1.15; // along X (facing North)
    const rD = 0.42;
    const rH = 1.65;

    // Upright steel posts
    box('kr_post_l', 0.03, rH, 0.03, rX - rW / 2 + 0.02, rH / 2, rZ, metalGrey, true, rackNode);
    box('kr_post_r', 0.03, rH, 0.03, rX + rW / 2 - 0.02, rH / 2, rZ, metalGrey, true, rackNode);
    box('kr_base_l', 0.03, 0.03, rD, rX - rW / 2 + 0.02, 0.02, rZ + rD / 4, metalGrey, false, rackNode);
    box('kr_base_r', 0.03, 0.03, rD, rX + rW / 2 - 0.02, 0.02, rZ + rD / 4, metalGrey, false, rackNode);

    // 4 Slanted Display Shelves facing North
    const shelfTiers = [0.35, 0.68, 1.00, 1.30];
    shelfTiers.forEach((ty, tIdx) => {
      const sh = box(`kr_shelf_${tIdx}`, rW - 0.04, 0.02, rD * 0.75, rX, ty, rZ + 0.05, metalGrey, false, rackNode);
      sh.rotation.x = 0.22;
      box(`kr_lip_${tIdx}`, rW - 0.04, 0.04, 0.015, rX, ty + 0.02, rZ + rD * 0.40, metalGrey, false, rackNode);

      const bookColors = [
        mat(`kr_b_${tIdx}_1`, 0.20, 0.45, 0.75),
        mat(`kr_b_${tIdx}_2`, 0.85, 0.25, 0.20),
        mat(`kr_b_${tIdx}_3`, 0.18, 0.55, 0.30),
      ];
      for (let k = 0; k < 3; k++) {
        const bx = rX - rW / 3 + k * (rW / 3);
        const bk = box(`kr_bk_${tIdx}_${k}`, 0.20, 0.24, 0.025, bx, ty + 0.12, rZ + rD * 0.30, bookColors[k], false, rackNode);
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
    kCtx.fillStyle = '#1e73be';
    kCtx.fillRect(0, 0, 512, 256);

    // Gold emblem logo on left
    kCtx.fillStyle = '#ffd700';
    kCtx.beginPath();
    kCtx.arc(60, 128, 38, 0, Math.PI * 2);
    kCtx.fill();
    kCtx.fillStyle = '#1e73be';
    kCtx.beginPath();
    kCtx.arc(60, 128, 28, 0, Math.PI * 2);
    kCtx.fill();
    kCtx.fillStyle = '#ffd700';
    kCtx.beginPath();
    kCtx.moveTo(45, 160);
    kCtx.lineTo(35, 210);
    kCtx.lineTo(60, 195);
    kCtx.lineTo(85, 210);
    kCtx.lineTo(75, 160);
    kCtx.fill();

    // Top small white text
    kCtx.fillStyle = '#ffffff';
    kCtx.font = 'bold 15px Arial, sans-serif';
    kCtx.textAlign = 'left';
    kCtx.fillText('UNIVERSITY OF BATANGAS - LRC', 120, 48);

    // Title: "Knowledge Resource Collection"
    kCtx.fillStyle = '#ffd700';
    kCtx.font = '900 36px "Arial Black", Arial, sans-serif';
    kCtx.fillText('Knowledge', 120, 95);

    kCtx.fillStyle = '#ff4d4d';
    kCtx.font = '900 32px "Arial Black", Arial, sans-serif';
    kCtx.fillText('Resource', 120, 140);

    kCtx.fillStyle = '#ffffff';
    kCtx.font = 'bold 30px "Arial Black", Arial, sans-serif';
    kCtx.fillText('Collection', 280, 140);

    kCtx.fillStyle = '#d0e0ff';
    kCtx.font = 'italic 16px Arial, sans-serif';
    kCtx.fillText('Curated Reference & Specialized Archives', 120, 190);
    dtKR.update();

    const krMat = makeUnlitSignMat('kr_sign', dtKR);
    plane('kr_sign_face', signW, signH, rX, signY, rZ + 0.015, Math.PI, krMat, rackNode);
  };
  buildKnowledgeResourceRack();

  // ─── 3. Roll-up Standing Banner (Photo 1 beside door) ──────────────────────
  const buildRollUpBanner = () => {
    const bNode = new BABYLON.TransformNode('banner_rollup_node', scene);
    bNode.parent = root;

    const bX = -6.45;
    const bZ = 10.85;
    const bW = 0.65;
    const bH = 1.85;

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

    // Middle photo placeholder
    bnCtx.fillStyle = '#e8ecf4';
    bnCtx.fillRect(40, 360, 432, 400);
    bnCtx.strokeStyle = '#c0c8d8';
    bnCtx.lineWidth = 4;
    bnCtx.strokeRect(40, 360, 432, 400);

    // Student graphic portrait
    bnCtx.fillStyle = '#1e73be';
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

  // ─── 4. "INTERNET ROOM" Door Sign & Aluminum Sliding Portal (Photo 1) ───────
  const buildInternetRoomDoor = () => {
    const doorMidX = -7.35;
    const doorZ    = 10.65;
    const signY    = 2.60;
    const signW    = 0.95;
    const signH    = 0.20;
    const signD    = 0.015;

    // Crimson Red Acrylic Signboard directly above the door opening
    box('door_sign_base', signW, signH, signD, doorMidX, signY, doorZ, mat('red_acrylic', 0.78, 0.10, 0.16));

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
    plane('door_sign_front', signW - 0.01, signH - 0.01, doorMidX, signY, doorZ + signD / 2 + 0.002, Math.PI, doorSignMat);
    plane('door_sign_back',  signW - 0.01, signH - 0.01, doorMidX, signY, doorZ - signD / 2 - 0.002, 0,       doorSignMat);

    // Aluminum sliding door leaf slid open to the left (matching Photo 1!)
    const doorLeafW = 1.10;
    const doorLeafH = 2.45;
    const slidDoorX = doorMidX - 0.60; // Slid open to left behind left pane
    const glassDoorMat = mat('glass_sliding', 0.90, 0.95, 1.00, { alpha: 0.20, spec: 0.8 });
    const alumMat = mat('alum_frame', 0.82, 0.84, 0.86, { spec: 0.6 });

    box('sliding_glass_leaf', doorLeafW, doorLeafH, 0.02, slidDoorX, doorLeafH / 2, doorZ + 0.02, glassDoorMat);
    box('sliding_frame_t', doorLeafW, 0.04, 0.03, slidDoorX, doorLeafH - 0.02, doorZ + 0.02, alumMat);
    box('sliding_frame_b', doorLeafW, 0.08, 0.03, slidDoorX, 0.04, doorZ + 0.02, alumMat);
    box('sliding_frame_l', 0.04, doorLeafH, 0.03, slidDoorX - doorLeafW / 2 + 0.02, doorLeafH / 2, doorZ + 0.02, alumMat);
    box('sliding_frame_r', 0.04, doorLeafH, 0.03, slidDoorX + doorLeafW / 2 - 0.02, doorLeafH / 2, doorZ + 0.02, alumMat);
    cyl('sliding_handle', 0.025, 0.025, 0.40, slidDoorX + doorLeafW / 2 - 0.08, 1.10, doorZ + 0.04, alumMat);
  };
  buildInternetRoomDoor();

  // ─── 5. Entering CICT Student (Walking into Internet Room, Photo 1) ─────────
  const buildEnteringCICTStudent = () => {
    // Walking toward door at X = -7.25, Z = 11.10, facing South (rotY = 0)
    const cictNode = new BABYLON.TransformNode('cict_student_node', scene);
    cictNode.parent = root;
    cictNode.position = new BABYLON.Vector3(-7.25, 0, 11.10);
    cictNode.rotation.y = 0; // Walking South into the room

    const cictShirtMat = mat('cict_black_shirt', 0.10, 0.10, 0.11);
    const jeanMat      = mat('cict_jeans',       0.16, 0.22, 0.36, { spec: 0.15 });
    const shoeMat      = mat('cict_shoes',       0.18, 0.14, 0.12);
    const skinMat      = mat('cict_skin',        0.82, 0.65, 0.52);
    const hairMat      = mat('cict_hair',        0.08, 0.06, 0.05);

    // Walking stride legs (one leg forward, one leg back)
    box('cict_thigh_l', 0.12, 0.42, 0.12, -0.09, 0.62, 0.10, jeanMat, false, cictNode);
    box('cict_shin_l',  0.11, 0.42, 0.11, -0.09, 0.22, 0.16, jeanMat, false, cictNode);
    box('cict_shoe_l',  0.12, 0.07, 0.20, -0.09, 0.035, 0.22, shoeMat, false, cictNode);

    box('cict_thigh_r', 0.12, 0.42, 0.12,  0.09, 0.62, -0.08, jeanMat, false, cictNode);
    box('cict_shin_r',  0.11, 0.42, 0.11,  0.09, 0.22, -0.14, jeanMat, false, cictNode);
    box('cict_shoe_r',  0.12, 0.07, 0.20,  0.09, 0.035, -0.16, shoeMat, false, cictNode);

    // Torso in black T-shirt
    const torso = box('cict_torso', 0.38, 0.46, 0.22, 0, 1.05, 0, cictShirtMat, false, cictNode);

    // Back Graphic: Bold white "CICT" lettering across upper back (Photo 1)
    const dtCICT = new BABYLON.DynamicTexture('dt_cict_back', { width: 512, height: 256 }, scene, false);
    const cCtx = dtCICT.getContext();
    cCtx.fillStyle = '#101011';
    cCtx.fillRect(0, 0, 512, 256);

    cCtx.fillStyle = '#ffd700';
    cCtx.beginPath();
    cCtx.arc(256, 50, 18, 0, Math.PI * 2);
    cCtx.fill();

    cCtx.fillStyle = '#ffffff';
    cCtx.font = '900 110px "Arial Black", Arial, sans-serif';
    cCtx.textAlign = 'center';
    cCtx.textBaseline = 'middle';
    cCtx.fillText('CICT', 256, 140);
    dtCICT.update();

    const cictDecalMat = makeUnlitSignMat('cict_back_decal', dtCICT);
    const cictPlane = BABYLON.MeshBuilder.CreatePlane('cict_back_plane', { width: 0.36, height: 0.30 }, scene);
    cictPlane.parent = torso;
    cictPlane.position = new BABYLON.Vector3(0, 0.05, -0.112);
    cictPlane.material = cictDecalMat;

    // Neck & Head
    cyl('cict_neck', 0.09, 0.09, 0.08, 0, 1.30, 0.01, skinMat, false, cictNode);
    const cHead = BABYLON.MeshBuilder.CreateSphere('cict_head', { diameterX: 0.19, diameterY: 0.21, diameterZ: 0.19 }, scene);
    cHead.parent = cictNode;
    cHead.position = new BABYLON.Vector3(0, 1.42, 0.01);
    cHead.material = skinMat;

    const cHair = BABYLON.MeshBuilder.CreateSphere('cict_hair', { diameterX: 0.20, diameterY: 0.15, diameterZ: 0.20 }, scene);
    cHair.parent = cictNode;
    cHair.position = new BABYLON.Vector3(0, 1.48, -0.01);
    cHair.material = hairMat;

    // Arms swinging in stride
    box('cict_arm_l', 0.09, 0.32, 0.09, -0.22, 1.05, 0.10, cictShirtMat, false, cictNode);
    box('cict_hand_l', 0.08, 0.12, 0.05, -0.22, 0.85, 0.16, skinMat, false, cictNode);
    box('cict_arm_r', 0.09, 0.32, 0.09, 0.22, 1.05, -0.08, cictShirtMat, false, cictNode);
    box('cict_hand_r', 0.08, 0.12, 0.05, 0.22, 0.85, -0.12, skinMat, false, cictNode);
    box('cict_binder', 0.02, 0.28, 0.22, 0.24, 0.85, -0.12, paperMat, false, cictNode);
  };
  buildEnteringCICTStudent();

  // ─── 6. Right Side: Plant, Consultation Desk & Periodical Racks (Photo 1) ───
  const buildRightSideFeatures = () => {
    // A. Potted Plant Beside Door Frame (Photo 1)
    const plNode = new BABYLON.TransformNode('potted_plant_node', scene);
    plNode.parent = root;
    const ptX = -8.60;
    const ptZ = 10.85;

    cyl('pot_body', 0.28, 0.22, 0.36, ptX, 0.18, ptZ, whitePlastic, true, plNode, 18);
    cyl('pot_soil', 0.25, 0.25, 0.04, ptX, 0.34, ptZ, plantSoil, false, plNode, 18);

    const numLeaves = 9;
    for (let i = 0; i < numLeaves; i++) {
      const angle = (i * Math.PI * 2) / numLeaves;
      const leafH = 0.38 + (i % 3) * 0.06;
      const leafW = 0.12;
      const lx = ptX + Math.sin(angle) * 0.14;
      const lz = ptZ + Math.cos(angle) * 0.14;
      const ly = 0.48 + (i % 4) * 0.05;

      const lf = box(`plant_leaf_${i}`, leafW, leafH, 0.008, lx, ly, lz, plantLeaf, false, plNode);
      lf.rotation.y = angle;
      lf.rotation.x = 0.35;
    }

    // B. Consultation / Service Desk (Photo 1 behind plant)
    const dkNode = new BABYLON.TransformNode('consult_desk_node', scene);
    dkNode.parent = root;
    const dkX = -9.45;
    const dkZ = 10.95;
    const dkW = 1.20;
    const dkH = 0.74;
    const dkD = 0.50;

    box('consult_base', dkW, dkH, dkD, dkX, dkH / 2, dkZ, woodTrim, true, dkNode);
    box('consult_top',  dkW + 0.04, 0.03, dkD + 0.04, dkX, dkH + 0.015, dkZ, whitePlastic, true, dkNode);
    // Glass privacy riser
    box('consult_glass_riser', dkW - 0.10, 0.30, 0.015, dkX, dkH + 0.18, dkZ + dkD / 2 - 0.02, mat('gl_riser', 0.9, 0.95, 1.0, { alpha: 0.3 }), false, dkNode);

    // C. Multi-Tier Periodical Display Shelves (Facing North, Photo 1)
    const prNode = new BABYLON.TransformNode('rack_periodical_node', scene);
    prNode.parent = root;

    const pX = -9.85;
    const pZ = 11.90;
    const pW = 1.35;
    const pD = 0.40;
    const pH = 1.70;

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
      box(`pr_hdr_bar_${idx}`, pW - 0.04, 0.08, 0.02, pX, yPos, pZ + pD / 2, whitePlastic, false, prNode);
      plane(`pr_hdr_face_${idx}`, pW - 0.04, 0.08, pX, yPos, pZ + pD / 2 + 0.012, Math.PI, hdrMat, prNode);
    };

    // Tier 1: NURSING AND MIDWIFERY
    makeHdr('NURSING AND MIDWIFERY', 'nurse', 1.58);
    box('pr_sh_1', pW - 0.04, 0.02, pD * 0.7, pX, 1.30, pZ, whitePlastic, false, prNode);
    const nurseCovers = [
      mat('nc_1', 0.15, 0.35, 0.75),
      mat('nc_2', 0.85, 0.55, 0.15),
      mat('nc_3', 0.20, 0.65, 0.35),
      mat('nc_4', 0.75, 0.20, 0.25),
    ];
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.18 + k * ((pW - 0.36) / 3);
      box(`pr_nbk_${k}`, 0.20, 0.26, 0.025, bx, 1.44, pZ + 0.08, nurseCovers[k], false, prNode);
    }

    // Tier 2: EDUCATION
    makeHdr('EDUCATION', 'edu', 1.05);
    box('pr_sh_2', pW - 0.04, 0.02, pD * 0.7, pX, 0.78, pZ, whitePlastic, false, prNode);
    const eduCovers = [
      mat('ec_1', 0.22, 0.50, 0.65),
      mat('ec_2', 0.70, 0.25, 0.55),
      mat('ec_3', 0.30, 0.60, 0.25),
      mat('ec_4', 0.85, 0.40, 0.18),
    ];
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.18 + k * ((pW - 0.36) / 3);
      box(`pr_ebk_${k}`, 0.20, 0.24, 0.025, bx, 0.92, pZ + 0.08, eduCovers[k], false, prNode);
    }

    // Tier 3: PSYCHOLOGY
    makeHdr('PSYCHOLOGY', 'psy', 0.52);
    box('pr_sh_3', pW - 0.04, 0.02, pD * 0.7, pX, 0.26, pZ, whitePlastic, false, prNode);
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.18 + k * ((pW - 0.36) / 3);
      box(`pr_pbk_${k}`, 0.20, 0.22, 0.025, bx, 0.38, pZ + 0.08, mat(`pc_${k}`, 0.3 + k * 0.15, 0.4, 0.6 - k * 0.1), false, prNode);
    }

    // D. Right Foreground Magazine Display Rack (Photo 1 Foreground Right)
    const fgNode = new BABYLON.TransformNode('rack_fg_right_node', scene);
    fgNode.parent = root;
    fgNode.position = new BABYLON.Vector3(-10.85, 0, 14.20);
    fgNode.rotation.y = Math.PI / 12;

    const fgW = 0.95;
    const fgH = 1.65;
    const fgD = 0.42;

    box('fg_post_l', 0.04, fgH, 0.04, -fgW / 2 + 0.02, fgH / 2, 0, metalGrey, true, fgNode);
    box('fg_post_r', 0.04, fgH, 0.04,  fgW / 2 - 0.02, fgH / 2, 0, metalGrey, true, fgNode);
    for (let s = 0; s < 4; s++) {
      const sy = 0.32 + s * 0.36;
      const sh = box(`fg_sh_${s}`, fgW - 0.04, 0.02, fgD * 0.75, 0, sy, 0.05, metalGrey, false, fgNode);
      sh.rotation.x = -0.25;
      box(`fg_lip_${s}`, fgW - 0.04, 0.04, 0.015, 0, sy + 0.02, -fgD * 0.30, metalGrey, false, fgNode);
      for (let m = 0; m < 3; m++) {
        const mx = -fgW / 3 + m * (fgW / 3);
        box(`fg_mag_${s}_${m}`, 0.20, 0.25, 0.02, mx, sy + 0.12, -0.05, mat(`fg_m_${s}_${m}`, 0.2 + m * 0.25, 0.5 - s * 0.08, 0.6), false, fgNode);
      }
    }
  };
  buildRightSideFeatures();

  // ─── 7. Ceiling Fan, Troffers & Dark Mahogany Crown Molding (Photo 1) ───────
  const buildCeilingAndMolding = () => {
    // Hallway oscillating ceiling fan with wire cage (Photo 1 center ceiling)
    const fanNode = new BABYLON.TransformNode('fan_hallway_node', scene);
    fanNode.parent = root;
    const fX = -7.70;
    const fZ = 13.50;
    const fY = 2.70;

    cyl('fan_hw_rod',   0.03, 0.03, 0.35, fX, CH - 0.175, fZ, whitePlastic, false, fanNode);
    cyl('fan_hw_motor', 0.18, 0.18, 0.12, fX, fY,          fZ, whitePlastic, false, fanNode);
    // Circular wire safety cage around blades (Photo 1)
    cyl('fan_hw_cage',  0.55, 0.55, 0.08, fX, fY - 0.06,   fZ, mat('fan_cage_hw', 0.92, 0.92, 0.92, { spec: 0.5 }), false, fanNode, 24);
    cyl('fan_hw_hub',   0.08, 0.08, 0.04, fX, fY - 0.06,   fZ, mat('fan_hub_hw', 0.35, 0.35, 0.40), false, fanNode);
    for (let b = 0; b < 3; b++) {
      const blade = box(`fan_hw_bl_${b}`, 0.22, 0.01, 0.06, fX, fY - 0.06, fZ, mat('fan_hw_bl', 0.85, 0.88, 0.90), false, fanNode);
      blade.rotation.y = (b * Math.PI * 2) / 3;
    }

    // Dark mahogany crown molding along all ceiling perimeters (Photo 1)
    // Wall West (X = -11.33, Z: 10.65 -> 18.0)
    box('hw_molding_w', 0.08, 0.12, 7.35, -11.33, CH - 0.06, 14.32, woodTrim);
    // South ceiling beam over entrance portal (Z = 10.65)
    box('hw_molding_s', 6.83, 0.12, 0.08, -7.915, CH - 0.06, 10.65, woodTrim);

    // Recessed Fluorescent Ceiling Troffers (Photo 1)
    const troffers = [
      { x: -6.20, z: 12.00 },
      { x: -9.20, z: 12.00 },
      { x: -6.20, z: 15.00 },
      { x: -9.20, z: 15.00 },
    ];
    troffers.forEach((tc, tIdx) => {
      box(`hw_troffer_bz_${tIdx}`, 0.64, 0.02, 1.24, tc.x, CH - 0.01, tc.z, metalGrey);
      box(`hw_troffer_df_${tIdx}`, 0.56, 0.01, 1.16, tc.x, CH - 0.02, tc.z, trofferLight);
    });
  };
  buildCeilingAndMolding();

  // ─── 8. Interior Features Visible Through Internet Room Glass (Photo 1) ─────
  const buildInternetRoomVisibleInterior = () => {
    const intNode = new BABYLON.TransformNode('internet_interior_visible', scene);
    intNode.parent = root;

    // Workstation carrels with monitors & red chairs visible through door & glass
    const stations = [
      { x: -7.00, z: 8.80 },
      { x: -7.80, z: 8.80 },
      { x: -8.60, z: 8.80 },
      { x: -6.20, z: 7.20 },
      { x: -7.00, z: 7.20 },
      { x: -7.80, z: 7.20 },
    ];

    stations.forEach((st, sIdx) => {
      // Desk
      box(`in_desk_${sIdx}`, 0.72, 0.72, 0.55, st.x, 0.36, st.z, woodTrim, false, intNode);
      // Flat monitor
      box(`in_mon_${sIdx}`, 0.44, 0.30, 0.03, st.x, 0.88, st.z - 0.15, blackSteel, false, intNode);
      box(`in_mon_scr_${sIdx}`, 0.40, 0.26, 0.01, st.x, 0.88, st.z - 0.13, mat(`in_scr_${sIdx}`, 0.15, 0.35, 0.60, { emi: [0.15, 0.35, 0.60] }), false, intNode);
      // Red molded plastic student chair (Photo 1)
      const chX = st.x;
      const chZ = st.z + 0.38;
      box(`in_chair_seat_${sIdx}`, 0.42, 0.04, 0.40, chX, 0.44, chZ, redChairMat, false, intNode);
      box(`in_chair_back_${sIdx}`, 0.40, 0.38, 0.04, chX, 0.65, chZ + 0.18, redChairMat, false, intNode);
      cyl(`in_chair_leg_1_${sIdx}`, 0.02, 0.02, 0.44, chX - 0.16, 0.22, chZ - 0.15, metalGrey, false, intNode);
      cyl(`in_chair_leg_2_${sIdx}`, 0.02, 0.02, 0.44, chX + 0.16, 0.22, chZ - 0.15, metalGrey, false, intNode);
      cyl(`in_chair_leg_3_${sIdx}`, 0.02, 0.02, 0.44, chX - 0.16, 0.22, chZ + 0.15, metalGrey, false, intNode);
      cyl(`in_chair_leg_4_${sIdx}`, 0.02, 0.02, 0.44, chX + 0.16, 0.22, chZ + 0.15, metalGrey, false, intNode);
    });

    // Seated Student Inside Internet Room (Visible through door opening in Photo 1)
    const stNode = new BABYLON.TransformNode('seated_student_inside', scene);
    stNode.parent = intNode;
    stNode.position = new BABYLON.Vector3(-7.00, 0, 8.80 + 0.38);

    const stSkin = mat('in_st_skin', 0.82, 0.65, 0.52);
    box('in_st_torso', 0.34, 0.40, 0.20, 0, 0.64, 0, mat('in_st_white', 0.94, 0.94, 0.96), false, stNode);
    box('in_st_head',  0.18, 0.18, 0.18, 0, 0.94, 0, stSkin, false, stNode);
    box('in_st_hair',  0.19, 0.10, 0.19, 0, 1.02, 0, mat('in_st_hair', 0.1, 0.08, 0.06), false, stNode);
  };
  buildInternetRoomVisibleInterior();

  return root;
}
