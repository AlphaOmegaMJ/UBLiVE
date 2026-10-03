/**
 * referenceSection.js — Authentic UB LRC Undergraduate Theses & General References Section.
 *
 * Recreates the exact room captured in user reference photos
 * (media_1791031791964.png & media_1791030618528.png):
 *
 * 1. The Thesis Wall (South Wall Z = 5.25, X: 1.0 -> 9.2):
 *    - Continuous wall-to-wall dark mahogany bookcases (5 bays, 4 shelves each)
 *      completely packed with uniform thick dark maroon hardbound Undergraduate Theses
 *      with gold embossed foil bands and call number tags.
 *    - Wall-mounted ductless split AC unit (upper-left) with green 22°C LED and conduit.
 *
 * 2. Large Tall Mahogany Enclosure Counter (Z = 9.8, H = 1.25m):
 *    - Main horizontal counter across X: 1.2 -> 8.8.
 *    - Left L-shaped return counter along X = 1.2 (Z: 6.0 -> 9.8).
 *    - Acrylic tabletop signs: "REGISTRATION FOR BORROWING BOOKS HERE" and "PLEASE RETURN BOOKS HERE".
 *    - Tabletop book return tray and consultation log binder.
 *    - Inner consultation desk with reading student behind counter.
 *
 * 3. Front Study Tables & UB Maroon Monobloc Chairs (Z = 11.8):
 *    - Warm orange-brown wooden study desk with open laptop (displaying UB research portal),
 *      headphones, smartphone, spiral notebook, water flask, reference books, and pens.
 *    - Ergonomic molded maroon/burgundy monobloc chairs.
 *    - Secondary study desk to the right (X = 11.5).
 *
 * 4. Structural Column with "OBSERVE SILENCE" (X = 8.8, Z = 11.8):
 *    - White square pillar with dark wood crown molding.
 *    - Official "OBSERVE SILENCE" plaque with collegiate double border & advisory sheet.
 *
 * 5. Suspended Signboard "THESES (Undergraduate)":
 *    - Suspended by thin steel rods right next to the pillar at X = 8.0, Z = 11.8.
 *    - Suspended "GENERAL REFERENCES" sign above the metal stacks aisle at X = 12.5, Z = 13.0.
 *
 * 6. Architectural Details:
 *    - Dark wood crown molding along the top perimeter of all walls and column capitals.
 *    - Ceiling orbital oscillating wire-cage fans.
 *    - Recessed fluorescent troffers with glowing warm-white diffusers.
 *    - Off-white ceramic tile floor with subtle grout lines.
 */

