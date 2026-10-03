/**
 * referenceSection.js — Authentic UB LRC Undergraduate Theses & General References Section.
 *
 * Faithfully reproduces BOTH reference photos:
 * 1. Photo 2 (media_1791036947900.png):
 *    - Central walking aisle looking South at X = 10.80.
 *    - Left & right tall battleship-gray slotted angle metal bookshelves with red shelf lip edge trims.
 *    - Mounted on front vertical upright of left shelf: Laminated placard "THIS SECTION FOLLOWS OPEN SHELF SYSTEM".
 *    - Suspended overhead sign: "GENERAL REFERENCES" with red collegiate border and gold pinstripe.
 *    - Oscillating ceiling fan mounted directly above the sign.
 *    - Far south end of aisle: Study table with 2 seated students (green & maroon polo shirts) on maroon chairs.
 *
 * 2. Photo 3 (media_1791036951990.png):
 *    - Foreground study table at X = 5.40, Z = 11.50 with 2 seated nursing students:
 *      • Student 1: Peach/pink polo shirt with white back panel and collegiate lettering
 *        "COLLEGE OF NURSING AND MIDWIFERY / UNIVERSITY OF BATANGAS", dark hair bun with white claw clip.
 *      • Student 2: Black & peach/pink polo shirt with "COLLEGE OF NURSING / FOUNDED 1946".
 *      • Laptops with glowing research catalog, spiral notebook, water flask, textbooks, maroon monobloc chairs.
 *    - Mahogany enclosure counter (H = 1.15m) with return along X = 1.20.
 *    - Tabletop acrylic tent signs: "REGISTRATION FOR BORROWING BOOKS HERE" and "PLEASE RETURN BOOKS HERE".
 *    - Inner consultation desk with seated student reading a thesis.
 *    - South back wall (Z = 5.20): Wall-to-wall tall dark mahogany bookcases packed with maroon hardbound theses
 *      with twin gold foil spine bands and call number tags.
 *    - White ductless split AC unit (22°C LED) with conduit running down to floor.
 *    - Structural pillar at X = 8.60, Z = 11.50 with official "OBSERVE SILENCE" plaque and guidelines advisory notice.
 *    - Suspended overhead sign: "THESES (Undergraduate)" with ceiling fan, safely clear of the pillar.
 *
 * All signboards and placards use unlit emissive materials with backFaceCulling = false to prevent
 * culling or lighting bugs from any camera view.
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

  // Fail-safe unlit material for DynamicTextures: 100% bright, double-sided, immune to darkness/culling
  const makeUnlitSignMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_unlit_' + name, scene);
    m.diffuseTexture = dt;
    m.emissiveTexture = dt;
    m.emissiveColor = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  const woodMahogany  = mat('wood_mahogany',  0.40, 0.18, 0.09, { spec: 0.28, power: 40 });
  const woodDark      = mat('wood_dark',      0.26, 0.11, 0.05, { spec: 0.20, power: 28 });
  const woodTable     = mat('wood_table',     0.70, 0.38, 0.18, { spec: 0.25, power: 36 }); // warm golden oak/teak
  const woodTrim      = mat('wood_trim',      0.30, 0.13, 0.06, { spec: 0.18, power: 32 }); // crown molding
  const maroonChair   = mat('maroon_chair',   0.45, 0.07, 0.11, { spec: 0.35, power: 44 }); // UB burgundy monobloc
  const metalGrey     = mat('metal_grey',     0.46, 0.47, 0.49, { spec: 0.40, power: 48 });
  const shelfLipRed   = mat('shelf_lip_red',  0.86, 0.12, 0.14, { spec: 0.35, power: 32 }); // vivid red shelf trims
  const whitePlaster  = mat('white_plaster',  0.95, 0.95, 0.93, { emi: [0.20, 0.20, 0.19] });
  const whitePlastic  = mat('white_plastic',  0.92, 0.92, 0.90, { spec: 0.40, power: 32 });
  const blackMat      = mat('black',          0.08, 0.08, 0.09, { spec: 0.30, power: 32 });
  const thesisMaroon  = mat('thesis_maroon',  0.38, 0.05, 0.08, { spec: 0.30, power: 36 }); // uniform burgundy hardbound
  const goldFoil      = mat('gold_foil',      0.88, 0.72, 0.22, { spec: 0.90, power: 64, emi: [0.15, 0.12, 0.03] });
  const paperMat      = mat('paper',          0.96, 0.95, 0.92, { emi: [0.12, 0.12, 0.11] });
  const trofferLight  = mat('troffer_light',  1.00, 0.98, 0.92, { emi: [0.95, 0.95, 0.90] });
  const screenGlow    = mat('screen_glow',    0.15, 0.25, 0.40, { emi: [0.20, 0.32, 0.50], spec: 0.6 });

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

  // ── Monobloc Chair Builder (Authentic UB Burgundy/Maroon) ───────────────────
  const createMonoblocChair = (name, cx, cz, rotY, par = root) => {
    const c = new BABYLON.TransformNode('chair_' + name, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(cx, 0, cz);
    c.rotation.y = rotY;

    const seatH = 0.44;
    // Ergonomic molded seat
    box(`${name}_seat`, 0.44, 0.035, 0.42, 0, seatH, 0, maroonChair, true, c);
    // Contoured backrest with subtle backward recline & center oval cutout slot
    const back = box(`${name}_back`, 0.44, 0.42, 0.03, 0, seatH + 0.22, 0.19, maroonChair, true, c);
    back.rotation.x = -0.12;
    // Backrest ventilation slot (dark recessed bar)
    box(`${name}_slot`, 0.22, 0.08, 0.035, 0, seatH + 0.22, 0.19, blackMat, false, c);

    // 4 molded plastic legs
    const lH = seatH - 0.02;
    cyl(`${name}_l1`, 0.025, 0.02, lH, -0.18, lH / 2, -0.16, maroonChair, true, c);
    cyl(`${name}_l2`, 0.025, 0.02, lH,  0.18, lH / 2, -0.16, maroonChair, true, c);
    cyl(`${name}_l3`, 0.025, 0.02, lH, -0.18, lH / 2,  0.16, maroonChair, true, c);
    cyl(`${name}_l4`, 0.025, 0.02, lH,  0.18, lH / 2,  0.16, maroonChair, true, c);
    return c;
  };

  // ── Procedural Seated Student Model ─────────────────────────────────────────
  const createSeatedStudent = (name, x, z, rotY, shirtMat, backDecalMat = null, hasBunClip = false, par = root) => {
    const sNode = new BABYLON.TransformNode('stud_' + name, scene);
    sNode.parent = par;
    sNode.position = new BABYLON.Vector3(x, 0, z);
    sNode.rotation.y = rotY;

    const jeanMat = mat('jean_' + name, 0.14, 0.20, 0.35, { spec: 0.1 });
    const shoeMat = mat('shoe_' + name, 0.08, 0.08, 0.09);
    const skinMat = mat('skin_' + name, 0.82, 0.65, 0.52);
    const hairMat = mat('hair_' + name, 0.08, 0.06, 0.05);

    // Thighs seated on chair (Y = 0.44)
    box(`${name}_thigh_l`, 0.12, 0.10, 0.36, -0.09, 0.42, 0.12, jeanMat, false, sNode);
    box(`${name}_thigh_r`, 0.12, 0.10, 0.36,  0.09, 0.42, 0.12, jeanMat, false, sNode);

    // Shins down to floor
    box(`${name}_shin_l`, 0.10, 0.38, 0.10, -0.09, 0.19, 0.28, jeanMat, false, sNode);
    box(`${name}_shin_r`, 0.10, 0.38, 0.10,  0.09, 0.19, 0.28, jeanMat, false, sNode);

    // Shoes on floor
    box(`${name}_shoe_l`, 0.11, 0.07, 0.18, -0.09, 0.035, 0.32, shoeMat, false, sNode);
    box(`${name}_shoe_r`, 0.11, 0.07, 0.18,  0.09, 0.035, 0.32, shoeMat, false, sNode);

    // Torso / Polo shirt
    const torso = box(`${name}_torso`, 0.36, 0.42, 0.22, 0, 0.66, 0, shirtMat, false, sNode);

    // Back decal / graphic (facing local -Z)
    if (backDecalMat) {
      const decalPlane = BABYLON.MeshBuilder.CreatePlane(`${name}_decal`, { width: 0.34, height: 0.38 }, scene);
      decalPlane.parent = torso;
      decalPlane.position = new BABYLON.Vector3(0, 0, -0.112);
      decalPlane.material = backDecalMat;
    }

    // Neck
    cyl(`${name}_neck`, 0.09, 0.09, 0.08, 0, 0.89, 0.01, skinMat, false, sNode);

    // Head
    const head = BABYLON.MeshBuilder.CreateSphere(`${name}_head`, { diameterX: 0.19, diameterY: 0.21, diameterZ: 0.19 }, scene);
    head.parent = sNode;
    head.position = new BABYLON.Vector3(0, 1.01, 0.01);
    head.material = skinMat;

    // Dark hair
    const hair = BABYLON.MeshBuilder.CreateSphere(`${name}_hair`, { diameterX: 0.20, diameterY: 0.16, diameterZ: 0.20 }, scene);
    hair.parent = sNode;
    hair.position = new BABYLON.Vector3(0, 1.07, -0.01);
    hair.material = hairMat;

    if (hasBunClip) {
      // Hair bun
      const bun = BABYLON.MeshBuilder.CreateSphere(`${name}_bun`, { diameter: 0.11 }, scene);
      bun.parent = sNode;
      bun.position = new BABYLON.Vector3(0, 1.08, -0.10);
      bun.material = hairMat;

      // White hair claw clip
      const clipMat = mat('clip_' + name, 0.95, 0.95, 0.95, { spec: 0.6 });
      box(`${name}_clip`, 0.07, 0.05, 0.035, 0, 1.08, -0.145, clipMat, false, sNode);
    }

    // Arms resting on desk
    box(`${name}_arm_l`, 0.09, 0.09, 0.32, -0.21, 0.68, 0.14, shirtMat, false, sNode);
    box(`${name}_arm_r`, 0.09, 0.09, 0.32,  0.21, 0.68, 0.14, shirtMat, false, sNode);

    box(`${name}_hand_l`, 0.08, 0.04, 0.12, -0.16, 0.74, 0.30, skinMat, false, sNode);
    box(`${name}_hand_r`, 0.08, 0.04, 0.12,  0.16, 0.74, 0.30, skinMat, false, sNode);

    return sNode;
  };

  // ── Section Hitbox & Quest Registration ─────────────────────────────────────
  const sectionTrigger = BABYLON.MeshBuilder.CreateBox('section_ref_trigger', {
    width: 14.0, height: 2.8, depth: 11.0
  }, scene);
  sectionTrigger.parent = root;
  sectionTrigger.position = new BABYLON.Vector3(7.0, 1.4, 10.0);
  sectionTrigger.isVisible = false;
  sectionTrigger.checkCollisions = false;
  sectionTrigger.metadata = {
    type: 'section',
    id: 'section_reference',
    label: 'Undergraduate Theses & Reference Section',
  };

  // ─── 1. The Thesis Wall (South Wall Z = 5.20, X: 0.90 -> 8.50) ──────────────
  const buildThesisWall = () => {
    const wallZ = 5.20;
    const startX = 0.90;
    const endX   = 8.50;
    const wallW  = endX - startX; // 7.60m
    const wallH  = CH;

    // South interior room wall with crisp plaster finish
    box('thesis_back_wall', wallW, wallH, 0.15, startX + wallW / 2, wallH / 2, wallZ - 0.075, whitePlaster, true);

    // Dark wood crown molding along the top of the wall (Y = 2.92m)
    box('thesis_wall_cornice', wallW + 0.05, 0.12, 0.08, startX + wallW / 2, wallH - 0.06, wallZ + 0.02, woodTrim);
    // Dark wood baseboard along floor (Y = 0.06m)
    box('thesis_wall_baseboard', wallW + 0.05, 0.12, 0.04, startX + wallW / 2, 0.06, wallZ + 0.02, woodTrim);

    // 4 Wide Connected Dark Mahogany Bookcase Bays
    const numBays = 4;
    const bayW = wallW / numBays; // 1.90m
    const caseH = 2.25;
    const caseD = 0.36;

    for (let b = 0; b < numBays; b++) {
      const bx = startX + b * bayW + bayW / 2;
      const bNode = new BABYLON.TransformNode(`thesis_bay_${b}`, scene);
      bNode.parent = root;

      // Outer frame
      box(`bay_back_${b}`, bayW - 0.02, caseH, 0.02, bx, caseH / 2, wallZ + 0.01, woodDark, false, bNode);
      box(`bay_top_${b}`, bayW, 0.04, caseD, bx, caseH - 0.02, wallZ + caseD / 2, woodMahogany, false, bNode);
      box(`bay_bot_${b}`, bayW, 0.06, caseD, bx, 0.03, wallZ + caseD / 2, woodDark, false, bNode);
      box(`bay_left_${b}`, 0.04, caseH, caseD, bx - bayW / 2 + 0.02, caseH / 2, wallZ + caseD / 2, woodDark, true, bNode);
      box(`bay_right_${b}`, 0.04, caseH, caseD, bx + bayW / 2 - 0.02, caseH / 2, wallZ + caseD / 2, woodDark, true, bNode);

      // Center vertical partition
      box(`bay_mid_${b}`, 0.03, caseH, caseD - 0.02, bx, caseH / 2, wallZ + caseD / 2, woodDark, false, bNode);

      // 4 Internal Horizontal Shelves per bay
      const shelfY = [0.46, 0.92, 1.38, 1.84];
      shelfY.forEach((sy, sIdx) => {
        box(`shelf_l_${b}_${sIdx}`, bayW / 2 - 0.04, 0.025, caseD - 0.02, bx - bayW / 4, sy, wallZ + caseD / 2, woodDark, true, bNode);
        box(`shelf_r_${b}_${sIdx}`, bayW / 2 - 0.04, 0.025, caseD - 0.02, bx + bayW / 4, sy, wallZ + caseD / 2, woodDark, true, bNode);

        // Pack each half-shelf with uniform thick dark maroon hardbound theses
        const packHalf = (subX, isLeft) => {
          const numBooks = 15;
          const halfSpan = bayW / 2 - 0.08;
          const bookThick = halfSpan / numBooks;
          const bkZ = wallZ + caseD / 2;

          for (let k = 0; k < numBooks; k++) {
            const kx = subX - halfSpan / 2 + k * bookThick + bookThick / 2;
            const bkH = 0.32 + ((k * 3) % 4) * 0.008; // 32cm tall hardcover thesis volume
            const bkD = caseD - 0.06;

            // Deep maroon/burgundy hardcover binding
            box(`th_bk_${b}_${sIdx}_${isLeft ? 'l' : 'r'}_${k}`, bookThick * 0.92, bkH, bkD, kx, sy + bkH / 2 + 0.012, bkZ, thesisMaroon, false, bNode);

            // Two gold foil embossed spine bands (facing North toward room)
            const spineZ = bkZ + bkD / 2 + 0.001;
            box(`th_gold1_${b}_${sIdx}_${isLeft ? 'l' : 'r'}_${k}`, bookThick * 0.90, 0.012, 0.003, kx, sy + bkH * 0.82, spineZ, goldFoil, false, bNode);
            box(`th_gold2_${b}_${sIdx}_${isLeft ? 'l' : 'r'}_${k}`, bookThick * 0.90, 0.012, 0.003, kx, sy + bkH * 0.18, spineZ, goldFoil, false, bNode);
            // White call-number tag
            box(`th_tag_${b}_${sIdx}_${isLeft ? 'l' : 'r'}_${k}`, bookThick * 0.80, 0.04, 0.003, kx, sy + bkH * 0.32, spineZ, paperMat, false, bNode);
          }
        };

        packHalf(bx - bayW / 4, true);
        packHalf(bx + bayW / 4, false);
      });
    }

    // Ductless Split Air Conditioner (AC Unit mounted upper-left on back wall, Photo 3)
    const acX = 2.40;
    const acY = 2.52;
    const acW = 1.15;
    const acH = 0.34;
    const acD = 0.24;

    box('split_ac_unit', acW, acH, acD, acX, acY, wallZ + acD / 2, whitePlastic, true);
    box('ac_louver_grid', acW * 0.88, acH * 0.40, 0.01, acX, acY + 0.06, wallZ + acD + 0.005, mat('ac_louver', 0.80, 0.82, 0.84));
    box('ac_flap', acW * 0.86, 0.015, 0.04, acX, acY - acH / 2 + 0.03, wallZ + acD - 0.02, mat('ac_flap_mat', 0.88, 0.90, 0.92));
    // Green LED digital temperature readout (22°C)
    box('ac_display', 0.06, 0.03, 0.01, acX + 0.38, acY - 0.05, wallZ + acD + 0.005, mat('ac_temp_led', 0.1, 0.9, 0.2, { emi: [0.1, 0.9, 0.2] }));
    // Insulated black drainage conduit pipe running down to baseboard
    cyl('ac_pipe_down', 0.04, 0.04, acY - 0.15, acX - acW / 2 - 0.04, (acY - 0.15) / 2, wallZ + 0.05, mat('ac_pipe', 0.25, 0.25, 0.26));
  };
  buildThesisWall();

  // ─── 2. Large Tall Mahogany Enclosure Counter (Z = 9.80, H = 1.15m) ────────
  const buildEnclosureCounter = () => {
    const counterH = 1.15; // Chest-high wooden divider
    const counterD = 0.38;
    const mainStartX = 1.20;
    const mainEndX   = 8.20;
    const mainW = mainEndX - mainStartX; // 7.00m
    const mainZ = 9.80;

    const counterNode = new BABYLON.TransformNode('thesis_counter_node', scene);
    counterNode.parent = root;

    // A. Main Horizontal Counter Wall across X: 1.20 -> 8.20 at Z = 9.80
    box('main_counter_body', mainW, counterH - 0.05, counterD - 0.04, mainStartX + mainW / 2, (counterH - 0.05) / 2, mainZ, woodMahogany, true, counterNode);
    box('main_counter_top', mainW + 0.06, 0.04, counterD + 0.04, mainStartX + mainW / 2, counterH - 0.02, mainZ, woodMahogany, true, counterNode);
    box('main_counter_kick', mainW, 0.12, counterD - 0.06, mainStartX + mainW / 2, 0.06, mainZ, woodDark, false, counterNode);

    // B. Left Return Counter (Foreground-left in Photo 3, X = 1.20, Z: 5.60 -> 10.40)
    const returnLen = 10.40 - 5.60; // 4.80m
    const returnZ = 5.60 + returnLen / 2;
    box('return_counter_body', counterD - 0.04, counterH - 0.05, returnLen, mainStartX, (counterH - 0.05) / 2, returnZ, woodMahogany, true, counterNode);
    box('return_counter_top', counterD + 0.04, 0.04, returnLen + 0.04, mainStartX, counterH - 0.02, returnZ, woodMahogany, true, counterNode);
    box('return_counter_kick', counterD - 0.06, 0.12, returnLen, mainStartX, 0.06, returnZ, woodDark, false, counterNode);

    // C. Tabletop Acrylic Tent Sign 1: "REGISTRATION FOR BORROWING BOOKS HERE"
    const sign1X = 6.40;
    const tentH = 0.18;
    const tentW = 0.42;
    const tentSign1 = box('tent_reg_wedge', tentW, tentH, 0.16, sign1X, counterH + tentH / 2, mainZ, whitePlastic, false, counterNode);

    const dtReg = new BABYLON.DynamicTexture('dt_tent_reg', { width: 512, height: 256 }, scene, false);
    const rCtx = dtReg.getContext();
    rCtx.fillStyle = '#ffffff';
    rCtx.fillRect(0, 0, 512, 256);
    rCtx.fillStyle = '#7a1827';
    rCtx.fillRect(0, 0, 512, 44);
    rCtx.fillStyle = '#ffffff';
    rCtx.font = 'bold 22px Arial, sans-serif';
    rCtx.textAlign = 'center';
    rCtx.fillText('UNIVERSITY OF BATANGAS - LRC', 256, 30);

    rCtx.fillStyle = '#7a1827';
    rCtx.font = 'bold 30px Arial, sans-serif';
    rCtx.fillText('REGISTRATION FOR', 256, 105);
    rCtx.fillText('BORROWING BOOKS HERE', 256, 148);

    rCtx.fillStyle = '#333333';
    rCtx.font = 'italic 20px Arial, sans-serif';
    rCtx.fillText('Surrender Student ID & Sign Logbook', 256, 205);
    dtReg.update();

    const tentRegMat = makeUnlitSignMat('tent_reg', dtReg);
    plane('tent_reg_face_n', tentW, tentH, 0, 0, 0.082, Math.PI, tentRegMat, tentSign1);

    // D. Tabletop Acrylic Tent Sign 2: "PLEASE RETURN BOOKS HERE"
    const sign2X = 5.00;
    const tentSign2 = box('tent_ret_wedge', tentW, tentH, 0.16, sign2X, counterH + tentH / 2, mainZ, whitePlastic, false, counterNode);

    const dtRet = new BABYLON.DynamicTexture('dt_tent_ret', { width: 512, height: 256 }, scene, false);
    const retCtx = dtRet.getContext();
    retCtx.fillStyle = '#ffffff';
    retCtx.fillRect(0, 0, 512, 256);
    retCtx.fillStyle = '#7a1827';
    retCtx.fillRect(0, 0, 512, 44);
    retCtx.fillStyle = '#ffffff';
    retCtx.font = 'bold 22px Arial, sans-serif';
    retCtx.textAlign = 'center';
    retCtx.fillText('UNIVERSITY OF BATANGAS - LRC', 256, 30);

    retCtx.fillStyle = '#7a1827';
    retCtx.font = 'bold 34px Arial, sans-serif';
    retCtx.fillText('PLEASE RETURN', 256, 110);
    retCtx.fillText('BOOKS HERE', 256, 155);

    retCtx.fillStyle = '#333333';
    retCtx.font = 'italic 20px Arial, sans-serif';
    retCtx.fillText('Do not re-shelve used materials', 256, 205);
    dtRet.update();

    const tentRetMat = makeUnlitSignMat('tent_ret', dtRet);
    plane('tent_ret_face_n', tentW, tentH, 0, 0, 0.082, Math.PI, tentRetMat, tentSign2);

    // Tabletop Book Return Stacks on Counter
    const rColors = [
      mat('ret_b1', 0.16, 0.28, 0.58),
      mat('ret_b2', 0.58, 0.16, 0.14),
      mat('ret_b3', 0.22, 0.50, 0.26),
    ];
    rColors.forEach((c, idx) => {
      box(`ret_bk_${idx}`, 0.22, 0.038, 0.28, sign2X - 1.2, counterH + 0.02 + idx * 0.04, mainZ, c, false, counterNode);
    });

    // Sign-in Consultation Log Binder
    box('consult_logbook', 0.28, 0.025, 0.36, sign1X + 0.8, counterH + 0.015, mainZ, mat('logbook', 0.18, 0.18, 0.20), false, counterNode);

    // E. Inner Study & Consultation Area (Behind counter at Z = 7.60, Photo 3)
    const inDeskX = 3.60;
    const inDeskZ = 7.60;
    box('inner_desk_top', 1.80, 0.04, 0.80, inDeskX, 0.72, inDeskZ, woodTable, true, counterNode);
    cyl('in_leg_1', 0.04, 0.04, 0.70, inDeskX - 0.82, 0.35, inDeskZ - 0.34, metalGrey, false, counterNode);
    cyl('in_leg_2', 0.04, 0.04, 0.70, inDeskX + 0.82, 0.35, inDeskZ - 0.34, metalGrey, false, counterNode);
    cyl('in_leg_3', 0.04, 0.04, 0.70, inDeskX - 0.82, 0.35, inDeskZ + 0.34, metalGrey, false, counterNode);
    cyl('in_leg_4', 0.04, 0.04, 0.70, inDeskX + 0.82, 0.35, inDeskZ + 0.34, metalGrey, false, counterNode);

    // Open hardcover thesis book on inner desk
    box('in_open_thesis_l', 0.20, 0.015, 0.28, inDeskX - 0.10, 0.75, inDeskZ, paperMat, false, counterNode);
    box('in_open_thesis_r', 0.20, 0.015, 0.28, inDeskX + 0.10, 0.75, inDeskZ, paperMat, false, counterNode);
    // Student seated behind counter reading thesis (Photo 3)
    createMonoblocChair('chair_inner_stud', inDeskX, inDeskZ + 0.55, 0, counterNode);
    createSeatedStudent('inner_reader', inDeskX, inDeskZ + 0.45, 0, mat('stud_blue', 0.10, 0.18, 0.38), null, false, counterNode);
  };
  buildEnclosureCounter();

  // ─── 3. Foreground Nursing Students Study Table (Photo 3) ──────────────────
  const buildStudyAreaForeground = () => {
    const tX = 5.40;
    const tZ = 11.50;
    const tW = 2.40;
    const tD = 0.90;
    const tH = 0.74;

    const tNode = new BABYLON.TransformNode('main_study_table_node', scene);
    tNode.parent = root;

    // Warm golden-brown wooden top (matching Photo 3)
    box('study_t1_top', tW, 0.04, tD, tX, tH - 0.02, tZ, woodTable, true, tNode);

    // Sturdy dark metal tubular legs with floor pads
    const legX = tW / 2 - 0.06;
    const legZ = tD / 2 - 0.06;
    const legH = tH - 0.04;
    cyl('study_leg_1', 0.045, 0.045, legH, tX - legX, legH / 2, tZ - legZ, metalGrey, true, tNode);
    cyl('study_leg_2', 0.045, 0.045, legH, tX + legX, legH / 2, tZ - legZ, metalGrey, true, tNode);
    cyl('study_leg_3', 0.045, 0.045, legH, tX - legX, legH / 2, tZ + legZ, metalGrey, true, tNode);
    cyl('study_leg_4', 0.045, 0.045, legH, tX + legX, legH / 2, tZ + legZ, metalGrey, true, tNode);

    // 2 South Monobloc Chairs for seated students (facing South into desk, rotY = Math.PI)
    createMonoblocChair('chair_nurse_1', tX - 0.45, tZ + 0.65, Math.PI, tNode);
    createMonoblocChair('chair_nurse_2', tX + 0.45, tZ + 0.65, Math.PI, tNode);

    // 2 North Monobloc Chairs tucked under opposite side
    createMonoblocChair('chair_opp_1', tX - 0.45, tZ - 0.65, 0, tNode);
    createMonoblocChair('chair_opp_2', tX + 0.45, tZ - 0.65, 0, tNode);

    // ── Student 1 Back Uniform Texture: Peach/Pink with white panel & navy lettering ──
    const dtNurse1 = new BABYLON.DynamicTexture('dt_nurse_back_1', { width: 512, height: 512 }, scene, false);
    const n1Ctx = dtNurse1.getContext();
    n1Ctx.fillStyle = '#e89580'; // Peach/pink polo
    n1Ctx.fillRect(0, 0, 512, 512);

    // White center vertical back panel
    n1Ctx.fillStyle = '#ffffff';
    n1Ctx.fillRect(128, 0, 256, 512);

    // UB Circular Gold Crest
    n1Ctx.fillStyle = '#c49a18';
    n1Ctx.beginPath();
    n1Ctx.arc(256, 120, 48, 0, Math.PI * 2);
    n1Ctx.fill();
    n1Ctx.fillStyle = '#7a1827';
    n1Ctx.beginPath();
    n1Ctx.arc(256, 120, 38, 0, Math.PI * 2);
    n1Ctx.fill();

    // Collegiate navy text
    n1Ctx.fillStyle = '#112244';
    n1Ctx.textAlign = 'center';
    n1Ctx.font = 'bold 22px Arial, sans-serif';
    n1Ctx.fillText('UNIVERSITY OF BATANGAS', 256, 210);

    n1Ctx.font = '900 28px Arial, sans-serif';
    n1Ctx.fillText('COLLEGE OF NURSING', 256, 260);
    n1Ctx.fillText('AND MIDWIFERY', 256, 298);

    n1Ctx.font = 'italic 18px Arial, sans-serif';
    n1Ctx.fillText('Semper Fidelis • 1946', 256, 350);
    dtNurse1.update();
    const nurse1Mat = makeUnlitSignMat('nurse_back_1', dtNurse1);

    // ── Student 2 Back Uniform Texture: Black & Peach/Pink with College of Nursing ──
    const dtNurse2 = new BABYLON.DynamicTexture('dt_nurse_back_2', { width: 512, height: 512 }, scene, false);
    const n2Ctx = dtNurse2.getContext();
    n2Ctx.fillStyle = '#1c1c1e'; // Black polo
    n2Ctx.fillRect(0, 0, 512, 512);

    // Peach side panel accents
    n2Ctx.fillStyle = '#e89580';
    n2Ctx.fillRect(0, 0, 70, 512);
    n2Ctx.fillRect(442, 0, 70, 512);

    // Crest & White/Gold text
    n2Ctx.fillStyle = '#c49a18';
    n2Ctx.beginPath();
    n2Ctx.arc(256, 130, 44, 0, Math.PI * 2);
    n2Ctx.fill();

    n2Ctx.fillStyle = '#ffffff';
    n2Ctx.textAlign = 'center';
    n2Ctx.font = '900 32px Arial, sans-serif';
    n2Ctx.fillText('COLLEGE OF NURSING', 256, 230);

    n2Ctx.fillStyle = '#c49a18';
    n2Ctx.font = 'bold 24px Arial, sans-serif';
    n2Ctx.fillText('FOUNDED 1946', 256, 280);

    n2Ctx.fillStyle = '#e0e0e0';
    n2Ctx.font = 'italic 18px Arial, sans-serif';
    n2Ctx.fillText('University of Batangas', 256, 340);
    dtNurse2.update();
    const nurse2Mat = makeUnlitSignMat('nurse_back_2', dtNurse2);

    // Spawn 2 Seated Nursing Students (Facing South into desk, rotY = Math.PI)
    createSeatedStudent('nurse_1', tX - 0.45, tZ + 0.65, Math.PI, mat('nurse_pink', 0.91, 0.58, 0.50), nurse1Mat, true, tNode);
    createSeatedStudent('nurse_2', tX + 0.45, tZ + 0.65, Math.PI, mat('nurse_black', 0.11, 0.11, 0.12), nurse2Mat, true, tNode);

    // ── Detailed Student Study Equipment on Table (Photo 3) ──
    // Open laptop with glowing research catalog screen
    const lapX = tX - 0.35;
    const lapZ = tZ + 0.08;
    box('laptop_base', 0.32, 0.015, 0.24, lapX, tH + 0.008, lapZ, blackMat, false, tNode);
    const lapScreen = box('laptop_screen_lid', 0.32, 0.22, 0.012, lapX, tH + 0.11, lapZ - 0.11, blackMat, false, tNode);
    lapScreen.rotation.x = 0.24;
    const lapDisplay = BABYLON.MeshBuilder.CreatePlane('laptop_display_glow', { width: 0.30, height: 0.20 }, scene);
    lapDisplay.parent = lapScreen;
    lapDisplay.position = new BABYLON.Vector3(0, 0, 0.007);
    lapDisplay.material = screenGlow;

    // White Wireless Earphones case
    cyl('earphones_case', 0.05, 0.05, 0.025, lapX + 0.22, tH + 0.013, lapZ + 0.05, whitePlastic, false, tNode);
    // Smartphone
    box('smartphone', 0.075, 0.008, 0.15, lapX + 0.32, tH + 0.005, lapZ - 0.08, blackMat, false, tNode);

    // Spiral notebook with metal coil binding
    const nbX = tX + 0.42;
    const nbZ = tZ + 0.05;
    box('spiral_notebook', 0.24, 0.012, 0.32, nbX, tH + 0.006, nbZ, paperMat, false, tNode);
    cyl('notebook_coil', 0.012, 0.012, 0.32, nbX - 0.12, tH + 0.012, nbZ, metalGrey, false, tNode);

    // Pens & highlighter
    box('pen_blue', 0.01, 0.01, 0.14, nbX + 0.18, tH + 0.005, nbZ - 0.05, mat('pen_b', 0.12, 0.35, 0.85), false, tNode);
    box('highlighter_yel', 0.015, 0.012, 0.12, nbX + 0.20, tH + 0.006, nbZ + 0.08, mat('hi_y', 0.95, 0.88, 0.15, { emi: [0.3, 0.3, 0.05] }), false, tNode);

    // Stainless steel water flask
    cyl('water_flask', 0.07, 0.07, 0.22, tX + 0.85, tH + 0.11, tZ - 0.15, mat('flask', 0.82, 0.84, 0.86, { spec: 0.8 }), false, tNode);

    // Stack of reference textbooks
    box('tbk_1', 0.22, 0.045, 0.28, tX - 0.85, tH + 0.023, tZ, mat('tbk_maroon', 0.50, 0.10, 0.12), false, tNode);
    box('tbk_2', 0.20, 0.040, 0.26, tX - 0.85, tH + 0.065, tZ, mat('tbk_blue', 0.15, 0.30, 0.60), false, tNode);
  };
  buildStudyAreaForeground();

  // ─── 4. Structural Column with "OBSERVE SILENCE" (Photo 3) ─────────────────
  const buildSilenceColumn = () => {
    const colX = 8.60;
    const colZ = 11.50;
    const colW = 0.50;

    // Square white plaster column from floor to ceiling
    box('silence_pillar', colW, CH, colW, colX, CH / 2, colZ, whitePlaster, true);

    // Dark wood crown molding & baseboard wrapping pillar
    box('pillar_cornice', colW + 0.06, 0.12, colW + 0.06, colX, CH - 0.06, colZ, woodTrim);
    box('pillar_baseboard', colW + 0.04, 0.12, colW + 0.04, colX, 0.06, colZ, woodTrim);

    // Official "OBSERVE SILENCE" Plaque on North face (facing entrance, Z = 11.75)
    const plaqueW = 0.44;
    const plaqueH = 0.28;
    const plaqueY = 1.75;
    const faceZ = colZ + colW / 2 + 0.008;

    box('plaque_silence_base', plaqueW, plaqueH, 0.015, colX, plaqueY, faceZ, whitePlastic);

    const dtSilence = new BABYLON.DynamicTexture('dt_silence_plaque_main', { width: 512, height: 320 }, scene, false);
    const sCtx = dtSilence.getContext();
    sCtx.fillStyle = '#ffffff';
    sCtx.fillRect(0, 0, 512, 320);

    // Bold collegiate double border
    sCtx.lineWidth = 12;
    sCtx.strokeStyle = '#111111';
    sCtx.strokeRect(6, 6, 500, 308);
    sCtx.lineWidth = 3;
    sCtx.strokeRect(16, 16, 480, 288);

    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillStyle = '#111111';
    sCtx.font = '900 56px "Arial Black", Arial, sans-serif';
    sCtx.fillText('OBSERVE', 256, 95);
    sCtx.fillText('SILENCE', 256, 165);

    sCtx.fillStyle = '#7a1827';
    sCtx.font = 'bold 24px Arial, sans-serif';
    sCtx.fillText('LIBRARY STUDY AREA', 256, 240);
    dtSilence.update();

    const silenceMat = makeUnlitSignMat('silence_plaque', dtSilence);
    // North face: rotation.y = Math.PI points normal toward +Z (unmirrored text looking South)
    plane('silence_face_mesh', plaqueW - 0.01, plaqueH - 0.01, colX, plaqueY, faceZ + 0.009, Math.PI, silenceMat);

    // Official "LIBRARY GUIDELINES" Student Advisory Sheet Pinned Below Plaque
    const sheetW = plaqueW;
    const sheetH = 0.40;
    const sheetY = 1.35;
    const sheetZ = colZ + colW / 2 + 0.006;

    box('sheet_advisory_base', sheetW, sheetH, 0.01, colX, sheetY, sheetZ, paperMat);

    const dtSheet = new BABYLON.DynamicTexture('dt_sheet_notice', { width: 512, height: 512 }, scene, false);
    const shCtx = dtSheet.getContext();
    shCtx.fillStyle = '#ffffff';
    shCtx.fillRect(0, 0, 512, 512);

    // Blue collegiate header
    shCtx.fillStyle = '#1a4b8c';
    shCtx.fillRect(10, 10, 492, 64);
    shCtx.fillStyle = '#ffffff';
    shCtx.font = 'bold 28px Arial, sans-serif';
    shCtx.textAlign = 'center';
    shCtx.fillText('LIBRARY GUIDELINES', 256, 52);

    shCtx.textAlign = 'left';
    shCtx.fillStyle = '#222222';
    shCtx.font = 'bold 22px Arial, sans-serif';
    shCtx.fillText('• Quiet study & research area', 40, 120);
    shCtx.fillText('• Silence mobile devices', 40, 175);
    shCtx.fillText('• Do not re-shelve used books', 40, 230);
    shCtx.fillText('• Present ID to borrow theses', 40, 285);
    shCtx.fillText('• Strictly no food or drinks', 40, 340);

    shCtx.fillStyle = '#7a1827';
    shCtx.font = 'bold 22px Arial, sans-serif';
    shCtx.textAlign = 'center';
    shCtx.fillText('Learning Resource Center', 256, 430);
    dtSheet.update();

    const sheetMat = makeUnlitSignMat('sheet_notice', dtSheet);
    plane('sheet_face_mesh', sheetW - 0.01, sheetH - 0.01, colX, sheetY, sheetZ + 0.007, Math.PI, sheetMat);
  };
  buildSilenceColumn();

  // ─── 5. Suspended Sign: "THESES (Undergraduate)" (Photo 3) ───────────────────
  const buildSuspendedThesesSign = () => {
    // Positioned safely to the west of the pillar (X = 7.30, Z = 11.50) with zero overlap
    const signX = 7.30;
    const signZ = 11.50;
    const signY = 2.45;
    const width = 1.50;
    const height = 0.42;
    const signD = 0.035;

    box('theses_main_board', width, height, signD, signX, signY, signZ, whitePlaster);

    const dtTheses = new BABYLON.DynamicTexture('dt_sign_theses_main', { width: 1024, height: 256 }, scene, false);
    const thCtx = dtTheses.getContext();
    thCtx.fillStyle = '#ffffff';
    thCtx.fillRect(0, 0, 1024, 256);

    // Maroon outer border & gold pinstripe
    thCtx.lineWidth = 14;
    thCtx.strokeStyle = '#7a1827';
    thCtx.strokeRect(7, 7, 1010, 242);
    thCtx.lineWidth = 4;
    thCtx.strokeStyle = '#c49a18';
    thCtx.strokeRect(18, 18, 988, 220);

    thCtx.textAlign = 'center';
    thCtx.textBaseline = 'middle';
    thCtx.fillStyle = '#7a1827';
    thCtx.font = '900 76px "Arial Black", Arial, sans-serif';
    thCtx.fillText('THESES', 512, 95);

    thCtx.font = 'bold 44px Arial, sans-serif';
    thCtx.fillStyle = '#9c1c30';
    thCtx.fillText('(Undergraduate)', 512, 175);
    dtTheses.update();

    const thesesSignMat = makeUnlitSignMat('theses_main_sign', dtTheses);
    // North face (facing entrance)
    plane('theses_front', width - 0.01, height - 0.01, signX, signY, signZ + signD / 2 + 0.003, Math.PI, thesesSignMat);
    // South face (facing room interior)
    plane('theses_back',  width - 0.01, height - 0.01, signX, signY, signZ - signD / 2 - 0.003, 0,       thesesSignMat);

    // Steel suspension rods reaching ceiling (Y = CH)
    const rodH = CH - (signY + height / 2);
    const rodY = signY + height / 2 + rodH / 2;
    cyl('theses_rod_l', 0.015, 0.015, rodH, signX - width * 0.38, rodY, signZ, metalGrey);
    cyl('theses_rod_r', 0.015, 0.015, rodH, signX + width * 0.38, rodY, signZ, metalGrey);

    // Oscillating ceiling fan next to Theses sign (Photo 3)
    const fanNode = new BABYLON.TransformNode('fan_theses', scene);
    fanNode.parent = root;
    const fX = signX;
    const fZ = 10.50;
    const fY = 2.65;
    cyl('fan_th_rod',   0.03, 0.03, 0.35, fX, CH - 0.175, fZ, whitePlastic, false, fanNode);
    cyl('fan_th_motor', 0.18, 0.18, 0.12, fX, fY,          fZ, whitePlastic, false, fanNode);
    cyl('fan_th_cage',  0.52, 0.52, 0.06, fX, fY - 0.06,   fZ, mat('fan_cage_th', 0.92, 0.92, 0.92, { spec: 0.5 }), false, fanNode, 24);
    cyl('fan_th_hub',   0.08, 0.08, 0.04, fX, fY - 0.06,   fZ, mat('fan_hub_th', 0.35, 0.35, 0.40), false, fanNode);
    for (let b = 0; b < 3; b++) {
      const blade = box(`fan_th_bl_${b}`, 0.20, 0.01, 0.06, fX, fY - 0.06, fZ, mat('fan_th_bl', 0.85, 0.88, 0.90), false, fanNode);
      blade.rotation.y = (b * Math.PI * 2) / 3;
    }
  };
  buildSuspendedThesesSign();

  // ─── 6. General References Stacks & Aisle (Photo 2) ─────────────────────────
  const buildGeneralReferencesStacks = () => {
    const stacksNode = new BABYLON.TransformNode('gen_ref_stacks_node', scene);
    stacksNode.parent = root;

    const aisleX = 10.80; // Central walking aisle
    const shelfLen = 4.80;
    const zStart = 6.80;
    const zEnd   = 11.60;
    const shelfH = 2.20;
    const shelfD = 0.50;
    const numBays = 3;
    const bayLen = shelfLen / numBays; // 1.60m per bay

    // Catalog shelf IDs for Left and Right Stacks
    const leftShelfIds  = ['shelf_1_12', 'shelf_1_8', 'shelf_1_4']; // South to North
    const rightShelfIds = ['shelf_2_12', 'shelf_2_8', 'shelf_2_4']; // South to North

    // ── Reusable Metal Bookshelf Builder (matching Photo 2 industrial slotted steel) ──
    const buildMetalShelf = (name, shelfX, isLeftStack) => {
      const sRoot = new BABYLON.TransformNode(name, scene);
      sRoot.parent = stacksNode;

      // 4 Corner Angle-Iron Uprights + 2 Intermediate Uprights along Z
      const zPosts = [zStart, zStart + bayLen, zStart + 2 * bayLen, zEnd];
      zPosts.forEach((zp, pIdx) => {
        // Left upright post
        box(`${name}_post_l_${pIdx}`, 0.04, shelfH, 0.04, shelfX - shelfD / 2 + 0.02, shelfH / 2, zp, metalGrey, true, sRoot);
        // Right upright post
        box(`${name}_post_r_${pIdx}`, 0.04, shelfH, 0.04, shelfX + shelfD / 2 - 0.02, shelfH / 2, zp, metalGrey, true, sRoot);
      });

      // 5 Horizontal Sheet Metal Shelf Planks + Vivid Red Shelf Lip Edge Trims (Photo 2)
      const shelfLevels = [0.38, 0.78, 1.18, 1.58, 1.98];
      shelfLevels.forEach((sy, sIdx) => {
        // Continuous steel shelf plank
        box(`${name}_plank_${sIdx}`, shelfD, 0.03, shelfLen, shelfX, sy, zStart + shelfLen / 2, metalGrey, true, sRoot);

        // Vivid Red Lip Edge Trim facing the aisle (Photo 2 prominent feature!)
        const lipX = isLeftStack ? (shelfX + shelfD / 2 + 0.008) : (shelfX - shelfD / 2 - 0.008);
        box(`${name}_lip_${sIdx}`, 0.015, 0.035, shelfLen, lipX, sy + 0.015, zStart + shelfLen / 2, shelfLipRed, false, sRoot);
      });

      // Populate Each Bay with Reference Books & Attach Interactive Triggers
      const bayShelfIds = isLeftStack ? leftShelfIds : rightShelfIds;
      const spineColors = [
        mat(`${name}_sp_r`, 0.62, 0.15, 0.18),
        mat(`${name}_sp_b`, 0.15, 0.28, 0.58),
        mat(`${name}_sp_g`, 0.18, 0.48, 0.25),
        mat(`${name}_sp_y`, 0.75, 0.58, 0.15),
        mat(`${name}_sp_k`, 0.18, 0.18, 0.20),
        mat(`${name}_sp_m`, 0.48, 0.12, 0.22),
      ];

      for (let bay = 0; bay < numBays; bay++) {
        const bzMid = zStart + bay * bayLen + bayLen / 2;
        const shelfId = bayShelfIds[bay];
        const info = SHELF_INFO[shelfId] || null;

        // Books on all 5 shelf levels in this bay
        shelfLevels.forEach((sy, sIdx) => {
          const numBooks = 14;
          const bookThick = (bayLen - 0.08) / numBooks;

          for (let b = 0; b < numBooks; b++) {
            const bkZ = zStart + bay * bayLen + 0.04 + b * bookThick + bookThick / 2;
            const bkH = 0.28 + ((b * 3 + sIdx) % 5) * 0.015;
            const bkD = shelfD - 0.08;
            const cMat = spineColors[(b + sIdx * 2 + bay) % spineColors.length];

            const bMesh = box(`${name}_bk_${bay}_${sIdx}_${b}`, bkD, bkH, bookThick * 0.92, shelfX, sy + bkH / 2 + 0.015, bkZ, cMat, false, sRoot);
            bMesh.isPickable = Boolean(info);

            // White Dewey call-number spine label facing the aisle
            const tagX = isLeftStack ? (shelfX + bkD / 2 + 0.002) : (shelfX - bkD / 2 - 0.002);
            box(`${name}_tag_${bay}_${sIdx}_${b}`, 0.004, 0.04, bookThick * 0.75, tagX, sy + bkH * 0.28, bkZ, paperMat, false, sRoot);
          }
        });

        // Attach Interactive Bookshelf Metadata & Trigger Box in Aisle
        if (info) {
          const trigX = isLeftStack ? (shelfX + 0.55) : (shelfX - 0.55);
          const trigger = BABYLON.MeshBuilder.CreateBox(`trigger_${shelfId}`, {
            width: 1.20, height: 2.20, depth: bayLen - 0.10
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

    // Build Left Metal Bookshelf Stack (X = 9.80) & Right Metal Bookshelf Stack (X = 11.80)
    buildMetalShelf('gen_ref_left',  9.80, true);
    buildMetalShelf('gen_ref_right', 11.80, false);

    // ── Laminated Placard: "THIS SECTION FOLLOWS OPEN SHELF SYSTEM" (Photo 2) ──
    // Mounted on the front vertical upright post of the left shelf (X = 9.80, Z = 11.62)
    const placardW = 0.38;
    const placardH = 0.50;
    const placardY = 1.50;
    const placardZ = zEnd + 0.022;

    box('placard_open_shelf_base', placardW, placardH, 0.008, 9.80, placardY, placardZ, whitePlastic, false, stacksNode);

    const dtOpenShelf = new BABYLON.DynamicTexture('dt_open_shelf', { width: 512, height: 640 }, scene, false);
    const osCtx = dtOpenShelf.getContext();
    osCtx.fillStyle = '#ffffff';
    osCtx.fillRect(0, 0, 512, 640);

    // Outer laminated card border
    osCtx.lineWidth = 8;
    osCtx.strokeStyle = '#2b2b2b';
    osCtx.strokeRect(8, 8, 496, 624);

    // Inner maroon border
    osCtx.lineWidth = 2;
    osCtx.strokeStyle = '#7a1827';
    osCtx.strokeRect(18, 18, 476, 604);

    // Top maroon header bar
    osCtx.fillStyle = '#7a1827';
    osCtx.fillRect(18, 18, 476, 52);
    osCtx.fillStyle = '#ffffff';
    osCtx.font = 'bold 20px Arial, sans-serif';
    osCtx.textAlign = 'center';
    osCtx.fillText('UNIVERSITY OF BATANGAS - LRC', 256, 50);

    // "THIS SECTION FOLLOWS"
    osCtx.fillStyle = '#222222';
    osCtx.font = 'bold 24px Arial, sans-serif';
    osCtx.fillText('THIS SECTION FOLLOWS', 256, 110);

    // Large Highlight Box: "OPEN SHELF SYSTEM"
    osCtx.fillStyle = '#fff4e6';
    osCtx.fillRect(36, 130, 440, 110);
    osCtx.lineWidth = 4;
    osCtx.strokeStyle = '#d96b27';
    osCtx.strokeRect(36, 130, 440, 110);

    osCtx.fillStyle = '#b83214';
    osCtx.font = '900 42px "Arial Black", Arial, sans-serif';
    osCtx.fillText('OPEN', 256, 175);
    osCtx.fillText('SHELF SYSTEM', 256, 222);

    // Bookshelf Graphic Illustration (Photo 2)
    osCtx.fillStyle = '#707070';
    osCtx.fillRect(120, 260, 272, 8); // top
    osCtx.fillRect(120, 340, 272, 8); // mid
    osCtx.fillRect(120, 420, 272, 8); // bot
    osCtx.fillRect(116, 260, 8, 168); // left post
    osCtx.fillRect(388, 260, 8, 168); // right post
    osCtx.fillStyle = '#c42028';
    osCtx.fillRect(120, 266, 272, 4);
    osCtx.fillRect(120, 346, 272, 4);
    osCtx.fillRect(120, 426, 272, 4);

    const bookColors = ['#9e1f25', '#24528c', '#1b7340', '#d48817', '#63327a', '#8a2b1f', '#2f4f4f'];
    let curBx = 132;
    for (let i = 0; i < 9; i++) {
      const bw = 16 + (i % 3) * 6;
      const bh = 54 + (i % 4) * 4;
      osCtx.fillStyle = bookColors[i % bookColors.length];
      osCtx.fillRect(curBx, 340 - bh, bw, bh);
      osCtx.fillStyle = '#ffd700';
      osCtx.fillRect(curBx + 2, 340 - bh + 12, bw - 4, 6);
      curBx += bw + 3;
    }
    curBx = 132;
    for (let i = 0; i < 9; i++) {
      const bw = 18 + (i % 2) * 5;
      const bh = 56 + ((i * 2) % 5) * 3;
      osCtx.fillStyle = bookColors[(i + 3) % bookColors.length];
      osCtx.fillRect(curBx, 420 - bh, bw, bh);
      osCtx.fillStyle = '#ffffff';
      osCtx.fillRect(curBx + 2, 420 - bh + 14, bw - 4, 5);
      curBx += bw + 3;
    }

    // Guidance instructions
    osCtx.textAlign = 'left';
    osCtx.fillStyle = '#222222';
    osCtx.font = 'bold 18px Arial, sans-serif';
    osCtx.fillText('✔ Browse materials freely on shelves', 50, 470);
    osCtx.fillText('✖ DO NOT re-shelve books after use', 50, 505);
    osCtx.fillText('✔ Leave books on tables or return carts', 50, 540);
    osCtx.fillText('✔ Handle all library materials with care', 50, 575);

    osCtx.textAlign = 'center';
    osCtx.fillStyle = '#7a1827';
    osCtx.font = 'italic 16px Arial, sans-serif';
    osCtx.fillText('Thank you for keeping our library organized.', 256, 612);
    dtOpenShelf.update();

    const openShelfMat = makeUnlitSignMat('open_shelf', dtOpenShelf);
    plane('placard_open_shelf_face', placardW - 0.01, placardH - 0.01, 9.80, placardY, placardZ + 0.005, Math.PI, openShelfMat, stacksNode);

    // North Endcap Shelf Materials (Top shelf has reference binders, Photo 2)
    box('endcap_top_binders', 0.44, 0.28, 0.08, 9.80, 2.12, zEnd - 0.04, mat('binder_brown', 0.28, 0.18, 0.12), false, stacksNode);
    box('endcap_top_binders_r', 0.44, 0.28, 0.08, 11.80, 2.12, zEnd - 0.04, mat('binder_dark', 0.18, 0.20, 0.25), false, stacksNode);
  };
  buildGeneralReferencesStacks();

  // ─── 7. Suspended Overhead Sign: "GENERAL REFERENCES" (Photo 2) ─────────────
  const buildGeneralReferencesOverhead = () => {
    const aisleX = 10.80; // Centered right over the aisle
    const signZ  = 11.60;
    const signY  = 2.45;
    const width  = 1.90;
    const height = 0.42;
    const signD  = 0.035;

    box('gen_ref_main_board', width, height, signD, aisleX, signY, signZ, whitePlaster);

    const dtGenRef = new BABYLON.DynamicTexture('dt_sign_gen_ref_main', { width: 1024, height: 256 }, scene, false);
    const grCtx = dtGenRef.getContext();
    grCtx.fillStyle = '#ffffff';
    grCtx.fillRect(0, 0, 1024, 256);

    // Red outer border & gold pinstripe
    grCtx.lineWidth = 14;
    grCtx.strokeStyle = '#a31c2c';
    grCtx.strokeRect(7, 7, 1010, 242);
    grCtx.lineWidth = 4;
    grCtx.strokeStyle = '#c49a18';
    grCtx.strokeRect(18, 18, 988, 220);

    // Text: "GENERAL REFERENCES" (bold red capital letters matching Photo 2)
    grCtx.textAlign = 'center';
    grCtx.textBaseline = 'middle';
    grCtx.fillStyle = '#a31c2c';
    grCtx.font = '900 80px "Arial Black", Arial, sans-serif';
    grCtx.fillText('GENERAL REFERENCES', 512, 128);
    dtGenRef.update();

    const genRefSignMat = makeUnlitSignMat('gen_ref_main_sign', dtGenRef);
    plane('gen_ref_front', width - 0.01, height - 0.01, aisleX, signY, signZ + signD / 2 + 0.003, Math.PI, genRefSignMat);
    plane('gen_ref_back',  width - 0.01, height - 0.01, aisleX, signY, signZ - signD / 2 - 0.003, 0,       genRefSignMat);

    // Suspension steel rods reaching ceiling
    const rodH = CH - (signY + height / 2);
    const rodY = signY + height / 2 + rodH / 2;
    cyl('gen_ref_rod_l', 0.015, 0.015, rodH, aisleX - width * 0.38, rodY, signZ, metalGrey);
    cyl('gen_ref_rod_r', 0.015, 0.015, rodH, aisleX + width * 0.38, rodY, signZ, metalGrey);

    // Oscillating Ceiling Fan directly above General References Sign (Photo 2)
    const fanNode = new BABYLON.TransformNode('fan_gen_ref', scene);
    fanNode.parent = root;
    const fZ = 11.00;
    const fY = 2.70;
    cyl('fan_gr_rod',   0.03, 0.03, 0.35, aisleX, CH - 0.175, fZ, whitePlastic, false, fanNode);
    cyl('fan_gr_motor', 0.18, 0.18, 0.12, aisleX, fY,          fZ, whitePlastic, false, fanNode);
    cyl('fan_gr_cage',  0.52, 0.52, 0.06, aisleX, fY - 0.06,   fZ, mat('fan_cage_gr', 0.92, 0.92, 0.92, { spec: 0.5 }), false, fanNode, 24);
    cyl('fan_gr_hub',   0.08, 0.08, 0.04, aisleX, fY - 0.06,   fZ, mat('fan_hub_gr', 0.35, 0.35, 0.40), false, fanNode);
    for (let b = 0; b < 3; b++) {
      const blade = box(`fan_gr_bl_${b}`, 0.20, 0.01, 0.06, aisleX, fY - 0.06, fZ, mat('fan_gr_bl', 0.85, 0.88, 0.90), false, fanNode);
      blade.rotation.y = (b * Math.PI * 2) / 3;
    }
  };
  buildGeneralReferencesOverhead();

  // ─── 8. Far End Aisle Study Table with 2 Students (Photo 2 in distance) ───────
  const buildAisleStudyTable = () => {
    const atX = 10.80; // Centered in the aisle
    const atZ = 5.80;  // South end near the back
    const atW = 1.80;
    const atD = 0.85;
    const atH = 0.74;

    const atNode = new BABYLON.TransformNode('aisle_study_table_node', scene);
    atNode.parent = root;

    // Study desk with tubular dark metal legs
    box('aisle_t_top', atW, 0.04, atD, atX, atH - 0.02, atZ, woodTable, true, atNode);
    cyl('aisle_t_leg1', 0.04, 0.04, atH - 0.04, atX - atW / 2 + 0.06, (atH - 0.04) / 2, atZ - atD / 2 + 0.06, metalGrey, true, atNode);
    cyl('aisle_t_leg2', 0.04, 0.04, atH - 0.04, atX + atW / 2 - 0.06, (atH - 0.04) / 2, atZ - atD / 2 + 0.06, metalGrey, true, atNode);
    cyl('aisle_t_leg3', 0.04, 0.04, atH - 0.04, atX - atW / 2 + 0.06, (atH - 0.04) / 2, atZ + atD / 2 - 0.06, metalGrey, true, atNode);
    cyl('aisle_t_leg4', 0.04, 0.04, atH - 0.04, atX + atW / 2 - 0.06, (atH - 0.04) / 2, atZ + atD / 2 - 0.06, metalGrey, true, atNode);

    // 2 Seated Students facing North into desk (matching Photo 2 distance view)
    // Student on left: Green polo shirt
    createMonoblocChair('chair_aisle_1', atX - 0.35, atZ - 0.55, 0, atNode);
    createSeatedStudent('stud_green', atX - 0.35, atZ - 0.45, 0, mat('stud_green_polo', 0.12, 0.48, 0.22), null, false, atNode);

    // Student on right: Maroon polo shirt
    createMonoblocChair('chair_aisle_2', atX + 0.35, atZ - 0.55, 0, atNode);
    createSeatedStudent('stud_maroon', atX + 0.35, atZ - 0.45, 0, mat('stud_maroon_polo', 0.50, 0.08, 0.12), null, false, atNode);

    // Open reference books & notebooks on table
    box('aisle_t_book1', 0.22, 0.02, 0.30, atX - 0.35, atH + 0.01, atZ, paperMat, false, atNode);
    box('aisle_t_book2', 0.24, 0.02, 0.32, atX + 0.35, atH + 0.01, atZ, paperMat, false, atNode);
  };
  buildAisleStudyTable();

  // ─── 9. Ceiling Fluorescent Troffers ─────────────────────────────────────────
  const buildCeilingLighting = () => {
    const troffers = [
      { x: 4.50,  z: 7.50 },
      { x: 7.20,  z: 7.50 },
      { x: 4.50,  z: 11.50 },
      { x: 7.20,  z: 11.50 },
      { x: 9.80,  z: 8.50 },
      { x: 11.80, z: 8.50 },
      { x: 9.80,  z: 11.20 },
      { x: 11.80, z: 11.20 },
    ];

    troffers.forEach((tc, tIdx) => {
      box(`troffer_bz_${tIdx}`, 0.64, 0.02, 1.24, tc.x, CH - 0.01, tc.z, metalGrey);
      box(`troffer_df_${tIdx}`, 0.56, 0.01, 1.16, tc.x, CH - 0.02, tc.z, trofferLight);
    });
  };
  buildCeilingLighting();

  return root;
}
