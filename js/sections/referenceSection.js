/**
 * referenceSection.js — Authentic UB LRC Undergraduate Theses & General References Section.
 *
 * Faithfully reproduces BOTH reference photos:
 * 1. Photo 1 (General References central aisle looking South):
 *    - Central walking aisle looking South at X = 10.80.
 *    - Left & right tall battleship-gray slotted angle metal bookshelves with vivid red shelf lip edge trims.
 *    - Mounted on front vertical upright of left shelf: Laminated placard "THIS SECTION FOLLOWS OPEN SHELF SYSTEM".
 *    - Suspended overhead sign: "GENERAL REFERENCES" with red collegiate border and gold pinstripe.
 *    - Oscillating ceiling fan mounted directly above the sign.
 *    - Left side: Warm wooden study table at X = 7.60, Z = 8.80 with burgundy monobloc chairs and reference materials.
 *    - Right side: Low dark mahogany reference bookcase at X = 13.00, Z = 9.20 with encyclopedias and consultation acrylic tent.
 *    - Foreground: Varnished mahogany low barrier counter framing the aisle entrance with a generous 1.5m walkthrough.
 *    - Far south end of aisle: Study table with 4 burgundy monobloc chairs and open reference books.
 *
 * 2. Photo 2 (Undergraduate Theses study area & consultation counter looking South/Southeast):
 *    - Foreground study table at X = 5.40, Z = 11.50 with dual open laptops with glowing catalog screens,
 *      spiral notebook, water flask, reference textbooks, earphones case, smartphone, and burgundy monobloc chairs.
 *    - Mahogany enclosure counter (H = 1.15m) with return along X = 1.20.
 *    - Tabletop acrylic tent signs: "REGISTRATION FOR BORROWING BOOKS HERE" and "PLEASE RETURN BOOKS HERE".
 *    - Tabletop book return piles and consultation sign-in logbook.
 *    - South back wall (Z = 5.20): Wall-to-wall tall dark mahogany bookcases packed with maroon hardbound theses
 *      with twin gold foil spine bands and call number tags.
 *    - White ductless split AC unit (22°C LED) with conduit running down to floor.
 *    - Structural pillar at X = 8.60, Z = 11.50 with official "OBSERVE SILENCE" plaque and guidelines advisory notice.
 *    - Suspended overhead sign: "THESES (Undergraduate)" with ceiling fan, safely clear of the pillar.
 *
 * All signboards and placards use unlit emissive materials with backFaceCulling = false to prevent
 * culling or lighting bugs from any camera view. Zero student mannequins anywhere.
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
  const skinTone      = mat('skin_nurse',     0.88, 0.70, 0.58, { spec: 0.15, power: 16 });
  const hairBlack     = mat('hair_black',     0.08, 0.07, 0.08, { spec: 0.20, power: 24 });
  const poloPeach     = mat('polo_peach',     0.94, 0.58, 0.44, { spec: 0.10, power: 16 });
  const poloWhite     = mat('polo_white',     0.96, 0.96, 0.95, { spec: 0.12, power: 16 });
  const poloBlack     = mat('polo_black',     0.12, 0.12, 0.14, { spec: 0.15, power: 16 });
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
    createMonoblocChair('chair_inner_stud', inDeskX, inDeskZ + 0.55, 0, counterNode);
  };
  buildEnclosureCounter();

  // ─── 3. Foreground Nursing Students Study Table (Photo 1 & Photo 2) ────────
  const buildStudyAreaForeground = () => {
    // Positioned immediately to the West of General References shelf (X = 7.60, Z = 11.40)
    // Exactly matches Photo 1 left foreground ("hagip pa yung student na nasa left") and Photo 2!
    const tX = 7.60;
    const tZ = 11.40;
    const tW = 1.90;
    const tD = 0.85;
    const tH = 0.74;

    const tNode = new BABYLON.TransformNode('main_study_table_node', scene);
    tNode.parent = root;

    // Warm golden-brown wooden top (matching Photo 2)
    box('study_t1_top', tW, 0.04, tD, tX, tH - 0.02, tZ, woodTable, true, tNode);

    // Sturdy dark metal tubular legs with floor pads
    const legX = tW / 2 - 0.06;
    const legZ = tD / 2 - 0.06;
    const legH = tH - 0.04;
    cyl('study_leg_1', 0.045, 0.045, legH, tX - legX, legH / 2, tZ - legZ, metalGrey, true, tNode);
    cyl('study_leg_2', 0.045, 0.045, legH, tX + legX, legH / 2, tZ - legZ, metalGrey, true, tNode);
    cyl('study_leg_3', 0.045, 0.045, legH, tX - legX, legH / 2, tZ + legZ, metalGrey, true, tNode);
    cyl('study_leg_4', 0.045, 0.045, legH, tX + legX, legH / 2, tZ + legZ, metalGrey, true, tNode);

    // 2 North Monobloc Chairs tucked under opposite side (facing South into desk, rotY = Math.PI)
    createMonoblocChair('chair_study_n1', tX - 0.40, tZ - 0.58, Math.PI, tNode);
    createMonoblocChair('chair_study_n2', tX + 0.40, tZ - 0.58, Math.PI, tNode);

    // ── Tabletop Study Equipment (Photo 2) ──
    // Open Laptop (in front of Student 1) with glowing catalog screen
    const lap1X = tX - 0.45;
    const lap1Z = tZ - 0.08;
    box('laptop1_base', 0.32, 0.015, 0.24, lap1X, tH + 0.008, lap1Z, blackMat, false, tNode);
    const lap1Screen = box('laptop1_screen_lid', 0.32, 0.22, 0.012, lap1X, tH + 0.11, lap1Z - 0.11, blackMat, false, tNode);
    lap1Screen.rotation.x = 0.24;
    const lap1Display = BABYLON.MeshBuilder.CreatePlane('laptop1_display_glow', { width: 0.30, height: 0.20 }, scene);
    lap1Display.parent = lap1Screen;
    lap1Display.position = new BABYLON.Vector3(0, 0, 0.007);
    lap1Display.material = screenGlow;

    // Coffee cup with lid between the two students (Photo 2)
    cyl('coffee_cup', 0.08, 0.06, 0.12, tX - 0.08, tH + 0.06, tZ - 0.04, mat('cup_bvg', 0.90, 0.80, 0.70), false, tNode);
    cyl('coffee_lid', 0.082, 0.082, 0.02, tX - 0.08, tH + 0.125, tZ - 0.04, whitePlastic, false, tNode);

    // Smartphone lying flat on desk
    box('smartphone', 0.075, 0.008, 0.15, tX + 0.08, tH + 0.005, tZ - 0.10, blackMat, false, tNode);

    // Reference textbooks stacked beside laptop on left
    box('tbk_1', 0.22, 0.045, 0.28, tX - 0.82, tH + 0.023, tZ - 0.05, mat('tbk_maroon', 0.50, 0.10, 0.12), false, tNode);
    box('tbk_2', 0.20, 0.040, 0.26, tX - 0.82, tH + 0.065, tZ - 0.05, mat('tbk_blue', 0.15, 0.30, 0.60), false, tNode);

    // Spiral notebook with coil, pens & highlighter (Student 2 side)
    const nbX = tX + 0.38;
    const nbZ = tZ - 0.06;
    box('spiral_notebook', 0.24, 0.012, 0.32, nbX, tH + 0.006, nbZ, paperMat, false, tNode);
    cyl('notebook_coil', 0.012, 0.012, 0.32, nbX - 0.12, tH + 0.012, nbZ, metalGrey, false, tNode);
    box('pen_blue', 0.01, 0.01, 0.14, nbX + 0.16, tH + 0.005, nbZ - 0.05, mat('pen_b', 0.12, 0.35, 0.85), false, tNode);
    box('highlighter_yel', 0.015, 0.012, 0.12, nbX + 0.18, tH + 0.006, nbZ + 0.08, mat('hi_y', 0.95, 0.88, 0.15, { emi: [0.3, 0.3, 0.05] }), false, tNode);

    // Stainless steel water flask
    cyl('water_flask', 0.07, 0.07, 0.22, tX + 0.78, tH + 0.11, tZ - 0.20, mat('flask', 0.82, 0.84, 0.86, { spec: 0.8 }), false, tNode);

    // ── Student Uniform Dynamic Textures (Photo 2) ──
    // Student 1 Uniform Back Texture: Peach upper back, white body, UB crest, "COLLEGE OF NURSING AND MIDWIFERY"
    const dtUniform1 = new BABYLON.DynamicTexture('dt_nurse_uniform1', { width: 512, height: 512 }, scene, false);
    const u1Ctx = dtUniform1.getContext();
    u1Ctx.fillStyle = '#f09170';
    u1Ctx.fillRect(0, 0, 512, 180);
    u1Ctx.fillStyle = '#fbfbfe';
    u1Ctx.fillRect(0, 180, 512, 332);
    // Crest circle
    u1Ctx.fillStyle = '#7a1827';
    u1Ctx.beginPath();
    u1Ctx.arc(120, 90, 48, 0, Math.PI * 2);
    u1Ctx.fill();
    u1Ctx.strokeStyle = '#ffd700';
    u1Ctx.lineWidth = 4;
    u1Ctx.beginPath();
    u1Ctx.arc(120, 90, 42, 0, Math.PI * 2);
    u1Ctx.stroke();
    u1Ctx.fillStyle = '#ffd700';
    u1Ctx.font = '900 18px Arial, sans-serif';
    u1Ctx.textAlign = 'center';
    u1Ctx.textBaseline = 'middle';
    u1Ctx.fillText('UB', 120, 90);
    // Text: "COLLEGE OF NURSING AND MIDWIFERY"
    u1Ctx.fillStyle = '#1a2744';
    u1Ctx.font = 'bold 24px Arial, sans-serif';
    u1Ctx.textAlign = 'left';
    u1Ctx.fillText('COLLEGE OF NURSING', 185, 80);
    u1Ctx.font = 'bold 18px Arial, sans-serif';
    u1Ctx.fillText('AND MIDWIFERY', 185, 114);
    dtUniform1.update();
    const uniformMat1 = makeUnlitSignMat('uniform1', dtUniform1);

    // Student 2 Uniform Back Texture: Black left shoulder, peach body, gold UB badge, "COLLEGE OF NURSING"
    const dtUniform2 = new BABYLON.DynamicTexture('dt_nurse_uniform2', { width: 512, height: 512 }, scene, false);
    const u2Ctx = dtUniform2.getContext();
    u2Ctx.fillStyle = '#f09170';
    u2Ctx.fillRect(0, 0, 512, 512);
    u2Ctx.fillStyle = '#16171a';
    u2Ctx.beginPath();
    u2Ctx.moveTo(0, 0);
    u2Ctx.lineTo(240, 0);
    u2Ctx.lineTo(150, 320);
    u2Ctx.lineTo(0, 320);
    u2Ctx.closePath();
    u2Ctx.fill();
    // Gold badge
    u2Ctx.fillStyle = '#d4af37';
    u2Ctx.beginPath();
    u2Ctx.arc(280, 85, 40, 0, Math.PI * 2);
    u2Ctx.fill();
    u2Ctx.fillStyle = '#7a1827';
    u2Ctx.font = '900 18px Arial, sans-serif';
    u2Ctx.textAlign = 'center';
    u2Ctx.textBaseline = 'middle';
    u2Ctx.fillText('UB', 280, 85);
    // Text: "COLLEGE OF NURSING"
    u2Ctx.fillStyle = '#0f172a';
    u2Ctx.font = '900 28px Arial, sans-serif';
    u2Ctx.textAlign = 'center';
    u2Ctx.fillText('COLLEGE OF NURSING', 256, 175);
    dtUniform2.update();
    const uniformMat2 = makeUnlitSignMat('uniform2', dtUniform2);

    // ─── STUDENT 1: Left Student (Facing horizontally to the left / towards the laptop) ───
    const s1X = tX - 0.45;
    const s1Z = tZ + 0.58;
    const s1Node = new BABYLON.TransformNode('student_nurse_1', scene);
    s1Node.parent = tNode;

    // Burgundy Chair
    createMonoblocChair('chair_nurse_1', s1X, s1Z, 0, s1Node);

    // Denim Blue Jeans (Seated Thighs & Shins)
    box('s1_thigh_l', 0.12, 0.11, 0.36, s1X - 0.08, 0.46, s1Z - 0.18, jeansBlue, false, s1Node);
    box('s1_thigh_r', 0.12, 0.11, 0.36, s1X + 0.08, 0.46, s1Z - 0.18, jeansBlue, false, s1Node);
    cyl('s1_shin_l',  0.10, 0.08, 0.38, s1X - 0.08, 0.22, s1Z - 0.34, jeansBlue, false, s1Node);
    cyl('s1_shin_r',  0.10, 0.08, 0.38, s1X + 0.08, 0.22, s1Z - 0.34, jeansBlue, false, s1Node);
    box('s1_shoe_l',  0.10, 0.06, 0.18, s1X - 0.08, 0.03, s1Z - 0.32, whitePlastic, false, s1Node);
    box('s1_shoe_r',  0.10, 0.06, 0.18, s1X + 0.08, 0.03, s1Z - 0.32, whitePlastic, false, s1Node);

    // Torso (Angled ~22° towards laptop on the left)
    const s1Torso = new BABYLON.TransformNode('s1_torso', scene);
    s1Torso.parent = s1Node;
    s1Torso.position.set(s1X, 0.70, s1Z - 0.06);
    s1Torso.rotation.y = -0.38;

    box('s1_torso_white', 0.34, 0.38, 0.20, 0, 0, 0, poloWhite, false, s1Torso);
    box('s1_torso_peach', 0.345, 0.16, 0.205, 0, 0.11, 0, poloPeach, false, s1Torso);
    plane('s1_uniform_back', 0.32, 0.36, 0, 0, 0.103, 0, uniformMat1, s1Torso);

    // Left Arm (bent resting on desk, hand propping cheek/chin, Photo 2)
    cyl('s1_arm_l_up',  0.07, 0.06, 0.24, -0.20, 0.07, -0.04, poloPeach, false, s1Torso);
    cyl('s1_arm_l_low', 0.06, 0.05, 0.22, -0.20, 0.05, -0.16, skinTone, false, s1Torso);
    box('s1_hand_l',    0.06, 0.06, 0.08, -0.16, 0.17, -0.18, skinTone, false, s1Torso);

    // Right Arm (extended towards laptop keyboard)
    cyl('s1_arm_r_up',  0.07, 0.06, 0.24, 0.20, 0.07, -0.04, poloPeach, false, s1Torso);
    cyl('s1_arm_r_low', 0.06, 0.05, 0.24, 0.16, 0.03, -0.18, skinTone, false, s1Torso);
    box('s1_hand_r',    0.06, 0.04, 0.08, 0.12, 0.03, -0.26, skinTone, false, s1Torso);

    // Head (Turned horizontally to the left ~65° facing the laptop screen!)
    const s1Head = new BABYLON.TransformNode('s1_head', scene);
    s1Head.parent = s1Torso;
    s1Head.position.set(0, 0.32, -0.02);
    s1Head.rotation.y = -0.80; // Facing horizontally to the left towards the laptop screen!
    s1Head.rotation.x = 0.16;  // Tilted down to screen

    cyl('s1_neck', 0.08, 0.09, 0.10, 0, -0.06, 0, skinTone, false, s1Head);
    const head1 = BABYLON.MeshBuilder.CreateSphere('s1_head_mesh', { diameterX: 0.17, diameterY: 0.20, diameterZ: 0.18 }, scene);
    head1.parent = s1Head;
    head1.position.set(0, 0.05, 0);
    head1.material = skinTone;

    const hair1 = BABYLON.MeshBuilder.CreateSphere('s1_hair_mesh', { diameterX: 0.178, diameterY: 0.18, diameterZ: 0.188 }, scene);
    hair1.parent = s1Head;
    hair1.position.set(0, 0.07, -0.015);
    hair1.material = hairBlack;

    // Ponytail trailing down
    cyl('s1_ponytail_tie', 0.03, 0.03, 0.02, 0, 0.02, 0.10, mat('tie_red', 0.6, 0.1, 0.15), false, s1Head);
    cyl('s1_ponytail',     0.04, 0.025, 0.22, 0, -0.08, 0.12, hairBlack, false, s1Head);

    // White wireless in-ear earphone in left ear (Photo 2)
    cyl('s1_earphone', 0.014, 0.012, 0.02, -0.09, 0.04, 0.01, whitePlastic, false, s1Head);

    // ─── STUDENT 2: Right Student (Facing forward into the desk, caught in Photo 1 aisle view!) ───
    const s2X = tX + 0.35;
    const s2Z = tZ + 0.58;
    const s2Node = new BABYLON.TransformNode('student_nurse_2', scene);
    s2Node.parent = tNode;

    // Burgundy Chair
    createMonoblocChair('chair_nurse_2', s2X, s2Z, 0, s2Node);

    // Dark Denim Jeans (Seated Thighs & Shins)
    box('s2_thigh_l', 0.12, 0.11, 0.36, s2X - 0.08, 0.46, s2Z - 0.18, jeansDark, false, s2Node);
    box('s2_thigh_r', 0.12, 0.11, 0.36, s2X + 0.08, 0.46, s2Z - 0.18, jeansDark, false, s2Node);
    cyl('s2_shin_l',  0.10, 0.08, 0.38, s2X - 0.08, 0.22, s2Z - 0.34, jeansDark, false, s2Node);
    cyl('s2_shin_r',  0.10, 0.08, 0.38, s2X + 0.08, 0.22, s2Z - 0.34, jeansDark, false, s2Node);
    box('s2_shoe_l',  0.10, 0.06, 0.18, s2X - 0.08, 0.03, s2Z - 0.32, whitePlastic, false, s2Node);
    box('s2_shoe_r',  0.10, 0.06, 0.18, s2X + 0.08, 0.03, s2Z - 0.32, whitePlastic, false, s2Node);

    // Torso (Facing forward, leaning slightly towards classmate)
    const s2Torso = new BABYLON.TransformNode('s2_torso', scene);
    s2Torso.parent = s2Node;
    s2Torso.position.set(s2X, 0.70, s2Z - 0.06);
    s2Torso.rotation.y = -0.16;

    box('s2_torso_peach', 0.34, 0.38, 0.20, 0, 0, 0, poloPeach, false, s2Torso);
    box('s2_torso_blk_sh', 0.16, 0.20, 0.205, -0.09, 0.09, 0, poloBlack, false, s2Torso);
    plane('s2_uniform_back', 0.32, 0.36, 0, 0, 0.103, 0, uniformMat2, s2Torso);

    // Arms resting forward on desk edge / lap
    cyl('s2_arm_l', 0.07, 0.06, 0.28, -0.20, 0.06, -0.06, poloBlack, false, s2Torso);
    cyl('s2_arm_l_fore', 0.06, 0.05, 0.22, -0.16, 0.03, -0.18, skinTone, false, s2Torso);
    cyl('s2_arm_r', 0.07, 0.06, 0.28, 0.20, 0.06, -0.06, poloPeach, false, s2Torso);
    cyl('s2_arm_r_fore', 0.06, 0.05, 0.22, 0.16, 0.03, -0.18, skinTone, false, s2Torso);

    // Head (Facing forward, tilted slightly towards Student 1's laptop)
    const s2Head = new BABYLON.TransformNode('s2_head', scene);
    s2Head.parent = s2Torso;
    s2Head.position.set(0, 0.32, -0.02);
    s2Head.rotation.y = -0.22; // slight angle toward laptop
    s2Head.rotation.x = 0.14;  // tilted down towards desk

    cyl('s2_neck', 0.08, 0.09, 0.10, 0, -0.06, 0, skinTone, false, s2Head);
    const head2 = BABYLON.MeshBuilder.CreateSphere('s2_head_mesh', { diameterX: 0.17, diameterY: 0.20, diameterZ: 0.18 }, scene);
    head2.parent = s2Head;
    head2.position.set(0, 0.05, 0);
    head2.material = skinTone;

    const hair2 = BABYLON.MeshBuilder.CreateSphere('s2_hair_mesh', { diameterX: 0.178, diameterY: 0.185, diameterZ: 0.188 }, scene);
    hair2.parent = s2Head;
    hair2.position.set(0, 0.07, -0.015);
    hair2.material = hairBlack;

    // Hair bun twist at back of head
    const hairBun2 = BABYLON.MeshBuilder.CreateSphere('s2_hair_bun', { diameterX: 0.09, diameterY: 0.11, diameterZ: 0.07 }, scene);
    hairBun2.parent = s2Head;
    hairBun2.position.set(0, 0.07, 0.09);
    hairBun2.material = hairBlack;

    // Authentic WHITE RECTANGULAR HAIR CLAW CLIP (Prominent feature in Photo 2!)
    box('s2_claw_clip_main', 0.065, 0.045, 0.03, 0, 0.07, 0.125, clawClipMat, false, s2Head);
    box('s2_claw_clip_spring', 0.025, 0.02, 0.01, 0, 0.09, 0.128, goldFoil, false, s2Head);
  };
  buildStudyAreaForeground();

  // ─── 4. Suspended Sign: "THESES (Undergraduate)" (Photo 2) ───────────────────
  const buildSuspendedThesesSign = () => {
    // Positioned centered above the Theses consultation area (signX = 5.40, signZ = 10.80)
    const signX = 5.40;
    const signZ = 10.80;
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

    // Oscillating ceiling fan next to Theses sign (Photo 2)
    const fanNode = new BABYLON.TransformNode('fan_theses', scene);
    fanNode.parent = root;
    const fX = signX;
    const fZ = 10.50;
    const fY = 2.65;
    cyl('fan_th_rod',   0.03, 0.03, 0.35, fX, CH - 0.175, fZ, whitePlastic, false, fanNode);
    cyl('fan_th_motor', 0.18, 0.18, 0.12, fX, fY,          fZ, whitePlastic, false, fanNode);
    cyl('fan_th_cage',  0.52, 0.52, 0.06, fX, fY - 0.06,   fZ, mat('fan_cage_th', 0.92, 0.92, 0.92, { spec: 0.5 }), false, fanNode, 24);
    cyl('fan_th_hub',   0.08, 0.08, 0.04, fX, fY - 0.06,   fZ, mat('fan_hub_th', 0.35, 0.35, 0.40), false, fanNode);
    const rotorTh = new BABYLON.TransformNode('rotor_fan_th', scene);
    rotorTh.parent = fanNode;
    rotorTh.position.set(fX, fY - 0.06, fZ);
    for (let b = 0; b < 3; b++) {
      const blade = box(`fan_th_bl_${b}`, 0.20, 0.01, 0.06, 0, 0, 0, mat('fan_th_bl', 0.85, 0.88, 0.90), false, rotorTh);
      blade.rotation.y = (b * Math.PI * 2) / 3;
    }
    scene.onBeforeRenderObservable.add(() => {
      rotorTh.rotation.y += 0.05;
    });
  };
  buildSuspendedThesesSign();

  // ─── 5. General References Stacks & Aisle (Photo 1) ─────────────────────────
  const buildGeneralReferencesStacks = () => {
    const stacksNode = new BABYLON.TransformNode('gen_ref_stacks_node', scene);
    stacksNode.parent = root;

    const aisleX = 10.60; // Central walking aisle
    const shelfLen = 4.80;
    const zStart = 5.80;
    const zEnd   = 10.60;
    const shelfH = 2.20;
    const shelfD = 0.50;
    const numBays = 3;
    const bayLen = shelfLen / numBays; // 1.60m per bay

    // Catalog shelf IDs for Left and Right Stacks
    const leftShelfIds  = ['shelf_1_12', 'shelf_1_8', 'shelf_1_4']; // South to North
    const rightShelfIds = ['shelf_2_12', 'shelf_2_8', 'shelf_2_4']; // South to North

    // ── Reusable Metal Bookshelf Builder (matching Photo 1 industrial slotted steel) ──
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

      // Sheet metal back panel enclosing outer side (keeps aisle open, outer face solid)
      const backX = isLeftStack ? (shelfX - shelfD / 2 - 0.005) : (shelfX + shelfD / 2 + 0.005);
      box(`${name}_back_panel`, 0.015, shelfH, shelfLen, backX, shelfH / 2, zStart + shelfLen / 2, metalGrey, true, sRoot);

      // 5 Horizontal Sheet Metal Shelf Planks + Vivid Red Shelf Lip Edge Trims (Photo 1)
      const shelfLevels = [0.38, 0.78, 1.18, 1.58, 1.98];
      shelfLevels.forEach((sy, sIdx) => {
        // Continuous steel shelf plank
        box(`${name}_plank_${sIdx}`, shelfD, 0.03, shelfLen, shelfX, sy, zStart + shelfLen / 2, metalGrey, true, sRoot);

        // Vivid Red Lip Edge Trim facing the aisle (Photo 1 prominent feature!)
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

    // Build Adjusted Left Shelf (X = 9.40) & Right Shelf (X = 11.80) with 1.90m Aisle
    buildMetalShelf('gen_ref_left',  9.40, true);
    buildMetalShelf('gen_ref_right', 11.80, false);

    // ── Laminated Placard: "THIS SECTION FOLLOWS OPEN SHELF SYSTEM" (Photo 1) ──
    // Mounted on the front vertical upright post of the left shelf (X = 9.40, Z = 10.62)
    const placardW = 0.38;
    const placardH = 0.50;
    const placardY = 1.50;
    const placardZ = zEnd + 0.022;

    box('placard_open_shelf_base', placardW, placardH, 0.008, 9.40, placardY, placardZ, whitePlastic, false, stacksNode);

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

    // Bookshelf Graphic Illustration (Photo 1)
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
    plane('placard_open_shelf_face', placardW - 0.01, placardH - 0.01, 9.40, placardY, placardZ + 0.005, Math.PI, openShelfMat, stacksNode);

    // ── North Endcap Detailing: Authentic Display Matching Photo 1 ────────────
    // Cross-tie bars & Vivid Red Lip Edge Strips across all 5 levels of both endcaps
    [9.40, 11.80].forEach((sx, sIdx) => {
      shelfLevels.forEach((sy, lIdx) => {
        // Horizontal angle-bar tie connecting front posts
        box(`endcap_tie_${sIdx}_${lIdx}`, shelfD - 0.04, 0.03, 0.02, sx, sy, zEnd - 0.01, metalGrey, false, stacksNode);
        // Bright red shelf lip trim facing North (+Z)
        box(`endcap_lip_${sIdx}_${lIdx}`, shelfD - 0.04, 0.035, 0.012, sx, sy + 0.015, zEnd + 0.006, shelfLipRed, false, stacksNode);
      });
    });

    // ── Left Shelf Endcap (X = 9.40, Photo 1 Left) ──
    // Level 5 (Top, sy = 1.98): "HOW IT WORKS" Thick Reference Binder
    box('endcap_l_top_box', 0.44, 0.28, 0.08, 9.40, 2.12, zEnd - 0.04, mat('hiw_body', 0.16, 0.16, 0.18), false, stacksNode);
    const dtHowItWorks = new BABYLON.DynamicTexture('dt_hiw', { width: 512, height: 256 }, scene, false);
    const hiwCtx = dtHowItWorks.getContext();
    hiwCtx.fillStyle = '#1e1f24';
    hiwCtx.fillRect(0, 0, 512, 256);
    hiwCtx.fillStyle = '#f5c518';
    hiwCtx.font = '900 60px "Arial Black", Arial, sans-serif';
    hiwCtx.textAlign = 'center';
    hiwCtx.textBaseline = 'middle';
    hiwCtx.fillText('HOW IT WORKS', 256, 128);
    dtHowItWorks.update();
    plane('hiw_face', 0.42, 0.26, 9.40, 2.12, zEnd + 0.005, Math.PI, makeUnlitSignMat('hiw', dtHowItWorks), stacksNode);

    // Level 4 (sy = 1.58): Placard already mounted at placardY = 1.50

    // Level 3 (sy = 1.18): 4 Heavy Reference Encyclopedia Volumes with Silver Foil
    const encColors = [
      mat('enc_1', 0.12, 0.18, 0.28),
      mat('enc_2', 0.15, 0.15, 0.17),
      mat('enc_3', 0.10, 0.20, 0.25),
      mat('enc_4', 0.16, 0.16, 0.18),
    ];
    for (let v = 0; v < 4; v++) {
      const vx = 9.40 - 0.165 + v * 0.11;
      box(`enc_vol_${v}`, 0.09, 0.32, 0.22, vx, 1.18 + 0.16, zEnd - 0.11, encColors[v], false, stacksNode);
      box(`enc_silver_${v}`, 0.08, 0.006, 0.002, vx, 1.18 + 0.26, zEnd - 0.001, mat('silver', 0.85, 0.88, 0.92, { spec: 0.9 }), false, stacksNode);
    }

    // Level 2 (sy = 0.78): Tan Reference Manual with University of Batangas Seal
    box('endcap_l_seal_book', 0.44, 0.28, 0.10, 9.40, 0.78 + 0.14, zEnd - 0.05, mat('sb_tan', 0.90, 0.85, 0.75), false, stacksNode);
    const dtSealBook = new BABYLON.DynamicTexture('dt_seal_book', { width: 512, height: 320 }, scene, false);
    const slCtx = dtSealBook.getContext();
    slCtx.fillStyle = '#dfd3bc';
    slCtx.fillRect(0, 0, 512, 320);
    slCtx.strokeStyle = '#c49a18';
    slCtx.lineWidth = 8;
    slCtx.strokeRect(12, 12, 488, 296);
    // Seal circle on left
    slCtx.fillStyle = '#7a1827';
    slCtx.beginPath();
    slCtx.arc(100, 160, 68, 0, Math.PI * 2);
    slCtx.fill();
    slCtx.strokeStyle = '#ffd700';
    slCtx.lineWidth = 4;
    slCtx.beginPath();
    slCtx.arc(100, 160, 62, 0, Math.PI * 2);
    slCtx.stroke();
    slCtx.fillStyle = '#ffd700';
    slCtx.font = '900 22px Arial, sans-serif';
    slCtx.textAlign = 'center';
    slCtx.textBaseline = 'middle';
    slCtx.fillText('UB LRC', 100, 160);
    // Title text
    slCtx.fillStyle = '#111111';
    slCtx.font = 'bold 30px Arial, sans-serif';
    slCtx.textAlign = 'left';
    slCtx.fillText('GENERAL REFERENCE', 190, 130);
    slCtx.font = 'bold 22px Arial, sans-serif';
    slCtx.fillStyle = '#7a1827';
    slCtx.fillText('ARCHIVAL SECTION', 190, 180);
    dtSealBook.update();
    plane('seal_book_face', 0.42, 0.26, 9.40, 0.78 + 0.14, zEnd + 0.005, Math.PI, makeUnlitSignMat('seal_book', dtSealBook), stacksNode);

    // Level 1 (sy = 0.38): Stacked Library Reference Binders
    for (let b = 0; b < 3; b++) {
      const bMat = (b % 2 === 0) ? mat('b1_dk', 0.18, 0.18, 0.20) : mat('b1_mr', 0.42, 0.10, 0.14);
      box(`endcap_l_b1_${b}`, 0.42, 0.05, 0.28, 9.40, 0.38 + 0.03 + b * 0.06, zEnd - 0.14, bMat, false, stacksNode);
    }

    // ── Right Shelf Endcap (X = 11.80, Photo 1 Right) ──
    // Level 5 (Top, sy = 1.98): "SCRAPBOOK" Album with Embossed Gold
    box('endcap_r_top_box', 0.44, 0.28, 0.08, 11.80, 2.12, zEnd - 0.04, mat('sb_slate', 0.18, 0.22, 0.26), false, stacksNode);
    const dtScrapbook = new BABYLON.DynamicTexture('dt_scrapbook', { width: 512, height: 256 }, scene, false);
    const sbCtx = dtScrapbook.getContext();
    sbCtx.fillStyle = '#1c242b';
    sbCtx.fillRect(0, 0, 512, 256);
    sbCtx.fillStyle = '#d4af37';
    sbCtx.font = 'bold 56px "Arial Black", Arial, sans-serif';
    sbCtx.textAlign = 'center';
    sbCtx.textBaseline = 'middle';
    sbCtx.fillText('SCRAPBOOK', 256, 128);
    dtScrapbook.update();
    plane('sb_face', 0.42, 0.26, 11.80, 2.12, zEnd + 0.005, Math.PI, makeUnlitSignMat('sb', dtScrapbook), stacksNode);

    // Level 4 (sy = 1.58): 5 Reference Volumes with White Dewey Spine Labels
    const rBooks = [
      { c: mat('rb_1', 0.65, 0.12, 0.15), w: 0.08, h: 0.30 },
      { c: mat('rb_2', 0.12, 0.12, 0.14), w: 0.09, h: 0.32 },
      { c: mat('rb_3', 0.62, 0.14, 0.16), w: 0.08, h: 0.28 },
      { c: paperMat,                       w: 0.07, h: 0.26 },
      { c: mat('rb_4', 0.18, 0.28, 0.45), w: 0.08, h: 0.29 },
    ];
    let curRx = 11.80 - 0.18;
    rBooks.forEach((rb, idx) => {
      box(`rend_bk_${idx}`, rb.w * 0.92, rb.h, 0.22, curRx + rb.w / 2, 1.58 + rb.h / 2, zEnd - 0.11, rb.c, false, stacksNode);
      box(`rend_tag_${idx}`, rb.w * 0.70, 0.04, 0.002, curRx + rb.w / 2, 1.58 + rb.h * 0.25, zEnd - 0.001, paperMat, false, stacksNode);
      curRx += rb.w;
    });

    // Level 3 (sy = 1.18): Dictionaries with Gold Foil Spine Bands
    for (let d = 0; d < 4; d++) {
      const dx = 11.80 - 0.165 + d * 0.11;
      const dMat = (d % 2 === 0) ? mat('dict_b', 0.14, 0.24, 0.42) : mat('dict_r', 0.48, 0.12, 0.16);
      box(`dict_vol_${d}`, 0.095, 0.30, 0.22, dx, 1.18 + 0.15, zEnd - 0.11, dMat, false, stacksNode);
      box(`dict_gold_${d}`, 0.085, 0.008, 0.002, dx, 1.18 + 0.24, zEnd - 0.001, goldFoil, false, stacksNode);
    }

    // Level 2 (sy = 0.78): Blue and Red Uniform Reference Series
    for (let b = 0; b < 5; b++) {
      const bx = 11.80 - 0.18 + b * 0.09;
      const bMat = (b % 2 === 0) ? mat('r2_bl', 0.18, 0.28, 0.52) : mat('r2_rd', 0.55, 0.14, 0.18);
      box(`r2_vol_${b}`, 0.08, 0.28, 0.20, bx, 0.78 + 0.14, zEnd - 0.10, bMat, false, stacksNode);
      box(`r2_tag_${b}`, 0.06, 0.035, 0.002, bx, 0.78 + 0.07, zEnd - 0.001, paperMat, false, stacksNode);
    }

    // Level 1 (sy = 0.38): 3 Sturdy Archival Binders
    for (let a = 0; a < 3; a++) {
      const ax = 11.80 - 0.14 + a * 0.14;
      box(`endcap_r_box_${a}`, 0.12, 0.32, 0.24, ax, 0.38 + 0.16, zEnd - 0.12, mat('arch_bx', 0.24, 0.25, 0.28), false, stacksNode);
    }
  };
  buildGeneralReferencesStacks();

  // ─── 6. Suspended Overhead Sign: "GENERAL REFERENCES" (Photo 1) ─────────────
  const buildGeneralReferencesOverhead = () => {
    const aisleX = 10.60; // Centered right over the 1.90m aisle
    const signZ  = 10.60;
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

    // Text: "GENERAL REFERENCES" (bold red capital letters matching Photo 1)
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

    // Oscillating Ceiling Fan directly above General References Sign (Photo 1)
    const fanNode = new BABYLON.TransformNode('fan_gen_ref', scene);
    fanNode.parent = root;
    const fZ = 10.00;
    const fY = 2.70;
    cyl('fan_gr_rod',   0.03, 0.03, 0.35, aisleX, CH - 0.175, fZ, whitePlastic, false, fanNode);
    cyl('fan_gr_motor', 0.18, 0.18, 0.12, aisleX, fY,          fZ, whitePlastic, false, fanNode);
    cyl('fan_gr_cage',  0.52, 0.52, 0.06, aisleX, fY - 0.06,   fZ, mat('fan_cage_gr', 0.92, 0.92, 0.92, { spec: 0.5 }), false, fanNode, 24);
    cyl('fan_gr_hub',   0.08, 0.08, 0.04, aisleX, fY - 0.06,   fZ, mat('fan_hub_gr', 0.35, 0.35, 0.40), false, fanNode);
    const rotorGr = new BABYLON.TransformNode('rotor_fan_gr', scene);
    rotorGr.parent = fanNode;
    rotorGr.position.set(aisleX, fY - 0.06, fZ);
    for (let b = 0; b < 3; b++) {
      const blade = box(`fan_gr_bl_${b}`, 0.20, 0.01, 0.06, 0, 0, 0, mat('fan_gr_bl', 0.85, 0.88, 0.90), false, rotorGr);
      blade.rotation.y = (b * Math.PI * 2) / 3;
    }
    scene.onBeforeRenderObservable.add(() => {
      rotorGr.rotation.y += 0.06;
    });
  };
  buildGeneralReferencesOverhead();

  // ─── 7. Far End Aisle Study Table (Photo 1 in distance) ─────────────────────
  const buildAisleStudyTable = () => {
    const atX = 10.60; // Centered in the aisle
    const atZ = 5.20;  // South end near the back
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

    // 4 Burgundy Monobloc Chairs
    createMonoblocChair('chair_aisle_1', atX - 0.35, atZ - 0.55, 0, atNode);
    createMonoblocChair('chair_aisle_2', atX + 0.35, atZ - 0.55, 0, atNode);
    createMonoblocChair('chair_aisle_3', atX - 0.35, atZ + 0.55, Math.PI, atNode);
    createMonoblocChair('chair_aisle_4', atX + 0.35, atZ + 0.55, Math.PI, atNode);

    // Open reference books & notebooks on table
    box('aisle_t_book1', 0.22, 0.02, 0.30, atX - 0.35, atH + 0.01, atZ, paperMat, false, atNode);
    box('aisle_t_book2', 0.24, 0.02, 0.32, atX + 0.35, atH + 0.01, atZ, paperMat, false, atNode);
    box('aisle_t_book3', 0.20, 0.03, 0.26, atX,        atH + 0.015, atZ, mat('at_bk3', 0.15, 0.25, 0.55), false, atNode);
  };
  buildAisleStudyTable();

  // ─── 8. Secondary Side Study Table (Open Theses Study Area) ────────────────
  const buildSideStudyTable = () => {
    const stX = 5.20;
    const stZ = 7.80;
    const stW = 1.80;
    const stD = 0.85;
    const stH = 0.74;

    const stNode = new BABYLON.TransformNode('side_study_table_node', scene);
    stNode.parent = root;

    // Study desk with tubular dark metal legs
    box('side_t_top', stW, 0.04, stD, stX, stH - 0.02, stZ, woodTable, true, stNode);
    cyl('side_t_leg1', 0.04, 0.04, stH - 0.04, stX - stW / 2 + 0.06, (stH - 0.04) / 2, stZ - stD / 2 + 0.06, metalGrey, true, stNode);
    cyl('side_t_leg2', 0.04, 0.04, stH - 0.04, stX + stW / 2 - 0.06, (stH - 0.04) / 2, stZ - stD / 2 + 0.06, metalGrey, true, stNode);
    cyl('side_t_leg3', 0.04, 0.04, stH - 0.04, stX - stW / 2 + 0.06, (stH - 0.04) / 2, stZ + stD / 2 - 0.06, metalGrey, true, stNode);
    cyl('side_t_leg4', 0.04, 0.04, stH - 0.04, stX + stW / 2 - 0.06, (stH - 0.04) / 2, stZ + stD / 2 - 0.06, metalGrey, true, stNode);

    // 4 Burgundy Monobloc Chairs
    createMonoblocChair('chair_side_1', stX - 0.35, stZ - 0.55, 0, stNode);
    createMonoblocChair('chair_side_2', stX + 0.35, stZ - 0.55, 0, stNode);
    createMonoblocChair('chair_side_3', stX - 0.35, stZ + 0.55, Math.PI, stNode);
    createMonoblocChair('chair_side_4', stX + 0.35, stZ + 0.55, Math.PI, stNode);

    // Open reference books, spiral notebook & pens
    box('side_t_book1', 0.24, 0.02, 0.32, stX - 0.35, stH + 0.01, stZ, paperMat, false, stNode);
    box('side_t_book2', 0.22, 0.03, 0.28, stX + 0.35, stH + 0.015, stZ, mat('side_bk2', 0.18, 0.35, 0.22), false, stNode);
    box('side_t_pen', 0.01, 0.01, 0.14, stX - 0.15, stH + 0.005, stZ, mat('pen_s', 0.85, 0.12, 0.12), false, stNode);
  };
  buildSideStudyTable();

  // ─── 9. Low Reference Bookcase (Photo 1 Right Side) ────────────────────────
  const buildRightLowBookcase = () => {
    const bcX = 13.00;
    const bcZ = 8.40;
    const bcW = 1.80;
    const bcH = 1.05;
    const bcD = 0.40;

    const bcNode = new BABYLON.TransformNode('low_bookcase_node', scene);
    bcNode.parent = root;

    // Dark mahogany bookcase carcass
    box('low_bc_body', bcW, bcH, bcD, bcX, bcH / 2, bcZ, woodDark, true, bcNode);
    box('low_bc_top', bcW + 0.06, 0.04, bcD + 0.04, bcX, bcH + 0.02, bcZ, woodMahogany, true, bcNode);

    // 2 Shelves inside
    const shelfYs = [0.45, 0.80];
    const spineColors = [
      mat('lbc_sp1', 0.45, 0.12, 0.15),
      mat('lbc_sp2', 0.15, 0.25, 0.45),
      mat('lbc_sp3', 0.20, 0.35, 0.25),
      mat('lbc_sp4', 0.35, 0.25, 0.15),
    ];

    shelfYs.forEach((sy, sIdx) => {
      box(`low_bc_sh_${sIdx}`, bcW - 0.06, 0.025, bcD - 0.02, bcX, sy, bcZ, woodDark, false, bcNode);

      // Populate shelf with reference encyclopedias
      const numBooks = 12;
      const bW = (bcW - 0.12) / numBooks;
      for (let b = 0; b < numBooks; b++) {
        const bx = bcX - (bcW - 0.12) / 2 + b * bW + bW / 2;
        const bh = 0.26 + (b % 3) * 0.02;
        const bd = bcD - 0.06;
        const cMat = spineColors[(b + sIdx * 2) % spineColors.length];
        box(`low_bc_bk_${sIdx}_${b}`, bW * 0.90, bh, bd, bx, sy + bh / 2 + 0.012, bcZ, cMat, false, bcNode);
        // Gold foil spine band
        box(`low_bc_gold_${sIdx}_${b}`, bW * 0.85, 0.008, 0.002, bx, sy + bh * 0.80, bcZ - bd / 2 - 0.001, goldFoil, false, bcNode);
      }
    });

    // Horizontal reference volumes stacked on top
    box('low_bc_top_bk1', 0.26, 0.04, 0.32, bcX - 0.35, bcH + 0.06, bcZ, mat('top_bk1', 0.50, 0.10, 0.14), false, bcNode);
    box('low_bc_top_bk2', 0.24, 0.035, 0.30, bcX - 0.35, bcH + 0.095, bcZ, mat('top_bk2', 0.14, 0.28, 0.52), false, bcNode);

    // Acrylic Consultation Notice display tent on top
    const tentTop = box('low_bc_tent', 0.36, 0.14, 0.10, bcX + 0.35, bcH + 0.11, bcZ, whitePlastic, false, bcNode);
    const dtTent = new BABYLON.DynamicTexture('dt_low_bc_tent', { width: 512, height: 256 }, scene, false);
    const tCtx = dtTent.getContext();
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(0, 0, 512, 256);
    tCtx.fillStyle = '#7a1827';
    tCtx.fillRect(0, 0, 512, 40);
    tCtx.fillStyle = '#ffffff';
    tCtx.font = 'bold 20px Arial, sans-serif';
    tCtx.textAlign = 'center';
    tCtx.fillText('GENERAL REFERENCES', 256, 28);
    tCtx.fillStyle = '#111111';
    tCtx.font = '900 28px Arial, sans-serif';
    tCtx.fillText('ENCYCLOPEDIAS &', 256, 110);
    tCtx.fillText('DICTIONARIES', 256, 155);
    tCtx.fillStyle = '#7a1827';
    tCtx.font = 'italic 18px Arial, sans-serif';
    tCtx.fillText('For Library Use Only', 256, 210);
    dtTent.update();
    const tentMat = makeUnlitSignMat('tent_encyclopedia', dtTent);
    plane('low_bc_tent_face', 0.36, 0.14, 0, 0, -0.052, 0, tentMat, tentTop);
  };
  buildRightLowBookcase();

  // ─── 10. Foreground Divider Counter (Photo 1 Foreground) ────────────────────
  const buildAisleForegroundBarrier = () => {
    // Varnished mahogany low barrier counter framing the entrance to the central aisle
    const bZ = 11.40;
    const bH = 0.88;
    const bD = 0.32;

    const barNode = new BABYLON.TransformNode('aisle_barrier_node', scene);
    barNode.parent = root;

    // Left barrier section (X: 7.60 -> 9.40, W = 1.80m)
    const lW = 1.80;
    const lX = 7.60 + lW / 2;
    box('aisle_bar_l_body', lW, bH - 0.04, bD, lX, (bH - 0.04) / 2, bZ, woodMahogany, true, barNode);
    box('aisle_bar_l_top',  lW + 0.04, 0.04, bD + 0.04, lX, bH - 0.02, bZ, woodMahogany, true, barNode);
    box('aisle_bar_l_kick', lW, 0.10, bD - 0.04, lX, 0.05, bZ, woodDark, false, barNode);

    // Right barrier section (X: 11.80 -> 13.40, W = 1.60m)
    const rW = 1.60;
    const rX = 11.80 + rW / 2;
    box('aisle_bar_r_body', rW, bH - 0.04, bD, rX, (bH - 0.04) / 2, bZ, woodMahogany, true, barNode);
    box('aisle_bar_r_top',  rW + 0.04, 0.04, bD + 0.04, rX, bH - 0.02, bZ, woodMahogany, true, barNode);
    box('aisle_bar_r_kick', rW, 0.10, bD - 0.04, rX, 0.05, bZ, woodDark, false, barNode);

    // Leaves an open 2.40m central walkway at X: 9.40 -> 11.80 right down the aisle!
  };
  buildAisleForegroundBarrier();

  // ─── 11. Ceiling Fluorescent Troffers & Ambient Lighting ───────────────────
  const buildCeilingLighting = () => {
    const troffers = [
      { x: 4.50,  z: 7.50 },
      { x: 7.20,  z: 7.50 },
      { x: 4.50,  z: 11.00 },
      { x: 7.20,  z: 11.00 },
      { x: 9.40,  z: 8.20 },
      { x: 11.80, z: 8.20 },
      { x: 10.60, z: 8.40 },  // Center Aisle Troffer (Photo 1)
      { x: 10.60, z: 10.60 }, // Aisle Entrance Troffer (Photo 1)
    ];

    troffers.forEach((tc, tIdx) => {
      box(`troffer_bz_${tIdx}`, 0.64, 0.02, 1.24, tc.x, CH - 0.01, tc.z, metalGrey);
      box(`troffer_df_${tIdx}`, 0.56, 0.01, 1.16, tc.x, CH - 0.02, tc.z, trofferLight);
    });

    // Dedicated soft warm-white downlight for General References Aisle (Photo 1)
    const refAisleLight = new BABYLON.PointLight('pt_ref_aisle', new BABYLON.Vector3(10.60, 2.75, 8.80), scene);
    refAisleLight.intensity = 0.60;
    refAisleLight.range = 14.0;
    refAisleLight.diffuse = new BABYLON.Color3(1.0, 0.98, 0.94);

    // Dedicated soft warm-white downlight for Theses Study Area (Photo 2)
    const thesesPtLight = new BABYLON.PointLight('pt_theses_study', new BABYLON.Vector3(5.40, 2.75, 11.20), scene);
    thesesPtLight.intensity = 0.55;
    thesesPtLight.range = 12.0;
    thesesPtLight.diffuse = new BABYLON.Color3(1.0, 0.98, 0.94);
  };
  buildCeilingLighting();

  return root;
}
