/**
 * internetHallway.js — Authentic UB LRC Internet Room Corridor & Lounge Area.
 *
 * Faithfully reproduces user photo (media_1791038013966.png):
 * 1. Two-Tone Chocolate Brown & Golden Mustard Yellow Lounge Furniture:
 *    - L-shaped sectional sofa along left wall with soft rounded corners.
 *    - Base & seat: Deep chocolate brown leather with satin sheen.
 *    - Backrest: Vivid golden mustard yellow leather.
 *    - Bottom trim: Yellow accent piping along base perimeter.
 *    - Matching standalone single armchair / cube seat.
 *    - Low black rectangular glass-top coffee table with black tubular metal frame and lower magazine shelf.
 *    - Seated Nursing Student: Wearing white clinical nursing dress uniform with maroon collar/accents,
 *      white stockings, reading on a mobile tablet/smartphone.
 *
 * 2. Book & Magazine Display Racks:
 *    - Left: 4-tier slanted metal display rack with prominent blue signboard:
 *      "Knowledge Resource Collection" (yellow emblem, yellow "Knowledge", red "Resource", white "Collection").
 *    - Right: 4-tier white powder-coated metal periodical display rack with labeled headers:
 *      • Top tier: "NURSING AND MIDWIFERY" with colorful cover-out medical/nursing textbooks.
 *      • Second tier: "EDUCATION" with cover-out teaching/psychology textbooks.
 *    - Far right wall: Secondary angled magazine display rack.
 *
 * 3. Internet Room Entrance & Signage:
 *    - Aluminum/glass entrance doorway leading into the computer lab.
 *    - Mounted above door: Crimson red acrylic sign "INTERNET ROOM" in bold white capital letters.
 *    - Entering CICT Student: Walking into the room in a black T-shirt with bold white "CICT" lettering
 *      across the back, blue denim jeans, and dark sneakers.
 *
 * 4. Architectural Details & Decor:
 *    - Lush green potted plant in white ceramic pot beside the door frame.
 *    - Hallway oscillating wire-cage ceiling fan.
 *    - Dark mahogany crown molding along all ceiling perimeters.
 *    - Recessed fluorescent light troffers casting clean library lighting.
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
  const brownLeather = mat('brown_leather', 0.22, 0.11, 0.06, { spec: 0.22, power: 32 }); // Deep chocolate brown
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
  const buildTwoToneLoungeArea = () => {
    const loungeNode = new BABYLON.TransformNode('lounge_area_node', scene);
    loungeNode.parent = root;

    // A. Main Sectional Sofa along left glass wall (X = -6.25, Z: 12.60 -> 15.60)
    // Runs 3.0m along wall, facing West towards the hallway
    const sofaX = -6.25;
    const sofaLen = 3.00;
    const sofaZ = 12.60 + sofaLen / 2; // 14.10
    const seatD = 0.85;
    const seatH = 0.42;
    const backH = 0.40;
    const backD = 0.22;

    // Chocolate brown seat base
    box('sofa_main_seat', seatD, seatH, sofaLen, sofaX, seatH / 2, sofaZ, brownLeather, true, loungeNode);

    // Yellow accent trim piping running along bottom base rim
    box('sofa_main_trim_b', seatD + 0.02, 0.04, sofaLen + 0.02, sofaX, 0.04, sofaZ, yellowTrim, false, loungeNode);

    // Golden mustard yellow backrest cushion (against east wall)
    const backX = sofaX + seatD / 2 - backD / 2;
    box('sofa_main_back', backD, backH, sofaLen, backX, seatH + backH / 2, sofaZ, yellowLeather, true, loungeNode);

    // B. Foreground L-Return (extends out towards corridor at Z = 12.60 from X = -6.25 to -7.50)
    const retW = 1.25;
    const retX = sofaX - seatD / 2 - retW / 2 + 0.15;
    const retZ = 12.60;
    box('sofa_ret_seat', retW, seatH, seatD, retX, seatH / 2, retZ, brownLeather, true, loungeNode);
    box('sofa_ret_trim', retW + 0.02, 0.04, seatD + 0.02, retX, 0.04, retZ, yellowTrim, false, loungeNode);
    // Foreground backrest (facing North into hallway)
    box('sofa_ret_back', retW, backH, backD, retX, seatH + backH / 2, retZ - seatD / 2 + backD / 2, yellowLeather, true, loungeNode);

    // Rounded corner transition block
    cyl('sofa_corner_round', seatD * 0.9, seatD * 0.9, seatH, sofaX - 0.15, seatH / 2, 12.60, brownLeather, false, loungeNode, 16);

    // C. Standalone Matching Lounge Armchair / Cube Seat (Photo 1)
    // Located closer to the doorway at X = -6.40, Z = 11.50
    const armX = -6.40;
    const armZ = 11.50;
    const cubeW = 0.75;
    const cubeD = 0.75;
    box('arm_cube_seat', cubeD, seatH, cubeW, armX, seatH / 2, armZ, brownLeather, true, loungeNode);
    box('arm_cube_trim', cubeD + 0.02, 0.04, cubeW + 0.02, armX, 0.04, armZ, yellowTrim, false, loungeNode);
    box('arm_cube_back', backD, backH, cubeW, armX + cubeD / 2 - backD / 2, seatH + backH / 2, armZ, yellowLeather, true, loungeNode);

    // D. Low Black Rectangular Glass-Top Coffee Table (Photo 1)
    // Centered in front of the sofa at X = -7.45, Z = 13.80
    const tblX = -7.45;
    const tblZ = 13.80;
    const tblW = 0.60; // depth along X
    const tblL = 1.10; // width along Z
    const tblH = 0.40;

    // Tinted tempered glass top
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
    // Magazines resting on shelf
    box('coffee_mag_1', 0.22, 0.01, 0.28, tblX - 0.05, 0.155, tblZ - 0.15, mat('mag_c1', 0.85, 0.25, 0.20), false, loungeNode);
    box('coffee_mag_2', 0.20, 0.01, 0.26, tblX + 0.02, 0.155, tblZ + 0.15, mat('mag_c2', 0.20, 0.45, 0.75), false, loungeNode);

    // E. Seated Nursing Student on the Sofa (Photo 1)
    // Seated at X = -6.40, Z = 14.30, facing West into the room (rotY = -Math.PI / 2)
    const sNode = new BABYLON.TransformNode('seated_nurse_lounge', scene);
    sNode.parent = loungeNode;
    sNode.position = new BABYLON.Vector3(-6.40, 0, 14.30);
    sNode.rotation.y = -Math.PI / 2;

    const whiteUniform = mat('nurse_white_uniform', 0.96, 0.96, 0.97, { spec: 0.2 });
    const maroonTrimMat = mat('nurse_maroon_trim',  0.50, 0.08, 0.12);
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
    // Maroon epaulets / collar trim (authentic UB College of Nursing uniform!)
    box('nl_collar', 0.22, 0.04, 0.06, 0, 0.83, 0.08, maroonTrimMat, false, sNode);
    box('nl_ep_l',   0.08, 0.02, 0.12, -0.16, 0.83, 0, maroonTrimMat, false, sNode);
    box('nl_ep_r',   0.08, 0.02, 0.12,  0.16, 0.83, 0, maroonTrimMat, false, sNode);

    // Neck & Head
    cyl('nl_neck', 0.08, 0.08, 0.07, 0, 0.87, 0.02, skinMat, false, sNode);
    const nHead = BABYLON.MeshBuilder.CreateSphere('nl_head', { diameterX: 0.18, diameterY: 0.20, diameterZ: 0.18 }, scene);
    nHead.parent = sNode;
    nHead.position = new BABYLON.Vector3(0, 0.98, 0.03);
    nHead.material = skinMat;
    // Tilted head looking down at tablet
    nHead.rotation.x = 0.28;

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
    // Smartphone / Tablet in hands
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
  // Positioned between sofa and Internet Room door at X = -6.40, Z = 10.30
  const buildKnowledgeResourceRack = () => {
    const rackNode = new BABYLON.TransformNode('rack_knowledge_node', scene);
    rackNode.parent = root;

    const rX = -6.40;
    const rZ = 10.30;
    const rW = 1.05; // along Z (facing West)
    const rD = 0.45;
    const rH = 1.60;

    // Upright steel frames (slanted ladder tier design)
    box('kr_post_l', 0.03, rH, 0.03, rX, rH / 2, rZ - rW / 2 + 0.02, metalGrey, true, rackNode);
    box('kr_post_r', 0.03, rH, 0.03, rX, rH / 2, rZ + rW / 2 - 0.02, metalGrey, true, rackNode);
    box('kr_base_l', rD, 0.03, 0.03, rX - rD / 4, 0.02, rZ - rW / 2 + 0.02, metalGrey, false, rackNode);
    box('kr_base_r', rD, 0.03, 0.03, rX - rD / 4, 0.02, rZ + rW / 2 - 0.02, metalGrey, false, rackNode);

    // 4 Slanted Display Shelves
    const shelfTiers = [0.35, 0.68, 1.00, 1.30];
    shelfTiers.forEach((ty, tIdx) => {
      const sh = box(`kr_shelf_${tIdx}`, rD * 0.75, 0.02, rW - 0.04, rX - 0.05, ty, rZ, metalGrey, false, rackNode);
      sh.rotation.z = -0.22; // Slanted towards the aisle
      // Lip stop
      box(`kr_lip_${tIdx}`, 0.015, 0.04, rW - 0.04, rX - rD * 0.40, ty + 0.02, rZ, metalGrey, false, rackNode);

      // Books displayed cover-out
      const bookColors = [
        mat(`kr_b_${tIdx}_1`, 0.20, 0.45, 0.75),
        mat(`kr_b_${tIdx}_2`, 0.85, 0.25, 0.20),
        mat(`kr_b_${tIdx}_3`, 0.18, 0.55, 0.30),
      ];
      for (let k = 0; k < 3; k++) {
        const bz = rZ - rW / 3 + k * (rW / 3);
        const bk = box(`kr_bk_${tIdx}_${k}`, 0.02, 0.24, 0.18, rX - rD * 0.30, ty + 0.12, bz, bookColors[k], false, rackNode);
        bk.rotation.z = -0.22;
      }
    });

    // Top Prominent Blue Signboard: "Knowledge Resource Collection" (Photo 1)
    const signW = rW - 0.02;
    const signH = 0.28;
    const signY = rH + 0.02;
    box('kr_sign_backing', 0.02, signH, signW, rX, signY, rZ, whitePlastic, false, rackNode);

    const dtKR = new BABYLON.DynamicTexture('dt_kr_sign', { width: 512, height: 256 }, scene, false);
    const kCtx = dtKR.getContext();
    // Solid cobalt blue background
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
    // Gold ribbon tails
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
    // Facing West toward hallway: rotY = -Math.PI / 2
    plane('kr_sign_face', signW, signH, rX - 0.015, signY, rZ, -Math.PI / 2, krMat, rackNode);
  };
  buildKnowledgeResourceRack();

  // ─── 3. "NURSING AND MIDWIFERY" & "EDUCATION" Periodical Racks (Photo 1) ────
  // Positioned to the right of the door at X = -8.80, Z = 10.30, facing North
  const buildPeriodicalRacks = () => {
    const prNode = new BABYLON.TransformNode('rack_periodical_node', scene);
    prNode.parent = root;

    const pX = -8.80;
    const pZ = 10.30;
    const pW = 1.30;
    const pD = 0.40;
    const pH = 1.65;

    // White powder-coated metal frame
    box('pr_post_l', 0.04, pH, 0.04, pX - pW / 2 + 0.02, pH / 2, pZ, whitePlastic, true, prNode);
    box('pr_post_r', 0.04, pH, 0.04, pX + pW / 2 - 0.02, pH / 2, pZ, whitePlastic, true, prNode);
    box('pr_post_b', pW, 0.04, pD, pX, 0.02, pZ, whitePlastic, false, prNode);

    // Tier 1 (Top) Header Bar: "NURSING AND MIDWIFERY" (Photo 1)
    const dtNurse = new BABYLON.DynamicTexture('dt_pr_nurse', { width: 512, height: 64 }, scene, false);
    const nCtx = dtNurse.getContext();
    nCtx.fillStyle = '#ffffff';
    nCtx.fillRect(0, 0, 512, 64);
    nCtx.fillStyle = '#1a4b8c';
    nCtx.font = '900 28px Arial, sans-serif';
    nCtx.textAlign = 'center';
    nCtx.textBaseline = 'middle';
    nCtx.fillText('NURSING AND MIDWIFERY', 256, 32);
    dtNurse.update();
    const nurseHeaderMat = makeUnlitSignMat('pr_nurse_hdr', dtNurse);

    box('pr_hdr_bar_1', pW - 0.04, 0.08, 0.02, pX, 1.58, pZ + pD / 2, whitePlastic, false, prNode);
    // Facing North (+Z): rotY = Math.PI
    plane('pr_hdr_face_1', pW - 0.04, 0.08, pX, 1.58, pZ + pD / 2 + 0.012, Math.PI, nurseHeaderMat, prNode);

    // Tier 1 Slanted Shelf & 4 Medical/Nursing Textbooks
    box('pr_sh_1', pW - 0.04, 0.02, pD * 0.7, pX, 1.30, pZ, whitePlastic, false, prNode);
    const nurseCovers = [
      mat('nc_1', 0.15, 0.35, 0.75), // Medical Surgical Nursing
      mat('nc_2', 0.85, 0.55, 0.15), // Maternal & Child Health
      mat('nc_3', 0.20, 0.65, 0.35), // Pharmacology Guide
      mat('nc_4', 0.75, 0.20, 0.25), // Anatomy & Physiology
    ];
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.18 + k * ((pW - 0.36) / 3);
      box(`pr_nbk_${k}`, 0.20, 0.26, 0.025, bx, 1.44, pZ + 0.08, nurseCovers[k], false, prNode);
    }

    // Tier 2 Header Bar: "EDUCATION" (Photo 1)
    const dtEdu = new BABYLON.DynamicTexture('dt_pr_edu', { width: 512, height: 64 }, scene, false);
    const eCtx = dtEdu.getContext();
    eCtx.fillStyle = '#ffffff';
    eCtx.fillRect(0, 0, 512, 64);
    eCtx.fillStyle = '#1a4b8c';
    eCtx.font = '900 32px Arial, sans-serif';
    eCtx.textAlign = 'center';
    eCtx.textBaseline = 'middle';
    eCtx.fillText('EDUCATION', 256, 32);
    dtEdu.update();
    const eduHeaderMat = makeUnlitSignMat('pr_edu_hdr', dtEdu);

    box('pr_hdr_bar_2', pW - 0.04, 0.08, 0.02, pX, 1.05, pZ + pD / 2, whitePlastic, false, prNode);
    plane('pr_hdr_face_2', pW - 0.04, 0.08, pX, 1.05, pZ + pD / 2 + 0.012, Math.PI, eduHeaderMat, prNode);

    // Tier 2 Slanted Shelf & 4 Education Textbooks
    box('pr_sh_2', pW - 0.04, 0.02, pD * 0.7, pX, 0.78, pZ, whitePlastic, false, prNode);
    const eduCovers = [
      mat('ec_1', 0.22, 0.50, 0.65), // Educational Psychology
      mat('ec_2', 0.70, 0.25, 0.55), // Teaching Methods
      mat('ec_3', 0.30, 0.60, 0.25), // Curriculum Development
      mat('ec_4', 0.85, 0.40, 0.18), // Child Development
    ];
    for (let k = 0; k < 4; k++) {
      const bx = pX - pW / 2 + 0.18 + k * ((pW - 0.36) / 3);
      box(`pr_ebk_${k}`, 0.20, 0.24, 0.025, bx, 0.92, pZ + 0.08, eduCovers[k], false, prNode);
    }

    // Tier 3 & 4 Lower Shelves for Periodicals
    box('pr_sh_3', pW - 0.04, 0.02, pD * 0.7, pX, 0.42, pZ, whitePlastic, false, prNode);
    box('pr_sh_4', pW - 0.04, 0.02, pD * 0.7, pX, 0.10, pZ, whitePlastic, false, prNode);

    // Secondary Angled Display Rack along Right Wall (Photo 1 right foreground)
    const aNode = new BABYLON.TransformNode('rack_angled_node', scene);
    aNode.parent = root;
    aNode.position = new BABYLON.Vector3(-10.75, 0, 12.00);
    aNode.rotation.y = Math.PI / 6;
    box('ar_frame', 0.85, 1.55, 0.38, 0, 1.55 / 2, 0, whitePlastic, true, aNode);
    for (let s = 0; s < 4; s++) {
      box(`ar_shelf_${s}`, 0.78, 0.02, 0.32, 0, 0.30 + s * 0.35, 0.04, metalGrey, false, aNode);
      box(`ar_mag_${s}`, 0.22, 0.22, 0.02, -0.20, 0.42 + s * 0.35, 0.12, mat(`ar_m_${s}`, 0.4 + s * 0.1, 0.2, 0.5), false, aNode);
      box(`ar_mag2_${s}`, 0.22, 0.22, 0.02, 0.20, 0.42 + s * 0.35, 0.12, mat(`ar_m2_${s}`, 0.2, 0.5, 0.3 + s * 0.1), false, aNode);
    }
  };
  buildPeriodicalRacks();

  // ─── 4. Potted Plant Beside Door Frame (Photo 1) ───────────────────────────
  const buildPottedPlant = () => {
    const plNode = new BABYLON.TransformNode('potted_plant_node', scene);
    plNode.parent = root;
    const ptX = -7.85;
    const ptZ = 9.35;

    // White ceramic pot
    cyl('pot_body', 0.28, 0.22, 0.36, ptX, 0.18, ptZ, whitePlastic, true, plNode, 18);
    // Dark potting soil
    cyl('pot_soil', 0.25, 0.25, 0.04, ptX, 0.34, ptZ, plantSoil, false, plNode, 18);

    // Multi-layered lush green tropical leaves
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
      lf.rotation.x = 0.35; // natural arch outward
    }
  };
  buildPottedPlant();

  // ─── 5. "INTERNET ROOM" Door Sign & Aluminum Portal (Photo 1) ──────────────
  const buildInternetRoomDoor = () => {
    const doorMidX = -6.80;
    const doorZ    = 9.00;
    const signY    = 2.58;
    const signW    = 0.90;
    const signH    = 0.18;
    const signD    = 0.015;

    // Crimson Red Acrylic Signboard directly above the door opening
    box('door_sign_base', signW, signH, signD, doorMidX, signY, doorZ, mat('red_acrylic', 0.78, 0.10, 0.16));

    const dtDoor = new BABYLON.DynamicTexture('dt_door_internet', { width: 512, height: 128 }, scene, false);
    const dCtx = dtDoor.getContext();
    // Crimson red background
    dCtx.fillStyle = '#c41828';
    dCtx.fillRect(0, 0, 512, 128);

    // Thin white border
    dCtx.lineWidth = 6;
    dCtx.strokeStyle = '#ffffff';
    dCtx.strokeRect(6, 6, 500, 116);

    // Text: "INTERNET ROOM"
    dCtx.fillStyle = '#ffffff';
    dCtx.font = '900 52px "Arial Black", Arial, sans-serif';
    dCtx.textAlign = 'center';
    dCtx.textBaseline = 'middle';
    dCtx.fillText('INTERNET ROOM', 256, 64);
    dtDoor.update();

    const doorSignMat = makeUnlitSignMat('door_sign', dtDoor);
    // North face (facing hallway): rotY = Math.PI
    plane('door_sign_front', signW - 0.01, signH - 0.01, doorMidX, signY, doorZ + signD / 2 + 0.002, Math.PI, doorSignMat);
    // South face (facing room interior): rotY = 0
    plane('door_sign_back',  signW - 0.01, signH - 0.01, doorMidX, signY, doorZ - signD / 2 - 0.002, 0,       doorSignMat);

    // Aluminum sliding door leaf slid open to the left (matching Photo 1!)
    const doorLeafW = 1.15;
    const doorLeafH = 2.45;
    const slidDoorX = doorMidX + 0.55; // Slid open position
    const glassDoorMat = mat('glass_sliding', 0.90, 0.95, 1.00, { alpha: 0.20, spec: 0.8 });
    const alumMat = mat('alum_frame', 0.82, 0.84, 0.86, { spec: 0.6 });

    // Glass panel
    box('sliding_glass_leaf', doorLeafW, doorLeafH, 0.02, slidDoorX, doorLeafH / 2, doorZ + 0.02, glassDoorMat);
    // Aluminum frame around leaf
    box('sliding_frame_t', doorLeafW, 0.04, 0.03, slidDoorX, doorLeafH - 0.02, doorZ + 0.02, alumMat);
    box('sliding_frame_b', doorLeafW, 0.08, 0.03, slidDoorX, 0.04, doorZ + 0.02, alumMat);
    box('sliding_frame_l', 0.04, doorLeafH, 0.03, slidDoorX - doorLeafW / 2 + 0.02, doorLeafH / 2, doorZ + 0.02, alumMat);
    box('sliding_frame_r', 0.04, doorLeafH, 0.03, slidDoorX + doorLeafW / 2 - 0.02, doorLeafH / 2, doorZ + 0.02, alumMat);
    // Stainless steel pull handle
    cyl('sliding_handle', 0.025, 0.025, 0.40, slidDoorX - doorLeafW / 2 + 0.08, 1.10, doorZ + 0.04, alumMat);
  };
  buildInternetRoomDoor();

  // ─── 6. Entering CICT Student (Walking into Internet Room, Photo 1) ─────────
  const buildEnteringCICTStudent = () => {
    // Walking toward door at X = -6.65, Z = 9.70, facing South (rotY = 0)
    const cictNode = new BABYLON.TransformNode('cict_student_node', scene);
    cictNode.parent = root;
    cictNode.position = new BABYLON.Vector3(-6.65, 0, 9.70);
    cictNode.rotation.y = 0; // Walking South into the room

    const cictShirtMat = mat('cict_black_shirt', 0.10, 0.10, 0.11);
    const jeanMat      = mat('cict_jeans',       0.16, 0.22, 0.36, { spec: 0.15 });
    const shoeMat      = mat('cict_shoes',       0.18, 0.14, 0.12);
    const skinMat      = mat('cict_skin',        0.82, 0.65, 0.52);
    const hairMat      = mat('cict_hair',        0.08, 0.06, 0.05);

    // Walking stride legs (one leg forward, one leg back)
    // Left leg swinging forward (towards South +Z locally)
    box('cict_thigh_l', 0.12, 0.42, 0.12, -0.09, 0.62, 0.10, jeanMat, false, cictNode);
    box('cict_shin_l',  0.11, 0.42, 0.11, -0.09, 0.22, 0.16, jeanMat, false, cictNode);
    box('cict_shoe_l',  0.12, 0.07, 0.20, -0.09, 0.035, 0.22, shoeMat, false, cictNode);

    // Right leg trailing back
    box('cict_thigh_r', 0.12, 0.42, 0.12,  0.09, 0.62, -0.08, jeanMat, false, cictNode);
    box('cict_shin_r',  0.11, 0.42, 0.11,  0.09, 0.22, -0.14, jeanMat, false, cictNode);
    box('cict_shoe_r',  0.12, 0.07, 0.20,  0.09, 0.035, -0.16, shoeMat, false, cictNode);

    // Torso in black T-shirt
    const torso = box('cict_torso', 0.38, 0.46, 0.22, 0, 1.05, 0, cictShirtMat, false, cictNode);

    // Back Graphic: Bold white "CICT" lettering across upper back (Photo 1 prominent feature!)
    const dtCICT = new BABYLON.DynamicTexture('dt_cict_back', { width: 512, height: 256 }, scene, false);
    const cCtx = dtCICT.getContext();
    cCtx.fillStyle = '#101011';
    cCtx.fillRect(0, 0, 512, 256);

    // Small Gold UB torch crest
    cCtx.fillStyle = '#ffd700';
    cCtx.beginPath();
    cCtx.arc(256, 50, 18, 0, Math.PI * 2);
    cCtx.fill();

    // Bold White collegiate text: "CICT"
    cCtx.fillStyle = '#ffffff';
    cCtx.font = '900 110px "Arial Black", Arial, sans-serif';
    cCtx.textAlign = 'center';
    cCtx.textBaseline = 'middle';
    cCtx.fillText('CICT', 256, 140);
    dtCICT.update();

    const cictDecalMat = makeUnlitSignMat('cict_back_decal', dtCICT);
    // Back of shirt faces North (+Z) in world space, which is local -Z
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

    // Short dark hair
    const cHair = BABYLON.MeshBuilder.CreateSphere('cict_hair', { diameterX: 0.20, diameterY: 0.15, diameterZ: 0.20 }, scene);
    cHair.parent = cictNode;
    cHair.position = new BABYLON.Vector3(0, 1.48, -0.01);
    cHair.material = hairMat;

    // Arms swinging in stride
    // Left arm forward
    box('cict_arm_l', 0.09, 0.32, 0.09, -0.22, 1.05, 0.10, cictShirtMat, false, cictNode);
    box('cict_hand_l', 0.08, 0.12, 0.05, -0.22, 0.85, 0.16, skinMat, false, cictNode);
    // Right arm trailing back, carrying student notebook/document
    box('cict_arm_r', 0.09, 0.32, 0.09, 0.22, 1.05, -0.08, cictShirtMat, false, cictNode);
    box('cict_hand_r', 0.08, 0.12, 0.05, 0.22, 0.85, -0.12, skinMat, false, cictNode);
    box('cict_binder', 0.02, 0.28, 0.22, 0.24, 0.85, -0.12, paperMat, false, cictNode);
  };
  buildEnteringCICTStudent();

  // ─── 7. Ceiling Fan, Troffers & Dark Mahogany Crown Molding (Photo 1) ───────
  const buildCeilingAndMolding = () => {
    // Hallway oscillating ceiling fan (Photo 1 center ceiling)
    const fanNode = new BABYLON.TransformNode('fan_hallway_node', scene);
    fanNode.parent = root;
    const fX = -7.60;
    const fZ = 12.80;
    const fY = 2.70;

    cyl('fan_hw_rod',   0.03, 0.03, 0.35, fX, CH - 0.175, fZ, whitePlastic, false, fanNode);
    cyl('fan_hw_motor', 0.18, 0.18, 0.12, fX, fY,          fZ, whitePlastic, false, fanNode);
    cyl('fan_hw_cage',  0.52, 0.52, 0.06, fX, fY - 0.06,   fZ, mat('fan_cage_hw', 0.92, 0.92, 0.92, { spec: 0.5 }), false, fanNode, 24);
    cyl('fan_hw_hub',   0.08, 0.08, 0.04, fX, fY - 0.06,   fZ, mat('fan_hub_hw', 0.35, 0.35, 0.40), false, fanNode);
    for (let b = 0; b < 3; b++) {
      const blade = box(`fan_hw_bl_${b}`, 0.20, 0.01, 0.06, fX, fY - 0.06, fZ, mat('fan_hw_bl', 0.85, 0.88, 0.90), false, fanNode);
      blade.rotation.y = (b * Math.PI * 2) / 3;
    }

    // Dark mahogany crown molding along all ceiling perimeters (Photo 1)
    // Wall East (X = -6.93, Z: 9.0 -> 16.0)
    box('hw_molding_e', 0.08, 0.12, 7.00, -6.93, CH - 0.06, 12.50, woodTrim);
    // Wall West (X = -11.33, Z: 9.0 -> 16.0)
    box('hw_molding_w', 0.08, 0.12, 7.00, -11.33, CH - 0.06, 12.50, woodTrim);
    // South ceiling beam over entrance portal
    box('hw_molding_s', 4.40, 0.12, 0.08, -9.13, CH - 0.06, 9.00, woodTrim);

    // Recessed Fluorescent Ceiling Troffers (Photo 1)
    const troffers = [
      { x: -7.50, z: 10.80 },
      { x: -9.50, z: 10.80 },
      { x: -7.50, z: 14.50 },
      { x: -9.50, z: 14.50 },
    ];
    troffers.forEach((tc, tIdx) => {
      box(`hw_troffer_bz_${tIdx}`, 0.64, 0.02, 1.24, tc.x, CH - 0.01, tc.z, metalGrey);
      box(`hw_troffer_df_${tIdx}`, 0.56, 0.01, 1.16, tc.x, CH - 0.02, tc.z, trofferLight);
    });
  };
  buildCeilingAndMolding();

  return root;
}