import { CH } from '../layout/anchors.js';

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

  const woodMahogany = mat('wood_mahogany', 0.40, 0.18, 0.09, { spec: 0.28, power: 40 });
  const woodDark     = mat('wood_dark',     0.28, 0.12, 0.06, { spec: 0.20, power: 28 });
  const woodTable    = mat('wood_table',    0.68, 0.35, 0.16, { spec: 0.25, power: 36 }); // warm orange-brown oak/teak
  const woodTrim     = mat('wood_trim',     0.32, 0.14, 0.07, { spec: 0.18, power: 32 }); // crown molding
  const maroonChair  = mat('maroon_chair',  0.42, 0.07, 0.11, { spec: 0.35, power: 44 }); // UB burgundy monobloc
  const metalGrey    = mat('metal_grey',    0.40, 0.41, 0.43, { spec: 0.50, power: 48 });
  const whitePlaster = mat('white_plaster', 0.95, 0.95, 0.93, { emi: [0.18, 0.18, 0.17] });
  const whitePlastic = mat('white_plastic', 0.92, 0.92, 0.90, { spec: 0.40, power: 32 });
  const blackMat     = mat('black',         0.08, 0.08, 0.09, { spec: 0.30, power: 32 });
  const thesisMaroon = mat('thesis_maroon', 0.38, 0.05, 0.08, { spec: 0.30, power: 36 }); // uniform burgundy hardbound
  const goldFoil     = mat('gold_foil',     0.86, 0.70, 0.22, { spec: 0.90, power: 64, emi: [0.12, 0.10, 0.02] });
  const paperMat     = mat('paper',         0.96, 0.95, 0.92, { emi: [0.12, 0.12, 0.11] });
  const trofferLight = mat('troffer_light', 1.00, 0.98, 0.92, { emi: [0.95, 0.95, 0.90] });
  const screenGlow   = mat('screen_glow',   0.12, 0.20, 0.32, { emi: [0.15, 0.25, 0.40], spec: 0.6 });

  // ── Primitive Box & Cylinder Helpers ────────────────────────────────────────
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

  // ─── 1. The Back Wall & Wall-to-Wall Thesis Bookcases (South Wall Z = 5.25) ─
  const buildThesisWall = () => {
    const wallZ = 5.20;
    const startX = 0.90;
    const endX   = 9.40;
    const wallW  = endX - startX; // 8.50m
    const wallH  = CH;

    // South interior room wall with crisp plaster finish
    box('thesis_back_wall', wallW, wallH, 0.15, startX + wallW / 2, wallH / 2, wallZ - 0.075, whitePlaster, true);

    // Dark wood crown molding along the top of the wall (Y = 2.92m)
    box('thesis_wall_cornice', wallW + 0.05, 0.12, 0.08, startX + wallW / 2, wallH - 0.06, wallZ + 0.02, woodTrim);
    // Dark wood baseboard along floor (Y = 0.06m)
    box('thesis_wall_baseboard', wallW + 0.05, 0.12, 0.04, startX + wallW / 2, 0.06, wallZ + 0.02, woodTrim);

    // 4 Wide Connected Dark Mahogany Bookcase Bays
    const numBays = 4;
    const bayW = wallW / numBays; // ~2.12m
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
        // Left & right shelf planks
        box(`shelf_l_${b}_${sIdx}`, bayW / 2 - 0.04, 0.025, caseD - 0.02, bx - bayW / 4, sy, wallZ + caseD / 2, woodDark, true, bNode);
        box(`shelf_r_${b}_${sIdx}`, bayW / 2 - 0.04, 0.025, caseD - 0.02, bx + bayW / 4, sy, wallZ + caseD / 2, woodDark, true, bNode);

        // Pack each half-shelf with uniform thick dark maroon hardbound theses
        const packHalf = (subX, isLeft) => {
          const numBooks = 16;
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
          }
        };

        packHalf(bx - bayW / 4, true);
        packHalf(bx + bayW / 4, false);
      });
    }

    // Ductless Split Air Conditioner (AC Unit mounted upper-left on back wall)
    const acX = 2.40;
    const acY = 2.52;
    const acW = 1.15;
    const acH = 0.34;
    const acD = 0.24;

    const acUnit = box('split_ac_unit', acW, acH, acD, acX, acY, wallZ + acD / 2, whitePlastic, true);
    // Front intake louvers
    box('ac_louver_grid', acW * 0.88, acH * 0.40, 0.01, acX, acY + 0.06, wallZ + acD + 0.005, mat('ac_louver', 0.80, 0.82, 0.84));
    // Bottom flap louver
    box('ac_flap', acW * 0.86, 0.015, 0.04, acX, acY - acH / 2 + 0.03, wallZ + acD - 0.02, mat('ac_flap_mat', 0.88, 0.90, 0.92));
    // Green LED digital temperature readout (22°C)
    box('ac_display', 0.06, 0.03, 0.01, acX + 0.38, acY - 0.05, wallZ + acD + 0.005, mat('ac_temp_led', 0.1, 0.9, 0.2, { emi: [0.1, 0.9, 0.2] }));
    // Insulated black/grey drainage conduit pipe running down to baseboard
    cyl('ac_pipe_down', 0.04, 0.04, acY - 0.15, acX - acW / 2 - 0.04, (acY - 0.15) / 2, wallZ + 0.05, mat('ac_pipe', 0.25, 0.25, 0.26));
  };
  buildThesisWall();


  // ─── 2. Large Tall Mahogany Enclosure Counter (Z = 9.80, H = 1.25m) ────────
  // Recreates the authentic high wooden barrier seen in photo media_1791031791964.png
  const buildEnclosureCounter = () => {
    const counterH = 1.25; // Authentic chest-high wooden divider
    const counterD = 0.38;
    const mainStartX = 1.20;
    const mainEndX   = 8.80;
    const mainW = mainEndX - mainStartX; // 7.60m
    const mainZ = 9.80;

    const counterNode = new BABYLON.TransformNode('thesis_counter_node', scene);
    counterNode.parent = root;

    // A. Main Horizontal Counter Wall across X: 1.2 -> 8.8 at Z = 9.80
    box('main_counter_body', mainW, counterH - 0.05, counterD - 0.04, mainStartX + mainW / 2, (counterH - 0.05) / 2, mainZ, woodMahogany, true, counterNode);
    // Smooth mahogany countertop capping
    box('main_counter_top', mainW + 0.06, 0.04, counterD + 0.04, mainStartX + mainW / 2, counterH - 0.02, mainZ, woodMahogany, true, counterNode);
    // Dark recessed base molding
    box('main_counter_kick', mainW, 0.12, counterD - 0.06, mainStartX + mainW / 2, 0.06, mainZ, woodDark, false, counterNode);

    // B. Left Return Counter (Foreground-left in user photo, X = 1.20, Z: 5.6 -> 9.8)
    const returnLen = mainZ - 5.60; // 4.20m
    const returnZ = 5.60 + returnLen / 2;
    box('return_counter_body', counterD - 0.04, counterH - 0.05, returnLen, mainStartX, (counterH - 0.05) / 2, returnZ, woodMahogany, true, counterNode);
    box('return_counter_top', counterD + 0.04, 0.04, returnLen + 0.04, mainStartX, counterH - 0.02, returnZ, woodMahogany, true, counterNode);
    box('return_counter_kick', counterD - 0.06, 0.12, returnLen, mainStartX, 0.06, returnZ, woodDark, false, counterNode);

    // C. Tabletop Acrylic Tent Sign 1: "REGISTRATION FOR BORROWING BOOKS HERE"
    const signX = 6.20;
    const tentH = 0.18;
    const tentW = 0.40;
    const tentSign1 = box('tent_reg_wedge', tentW, tentH, 0.16, signX, counterH + tentH / 2, mainZ, whitePlastic, false, counterNode);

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

    const tentRegMat = new BABYLON.StandardMaterial('mat_tent_reg', scene);
    tentRegMat.diffuseTexture = dtReg;
    tentRegMat.emissiveColor = new BABYLON.Color3(0.2, 0.2, 0.2);

    const tentFaceN = BABYLON.MeshBuilder.CreatePlane('tent_reg_face_n', { width: tentW, height: tentH }, scene);
    tentFaceN.parent = tentSign1;
    tentFaceN.position = new BABYLON.Vector3(0, 0, 0.081);
    tentFaceN.material = tentRegMat;

    // D. Tabletop Acrylic Tent Sign 2: "PLEASE RETURN BOOKS HERE"
    const tentSign2 = box('tent_ret_wedge', tentW, tentH, 0.16, signX - 1.2, counterH + tentH / 2, mainZ, whitePlastic, false, counterNode);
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

    const tentRetMat = new BABYLON.StandardMaterial('mat_tent_ret_mat', scene);
    tentRetMat.diffuseTexture = dtRet;
    tentRetMat.emissiveColor = new BABYLON.Color3(0.2, 0.2, 0.2);

    const tentRetFaceN = BABYLON.MeshBuilder.CreatePlane('tent_ret_face_n', { width: tentW, height: tentH }, scene);
    tentRetFaceN.parent = tentSign2;
    tentRetFaceN.position = new BABYLON.Vector3(0, 0, 0.081);
    tentRetFaceN.material = tentRetMat;

    // Tabletop Book Return Stacks on Counter
    const rColors = [
      mat('ret_b1', 0.16, 0.28, 0.58),
      mat('ret_b2', 0.58, 0.16, 0.14),
      mat('ret_b3', 0.22, 0.50, 0.26),
    ];
    rColors.forEach((c, idx) => {
      box(`ret_bk_${idx}`, 0.22, 0.038, 0.28, signX - 2.0, counterH + 0.02 + idx * 0.04, mainZ, c, false, counterNode);
    });

    // Sign-in Consultation Log Binder
    box('consult_logbook', 0.28, 0.025, 0.36, signX + 0.8, counterH + 0.015, mainZ, mat('logbook', 0.18, 0.18, 0.20), false, counterNode);

    // E. Inner Study & Consultation Area (Behind counter at Z = 7.60)
    // Secondary desk where a student sits reading a thesis book (as seen in photo)
    const inDeskX = 3.60;
    const inDeskZ = 7.60;
    box('inner_desk_top', 1.80, 0.04, 0.80, inDeskX, 0.72, inDeskZ, woodTable, true, counterNode);
    // Tubular legs
    cyl('in_leg_1', 0.04, 0.04, 0.70, inDeskX - 0.82, 0.35, inDeskZ - 0.34, metalGrey, false, counterNode);
    cyl('in_leg_2', 0.04, 0.04, 0.70, inDeskX + 0.82, 0.35, inDeskZ - 0.34, metalGrey, false, counterNode);
    cyl('in_leg_3', 0.04, 0.04, 0.70, inDeskX - 0.82, 0.35, inDeskZ + 0.34, metalGrey, false, counterNode);
    cyl('in_leg_4', 0.04, 0.04, 0.70, inDeskX + 0.82, 0.35, inDeskZ + 0.34, metalGrey, false, counterNode);

    // Open hardcover thesis book on inner desk
    box('in_open_thesis_l', 0.20, 0.015, 0.28, inDeskX - 0.10, 0.75, inDeskZ, paperMat, false, counterNode);
    box('in_open_thesis_r', 0.20, 0.015, 0.28, inDeskX + 0.10, 0.75, inDeskZ, paperMat, false, counterNode);
    // Maroon monobloc chair tucked in
    box('in_chair_seat', 0.44, 0.035, 0.42, inDeskX, 0.44, inDeskZ + 0.55, maroonChair, true, counterNode);
    const inBack = box('in_chair_back', 0.44, 0.42, 0.03, inDeskX, 0.66, inDeskZ + 0.74, maroonChair, true, counterNode);
    inBack.rotation.x = -0.12;
  };
  buildEnclosureCounter();


  // ─── 3. Front Study Tables & Student Setups (Z = 11.80) ────────────────────
  // Recreates the exact foreground table in photo media_1791031791964.png
  const buildStudyAreaForeground = () => {
    // A. Main Study Table 1 (X = 5.20, Z = 11.80)
    const tX = 5.20;
    const tZ = 11.80;
    const tW = 2.40;
    const tD = 0.90;
    const tH = 0.74;

    const tNode = new BABYLON.TransformNode('main_study_table_node', scene);
    tNode.parent = root;

    // Warm orange-brown wooden top (matching photo)
    box('study_t1_top', tW, 0.04, tD, tX, tH - 0.02, tZ, woodTable, true, tNode);

    // Sturdy dark metal tubular legs with floor pads
    const legX = tW / 2 - 0.06;
    const legZ = tD / 2 - 0.06;
    const legH = tH - 0.04;
    cyl('study_leg_1', 0.045, 0.045, legH, tX - legX, legH / 2, tZ - legZ, metalGrey, true, tNode);
    cyl('study_leg_2', 0.045, 0.045, legH, tX + legX, legH / 2, tZ - legZ, metalGrey, true, tNode);
    cyl('study_leg_3', 0.045, 0.045, legH, tX - legX, legH / 2, tZ + legZ, metalGrey, true, tNode);
    cyl('study_leg_4', 0.045, 0.045, legH, tX + legX, legH / 2, tZ + legZ, metalGrey, true, tNode);

    // Authentic UB Maroon Monobloc Chairs
    // 2 chairs on south side (occupied by students facing south into the desk)
    // 2 chairs on north side
    const createMonoblocChair = (name, cx, cz, rotY) => {
      const c = new BABYLON.TransformNode(name, scene);
      c.parent = tNode;
      c.position = new BABYLON.Vector3(cx, 0, cz);
      c.rotation.y = rotY;

      const seatH = 0.44;
      // Ergonomic molded seat
      box(`${name}_seat`, 0.44, 0.035, 0.42, 0, seatH, 0, maroonChair, true, c);
      // Contoured backrest with subtle backward recline
      const back = box(`${name}_back`, 0.44, 0.42, 0.03, 0, seatH + 0.22, 0.19, maroonChair, true, c);
      back.rotation.x = -0.12;
      // 4 molded plastic legs
      const lH = seatH - 0.02;
      cyl(`${name}_l1`, 0.025, 0.02, lH, -0.18, lH / 2, -0.16, maroonChair, true, c);
      cyl(`${name}_l2`, 0.025, 0.02, lH,  0.18, lH / 2, -0.16, maroonChair, true, c);
      cyl(`${name}_l3`, 0.025, 0.02, lH, -0.18, lH / 2,  0.16, maroonChair, true, c);
      cyl(`${name}_l4`, 0.025, 0.02, lH,  0.18, lH / 2,  0.16, maroonChair, true, c);
      return c;
    };

    // South chairs (where the 2 students sit in the photo)
    createMonoblocChair('chair_stud_1', tX - 0.45, tZ + 0.65, Math.PI);
    createMonoblocChair('chair_stud_2', tX + 0.45, tZ + 0.65, Math.PI);

    // North chairs (opposite side)
    createMonoblocChair('chair_opp_1', tX - 0.45, tZ - 0.65, 0);
    createMonoblocChair('chair_opp_2', tX + 0.45, tZ - 0.65, 0);

    // ── Detailed Student Study Equipment on Table 1 ──
    // Student 1 Laptop (Open black laptop with glowing research catalog screen)
    const lapX = tX - 0.35;
    const lapZ = tZ + 0.08;
    box('laptop_base', 0.32, 0.015, 0.24, lapX, tH + 0.008, lapZ, blackMat, false, tNode);
    const lapScreen = box('laptop_screen_lid', 0.32, 0.22, 0.012, lapX, tH + 0.11, lapZ - 0.11, blackMat, false, tNode);
    lapScreen.rotation.x = 0.24;
    const lapDisplay = BABYLON.MeshBuilder.CreatePlane('laptop_display_glow', { width: 0.30, height: 0.20 }, scene);
    lapDisplay.parent = lapScreen;
    lapDisplay.position = new BABYLON.Vector3(0, 0, 0.007);
    lapDisplay.material = screenGlow;

    // White Wireless Earphones resting next to laptop
    cyl('earphones_case', 0.05, 0.05, 0.025, lapX + 0.22, tH + 0.013, lapZ + 0.05, whitePlastic, false, tNode);

    // Smartphone with screen facing up
    box('smartphone', 0.075, 0.008, 0.15, lapX + 0.32, tH + 0.005, lapZ - 0.08, blackMat, false, tNode);

    // Student 2 Study Setup (Open spiral notebook & stationery)
    const nbX = tX + 0.42;
    const nbZ = tZ + 0.05;
    box('spiral_notebook', 0.24, 0.012, 0.32, nbX, tH + 0.006, nbZ, paperMat, false, tNode);
    // Spiral coil binding along edge
    cyl('notebook_coil', 0.012, 0.012, 0.32, nbX - 0.12, tH + 0.012, nbZ, metalGrey, false, tNode);

    // Pens & highlighter
    box('pen_blue', 0.01, 0.01, 0.14, nbX + 0.18, tH + 0.005, nbZ - 0.05, mat('pen_b', 0.12, 0.35, 0.85), false, tNode);
    box('highlighter_yel', 0.015, 0.012, 0.12, nbX + 0.20, tH + 0.006, nbZ + 0.08, mat('hi_y', 0.95, 0.88, 0.15, { emi: [0.3, 0.3, 0.05] }), false, tNode);

    // Water Tumbler / Flask
    cyl('water_flask', 0.07, 0.07, 0.22, tX + 0.85, tH + 0.11, tZ - 0.15, mat('flask', 0.82, 0.84, 0.86, { spec: 0.8 }), false, tNode);

    // Stack of Reference Textbooks with colorful bookmarks
    box('tbk_1', 0.22, 0.045, 0.28, tX - 0.85, tH + 0.023, tZ, mat('tbk_maroon', 0.50, 0.10, 0.12), false, tNode);
    box('tbk_2', 0.20, 0.040, 0.26, tX - 0.85, tH + 0.065, tZ, mat('tbk_blue', 0.15, 0.30, 0.60), false, tNode);


    // B. Secondary Study Table 2 (To the right of the pillar, X = 11.40, Z = 11.80)
    const t2X = 11.40;
    const t2W = 1.90;
    box('study_t2_top', t2W, 0.04, tD, t2X, tH - 0.02, tZ, woodTable, true, tNode);
    cyl('study2_leg_1', 0.045, 0.045, legH, t2X - t2W / 2 + 0.06, legH / 2, tZ - legZ, metalGrey, true, tNode);
    cyl('study2_leg_2', 0.045, 0.045, legH, t2X + t2W / 2 - 0.06, legH / 2, tZ - legZ, metalGrey, true, tNode);
    cyl('study2_leg_3', 0.045, 0.045, legH, t2X - t2W / 2 + 0.06, legH / 2, tZ + legZ, metalGrey, true, tNode);
    cyl('study2_leg_4', 0.045, 0.045, legH, t2X + t2W / 2 - 0.06, legH / 2, tZ + legZ, metalGrey, true, tNode);

    createMonoblocChair('chair_t2_1', t2X - 0.40, tZ + 0.65, Math.PI);
    createMonoblocChair('chair_t2_2', t2X + 0.40, tZ + 0.65, Math.PI);
    createMonoblocChair('chair_t2_3', t2X - 0.40, tZ - 0.65, 0);
    createMonoblocChair('chair_t2_4', t2X + 0.40, tZ - 0.65, 0);

    // Study accessories on Table 2
    box('t2_notebook', 0.22, 0.012, 0.28, t2X - 0.20, tH + 0.006, tZ, paperMat, false, tNode);
    cyl('t2_tumbler', 0.065, 0.065, 0.20, t2X + 0.40, tH + 0.10, tZ - 0.10, mat('t2_flask', 0.3, 0.6, 0.5), false, tNode);
  };
  buildStudyAreaForeground();


  // ─── 4. Structural Column with "OBSERVE SILENCE" (X = 8.80, Z = 11.80) ─────
  const buildSilenceColumn = () => {
    const colX = 8.80;
    const colZ = 11.80;
    const colW = 0.50;

    // Square white plaster column extending from floor to ceiling
    box('silence_pillar', colW, CH, colW, colX, CH / 2, colZ, whitePlaster, true);

    // Dark wood crown molding wrapping around the top of the pillar (Y = 2.92m)
    box('pillar_cornice', colW + 0.06, 0.12, colW + 0.06, colX, CH - 0.06, colZ, woodTrim);
    // Dark wood baseboard wrapping column base (Y = 0.06m)
    box('pillar_baseboard', colW + 0.04, 0.12, colW + 0.04, colX, 0.06, colZ, woodTrim);

    // Official "OBSERVE SILENCE" Plaque (North face towards entrance promenade)
    const plaqueW = 0.42;
    const plaqueH = 0.26;
    const plaqueY = 1.72;

    const plaqueBase = box('plaque_silence_base', plaqueW, plaqueH, 0.015, colX, plaqueY, colZ + colW / 2 + 0.008, whitePlastic);

    const dtSilence = new BABYLON.DynamicTexture('dt_silence_plaque_main', { width: 512, height: 320 }, scene, false);
    const sCtx = dtSilence.getContext();
    sCtx.fillStyle = '#ffffff';
    sCtx.fillRect(0, 0, 512, 320);

    // Bold double collegiate black border
    sCtx.lineWidth = 12;
    sCtx.strokeStyle = '#111111';
    sCtx.strokeRect(6, 6, 500, 308);

    sCtx.lineWidth = 3;
    sCtx.strokeRect(16, 16, 480, 288);

    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillStyle = '#111111';
    sCtx.font = 'bold 54px "Arial Black", Arial, sans-serif';
    sCtx.fillText('OBSERVE', 256, 95);
    sCtx.fillText('SILENCE', 256, 165);

    sCtx.fillStyle = '#7a1827';
    sCtx.font = 'bold 24px Arial, sans-serif';
    sCtx.fillText('LIBRARY STUDY AREA', 256, 240);
    dtSilence.update();

    const silenceMat = new BABYLON.StandardMaterial('mat_silence_plaque_main', scene);
    silenceMat.diffuseTexture = dtSilence;
    silenceMat.emissiveColor = new BABYLON.Color3(0.2, 0.2, 0.2);

    const silenceFace = BABYLON.MeshBuilder.CreatePlane('silence_face_mesh', { width: plaqueW - 0.01, height: plaqueH - 0.01 }, scene);
    silenceFace.parent = plaqueBase;
    silenceFace.position = new BABYLON.Vector3(0, 0, 0.009);
    silenceFace.material = silenceMat;

    // Blue & White Student Advisory Sheet Pinned Below Plaque
    const sheetW = plaqueW;
    const sheetH = 0.38;
    const sheetBase = box('sheet_advisory_base', sheetW, sheetH, 0.012, colX, plaqueY - 0.35, colZ + colW / 2 + 0.007, paperMat);

    const dtSheet = new BABYLON.DynamicTexture('dt_sheet_notice', { width: 512, height: 512 }, scene, false);
    const shCtx = dtSheet.getContext();
    shCtx.fillStyle = '#ffffff';
    shCtx.fillRect(0, 0, 512, 512);

    shCtx.fillStyle = '#1a4b8c'; // UB collegiate blue notice header
    shCtx.fillRect(10, 10, 492, 60);

    shCtx.fillStyle = '#ffffff';
    shCtx.font = 'bold 28px Arial, sans-serif';
    shCtx.textAlign = 'center';
    shCtx.fillText('LIBRARY GUIDELINES', 256, 50);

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

    const sheetMat = new BABYLON.StandardMaterial('mat_sheet_notice', scene);
    sheetMat.diffuseTexture = dtSheet;
    sheetMat.emissiveColor = new BABYLON.Color3(0.15, 0.15, 0.15);

    const sheetFace = BABYLON.MeshBuilder.CreatePlane('sheet_face_mesh', { width: sheetW - 0.01, height: sheetH - 0.01 }, scene);
    sheetFace.parent = sheetBase;
    sheetFace.position = new BABYLON.Vector3(0, 0, 0.007);
    sheetFace.material = sheetMat;
  };
  buildSilenceColumn();


  // ─── 5. Suspended Overhead Signs ───────────────────────────────────────────
  const createSignboard = (name, title, subtitle, posX, posZ, width = 1.80, height = 0.42) => {
    const signY = 2.45;
    const signD = 0.035;

    const signBase = box(`${name}_board`, width, height, signD, posX, signY, posZ, whitePlaster);

    const dt = new BABYLON.DynamicTexture(`dt_sign_${name}`, { width: 1024, height: 256 }, scene, false);
    const ctx = dt.getContext();

    // Clean white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 1024, 256);

    // Maroon Outer Border
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#7a1827';
    ctx.strokeRect(7, 7, 1010, 242);

    // Gold Inner Pinstripe
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#c49a18';
    ctx.strokeRect(18, 18, 988, 220);

    // Text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7a1827';

    if (subtitle) {
      ctx.font = 'bold 72px "Arial Black", Arial, sans-serif';
      ctx.fillText(title, 512, 95);
      ctx.font = 'bold 44px Arial, sans-serif';
      ctx.fillStyle = '#9c1c30';
      ctx.fillText(subtitle, 512, 175);
    } else {
      ctx.font = 'bold 84px "Arial Black", Arial, sans-serif';
      ctx.fillText(title, 512, 128);
    }
    dt.update();

    const signMat = new BABYLON.StandardMaterial(`mat_${name}_sign`, scene);
    signMat.diffuseTexture = dt;
    signMat.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    signMat.emissiveColor = new BABYLON.Color3(0.2, 0.2, 0.2);

    // Front face (facing North toward entrance)
    const frontPlane = BABYLON.MeshBuilder.CreatePlane(`${name}_front`, { width: width - 0.01, height: height - 0.01 }, scene);
    frontPlane.parent = signBase;
    frontPlane.position = new BABYLON.Vector3(0, 0, signD / 2 + 0.002);
    frontPlane.material = signMat;

    // Back face (facing South)
    const backPlane = BABYLON.MeshBuilder.CreatePlane(`${name}_back`, { width: width - 0.01, height: height - 0.01 }, scene);
    backPlane.parent = signBase;
    backPlane.position = new BABYLON.Vector3(0, 0, -signD / 2 - 0.002);
    backPlane.rotation.y = Math.PI;
    backPlane.material = signMat;

    // Thin steel wire suspension rods reaching ceiling (Y = 3.0m)
    const rodH = CH - (signY + height / 2);
    const rodY = signY + height / 2 + rodH / 2;
    cyl(`${name}_rod_l`, 0.015, 0.015, rodH, posX - width * 0.38, rodY, posZ, metalGrey);
    cyl(`${name}_rod_r`, 0.015, 0.015, rodH, posX + width * 0.38, rodY, posZ, metalGrey);
  };

  // Sign A: "THESES (Undergraduate)" suspended right next to the pillar at X = 7.90, Z = 11.80
  createSignboard('theses_main', 'THESES', '(Undergraduate)', 7.80, 11.80, 1.45, 0.38);

  // Sign B: "GENERAL REFERENCES" suspended above the metal stacks aisle at X = 12.50, Z = 13.00
  createSignboard('gen_ref_main', 'GENERAL REFERENCES', null, 12.50, 13.00, 1.95, 0.44);


  // ─── 6. Ceiling Climate Fixtures & Lighting ────────────────────────────────
  const buildCeilingFixtures = () => {
    // Oscillating Orbital Ceiling Fans (Wire cage with angled blades)
    const fanCoords = [
      { x: 5.20, z: 10.50 },
      { x: 9.50, z: 9.50 },
    ];

    fanCoords.forEach((fp, fIdx) => {
      const fNode = new BABYLON.TransformNode(`fan_node_${fIdx}`, scene);
      fNode.parent = root;

      const fY = 2.65;
      // Drop rod & ceiling mount
      cyl(`fan_rod_${fIdx}`, 0.03, 0.03, 0.35, fp.x, CH - 0.175, fp.z, whitePlastic, false, fNode);
      // Motor sphere/cylinder
      cyl(`fan_motor_${fIdx}`, 0.18, 0.18, 0.12, fp.x, fY, fp.z, whitePlastic, false, fNode);
      // Outer circular wire cage
      cyl(`fan_cage_${fIdx}`, 0.52, 0.52, 0.06, fp.x, fY - 0.06, fp.z, mat(`fan_cage_mat_${fIdx}`, 0.92, 0.92, 0.92, { spec: 0.5 }), false, fNode, 24);
      // Central blade hub & 3 angled blades
      cyl(`fan_hub_${fIdx}`, 0.08, 0.08, 0.04, fp.x, fY - 0.06, fp.z, mat(`fan_hub_${fIdx}`, 0.35, 0.35, 0.40), false, fNode);
      for (let b = 0; b < 3; b++) {
        const blade = box(`fan_blade_${fIdx}_${b}`, 0.20, 0.01, 0.06, fp.x, fY - 0.06, fp.z, mat(`fan_bl_${fIdx}`, 0.85, 0.88, 0.90), false, fNode);
        blade.rotation.y = (b * Math.PI * 2) / 3;
      }
    });

    // Recessed Fluorescent Ceiling Troffers with Glowing Diffusers
    const trofferCoords = [
      { x: 4.5, z: 7.5 },
      { x: 7.5, z: 7.5 },
      { x: 4.5, z: 11.8 },
      { x: 7.5, z: 11.8 },
      { x: 11.5, z: 7.5 },
      { x: 11.5, z: 11.8 },
    ];

    trofferCoords.forEach((tc, tIdx) => {
      // Sheet metal bezel
      box(`troffer_bz_${tIdx}`, 0.64, 0.02, 1.24, tc.x, CH - 0.01, tc.z, metalGrey);
      // Glowing diffuser
      box(`troffer_df_${tIdx}`, 0.56, 0.01, 1.16, tc.x, CH - 0.02, tc.z, trofferLight);
    });
  };
  buildCeilingFixtures();

  return root;
}
