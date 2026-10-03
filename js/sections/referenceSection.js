/**
 * referenceSection.js — Authentic UB LRC General References and Thesis Section.
 *
 * Faithfully recreates the real reference and thesis archives area
 * (user reference photos media_1791030613366.png & media_1791030618528.png):
 *   1. Overhead suspended signboards:
 *      - "GENERAL REFERENCES" (central stacks aisle)
 *      - "THESES (Undergraduate)" (thesis archives area)
 *   2. Rich dark mahogany divider counter / barrier wall along west walkway
 *      with acrylic tent signs ("PLEASE RETURN BOOKS HERE").
 *   3. Metal bookshelf end-caps with official laminated placards:
 *      - "THIS SECTION FOLLOWS OPEN SHELF SYSTEM" (with UB crest & guidelines)
 *      - Shelf classification ranges (Dewey decimal categories).
 *   4. Dedicated perimeter bookcases filled with uniform bound Undergraduate
 *      Theses & Dissertations (maroon hardcovers with gold spine bands).
 *   5. Reference study tables with UB maroon monobloc chairs, open laptops,
 *      spiral notebooks, water bottles, and stationery.
 *   6. Structural column fitted with official "OBSERVE SILENCE" plaque.
 *   7. White oscillating ceiling/orbital fans, wall-mounted split-type AC unit,
 *      and fluorescent ceiling troffers.
 */

import { CH } from '../layout/anchors.js';

export function buildReferenceSection(scene, parent) {
  const root = new BABYLON.TransformNode('general_references_section', scene);
  root.parent = parent;

  // ── Material Helpers ────────────────────────────────────────────────────────
  const mat = (name, r, g, b, { spec = 0.05, power = 16, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_ref_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  const woodMahogany = mat('wood_mahogany', 0.38, 0.18, 0.10, { spec: 0.25, power: 36 });
  const woodDark     = mat('wood_dark',     0.28, 0.13, 0.07, { spec: 0.18, power: 28 });
  const woodTable    = mat('wood_table',    0.46, 0.25, 0.14, { spec: 0.22, power: 32 });
  const maroonChair  = mat('maroon_chair',  0.44, 0.08, 0.12, { spec: 0.30, power: 40 });
  const metalGrey    = mat('metal_grey',    0.35, 0.36, 0.38, { spec: 0.50, power: 48 });
  const whitePlaster = mat('white_plaster', 0.94, 0.94, 0.92, { emi: [0.15, 0.15, 0.14] });
  const whitePlastic = mat('white_plastic', 0.92, 0.92, 0.90, { spec: 0.40, power: 32 });
  const blackMat     = mat('black',         0.08, 0.08, 0.09, { spec: 0.30, power: 32 });
  const thesisMaroon = mat('thesis_maroon', 0.40, 0.06, 0.10, { spec: 0.25, power: 32 });
  const goldFoil     = mat('gold_foil',     0.82, 0.68, 0.24, { spec: 0.85, power: 64 });
  const paperMat     = mat('paper',         0.96, 0.95, 0.92, { emi: [0.10, 0.10, 0.10] });
  const trofferLight = mat('troffer_light', 1.00, 0.98, 0.92, { emi: [0.95, 0.95, 0.90] });
  const screenGlow   = mat('screen_glow',   0.10, 0.18, 0.28, { emi: [0.12, 0.22, 0.35], spec: 0.6 });

  // ── Primitive Box Helper ───────────────────────────────────────────────────
  const box = (name, w, h, d, x, y, z, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('ref_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(x, y, z);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, x, y, z, m, coll = false, par = root, tess = 16) => {
    const c = BABYLON.MeshBuilder.CreateCylinder('ref_' + name, {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(x, y, z);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  // ── Section Hitbox & Registration ──────────────────────────────────────────
  const sectionTrigger = BABYLON.MeshBuilder.CreateBox('section_ref_trigger', {
    width: 13.0, height: 2.8, depth: 10.5
  }, scene);
  sectionTrigger.parent = root;
  sectionTrigger.position = new BABYLON.Vector3(7.0, 1.4, 8.0);
  sectionTrigger.isVisible = false;
  sectionTrigger.checkCollisions = false;
  sectionTrigger.metadata = {
    type: 'section',
    id: 'section_reference',
    label: 'General References & Thesis Section',
  };

  // ─── 1. Overhead Suspended Signboards ──────────────────────────────────────
  const createSignboard = (name, title, subtitle, posX, posZ) => {
    const signW = 1.95;
    const signH = 0.44;
    const signD = 0.04;
    const signY = 2.40;

    const signBase = box(`${name}_board`, signW, signH, signD, posX, signY, posZ, whitePlaster);

    // Dynamic Texture for high-resolution collegiate lettering
    const dt = new BABYLON.DynamicTexture(`dt_sign_${name}`, { width: 1024, height: 256 }, scene, false);
    const ctx = dt.getContext();

    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 1024, 256);

    // Maroon Outer Border
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#7a1827';
    ctx.strokeRect(7, 7, 1010, 242);

    // Gold Inner Accent Line
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#c49a18';
    ctx.strokeRect(18, 18, 988, 220);

    // Title text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7a1827';

    if (subtitle) {
      ctx.font = 'bold 70px "Arial Black", Arial, sans-serif';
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

    // Front face
    const frontPlane = BABYLON.MeshBuilder.CreatePlane(`${name}_front`, { width: signW - 0.01, height: signH - 0.01 }, scene);
    frontPlane.parent = signBase;
    frontPlane.position = new BABYLON.Vector3(0, 0, -signD / 2 - 0.002);
    frontPlane.material = signMat;

    // Back face (rotated 180° around Y so readable from both north and south)
    const backPlane = BABYLON.MeshBuilder.CreatePlane(`${name}_back`, { width: signW - 0.01, height: signH - 0.01 }, scene);
    backPlane.parent = signBase;
    backPlane.position = new BABYLON.Vector3(0, 0, signD / 2 + 0.002);
    backPlane.rotation.y = Math.PI;
    backPlane.material = signMat;

    // Suspension steel wire rods reaching ceiling
    const rodH = CH - (signY + signH / 2);
    const rodY = signY + signH / 2 + rodH / 2;
    cyl(`${name}_rod_l`, 0.015, 0.015, rodH, posX - signW * 0.38, rodY, posZ, metalGrey);
    cyl(`${name}_rod_r`, 0.015, 0.015, rodH, posX + signW * 0.38, rodY, posZ, metalGrey);
  };

  // Sign 1: GENERAL REFERENCES (Central stacks aisle)
  createSignboard('gen_ref', 'GENERAL REFERENCES', null, 5.0, 13.0);

  // Sign 2: THESES (Undergraduate) (Theses & dissertation archive aisle)
  createSignboard('theses', 'THESES', '(Undergraduate)', 9.0, 13.0);


  // ─── 2. Wooden Divider Counter / Barrier Wall ──────────────────────────────
  // Authentic mahogany counter separating the main west walkway from stacks
  const buildDividerCounter = () => {
    const counterX = 0.55;
    const counterH = 1.05;
    const counterD = 0.46;

    // Segment A (South): Z 4.0 to 7.8 (Length 3.8m)
    const lenA = 3.8;
    const zA = 4.0 + lenA / 2; // 5.9
    // Main body
    box('counter_a_body', counterD - 0.06, counterH - 0.04, lenA, counterX, (counterH - 0.04) / 2, zA, woodDark, true);
    // Beveled counter top
    box('counter_a_top', counterD, 0.04, lenA + 0.04, counterX, counterH - 0.02, zA, woodMahogany, true);
    // Base kickboard
    box('counter_a_kick', counterD - 0.04, 0.10, lenA, counterX, 0.05, zA, blackMat);

    // Segment B (North): Z 9.2 to 13.4 (Length 4.2m)
    // Leaves a generous 1.4m wide entryway between Z 7.8 and 9.2 for comfortable player walking!
    const lenB = 4.2;
    const zB = 9.2 + lenB / 2; // 11.3
    box('counter_b_body', counterD - 0.06, counterH - 0.04, lenB, counterX, (counterH - 0.04) / 2, zB, woodDark, true);
    box('counter_b_top', counterD, 0.04, lenB + 0.04, counterX, counterH - 0.02, zB, woodMahogany, true);
    box('counter_b_kick', counterD - 0.04, 0.10, lenB, counterX, 0.05, zB, blackMat);

    // Tabletop Acrylic Tent Sign: "PLEASE RETURN BOOKS HERE" (Photo media_1791030613366.png)
    const signZ = 10.5;
    const tentH = 0.16;
    const tentW = 0.32;
    const tentSign = box('return_tent_wedge', 0.14, tentH, tentW, counterX, counterH + tentH / 2, signZ, whitePlastic);

    const tentDT = new BABYLON.DynamicTexture('dt_tent_return', { width: 512, height: 256 }, scene, false);
    const tCtx = tentDT.getContext();
    tCtx.fillStyle = '#ffffff';
    tCtx.fillRect(0, 0, 512, 256);
    tCtx.fillStyle = '#7a1827';
    tCtx.fillRect(0, 0, 512, 48);
    tCtx.fillStyle = '#ffffff';
    tCtx.font = 'bold 24px Arial, sans-serif';
    tCtx.textAlign = 'center';
    tCtx.fillText('UNIVERSITY OF BATANGAS', 256, 32);

    tCtx.fillStyle = '#7a1827';
    tCtx.font = 'bold 36px Arial, sans-serif';
    tCtx.fillText('PLEASE RETURN', 256, 110);
    tCtx.fillText('BOOKS HERE', 256, 158);

    tCtx.fillStyle = '#333333';
    tCtx.font = 'italic 20px Arial, sans-serif';
    tCtx.fillText('Library staff will re-shelve used materials', 256, 210);
    tentDT.update();

    const tentMat = new BABYLON.StandardMaterial('mat_tent_return', scene);
    tentMat.diffuseTexture = tentDT;
    tentMat.emissiveColor = new BABYLON.Color3(0.2, 0.2, 0.2);

    const tentFaceWest = BABYLON.MeshBuilder.CreatePlane('tent_face_w', { width: tentW, height: tentH }, scene);
    tentFaceWest.parent = tentSign;
    tentFaceWest.position = new BABYLON.Vector3(-0.071, 0, 0);
    tentFaceWest.rotation.y = -Math.PI / 2;
    tentFaceWest.material = tentMat;

    const tentFaceEast = BABYLON.MeshBuilder.CreatePlane('tent_face_e', { width: tentW, height: tentH }, scene);
    tentFaceEast.parent = tentSign;
    tentFaceEast.position = new BABYLON.Vector3(0.071, 0, 0);
    tentFaceEast.rotation.y = Math.PI / 2;
    tentFaceEast.material = tentMat;

    // Small stack of returned books resting on the counter
    const rColors = [
      mat('ret_bk1', 0.15, 0.28, 0.55),
      mat('ret_bk2', 0.55, 0.18, 0.12),
      mat('ret_bk3', 0.20, 0.48, 0.25),
    ];
    rColors.forEach((c, idx) => {
      box(`ret_book_${idx}`, 0.22, 0.035, 0.28, counterX, counterH + 0.02 + idx * 0.038, signZ + 0.45 + (idx % 2) * 0.02, c);
    });
  };
  buildDividerCounter();


  // ─── 3. Open Shelf System End-Cap Signs on Metal Bookshelves ───────────────
  // Replicates the authentic UB laminate signs seen in media_1791030613366.png
  const buildOpenShelfEndCaps = () => {
    // Generate the official "THIS SECTION FOLLOWS OPEN SHELF SYSTEM" dynamic texture
    const dtOpenShelf = new BABYLON.DynamicTexture('dt_open_shelf', { width: 512, height: 768 }, scene, false);
    const ctx = dtOpenShelf.getContext();

    // White background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 768);

    // Maroon header banner
    ctx.fillStyle = '#7a1827';
    ctx.fillRect(16, 16, 480, 110);

    // Gold UB trim line
    ctx.fillStyle = '#c49a18';
    ctx.fillRect(16, 126, 480, 8);

    // Header text
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText('UNIVERSITY OF BATANGAS', 256, 58);
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText('LEARNING RESOURCE CENTER', 256, 96);

    // Golden book / badge emblem
    ctx.fillStyle = '#c49a18';
    ctx.beginPath();
    ctx.arc(256, 195, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a1827';
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.fillText('UB', 256, 206);

    // Notice title
    ctx.fillStyle = '#7a1827';
    ctx.font = 'bold 30px "Arial Black", Arial, sans-serif';
    ctx.fillText('THIS SECTION FOLLOWS', 256, 280);
    ctx.font = 'bold 36px "Arial Black", Arial, sans-serif';
    ctx.fillStyle = '#a61c32';
    ctx.fillText('OPEN SHELF SYSTEM', 256, 325);

    // Horizontal divider
    ctx.strokeStyle = '#dddddd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, 355);
    ctx.lineTo(472, 355);
    ctx.stroke();

    // Guidelines bullet points
    ctx.textAlign = 'left';
    ctx.fillStyle = '#222222';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText('• Free shelf browsing permitted', 50, 400);
    ctx.fillText('• Handle reference materials with care', 50, 445);
    ctx.fillText('• Do not re-shelve after use', 50, 490);
    ctx.fillText('• Place used books on return desk', 50, 535);
    ctx.fillText('• Strictly library use only for theses', 50, 580);

    // Footer notice box
    ctx.fillStyle = '#f8f4ec';
    ctx.fillRect(36, 620, 440, 110);
    ctx.strokeStyle = '#c49a18';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 620, 440, 110);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#7a1827';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText('GENERAL REFERENCES & THESIS', 256, 658);
    ctx.font = 'italic 18px Arial, sans-serif';
    ctx.fillStyle = '#444444';
    ctx.fillText('Surrender Student ID when consulting items', 256, 695);

    dtOpenShelf.update();

    const openShelfMat = new BABYLON.StandardMaterial('mat_open_shelf_placard', scene);
    openShelfMat.diffuseTexture = dtOpenShelf;
    openShelfMat.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    openShelfMat.emissiveColor = new BABYLON.Color3(0.15, 0.15, 0.15);

    // Shelf columns North end-cap positions: X in [2, 4, 6, 8, 10, 12], Z = 12.85
    const shelfX = [2.0, 4.0, 6.0, 8.0, 10.0, 12.0];
    shelfX.forEach((x, i) => {
      // White backing plate mounted flush to outer end frame of bookshelf
      const placard = box(`shelf_cap_${i}`, 0.44, 0.64, 0.015, x, 1.35, 12.86, whitePlastic);
      const face = BABYLON.MeshBuilder.CreatePlane(`shelf_cap_face_${i}`, { width: 0.43, height: 0.63 }, scene);
      face.parent = placard;
      face.position = new BABYLON.Vector3(0, 0, 0.009);
      face.material = openShelfMat;
    });
  };
  buildOpenShelfEndCaps();


  // ─── 4. Dedicated Perimeter Theses Bookcases ───────────────────────────────
  // Authentic dark wood bookcases along east perimeter wall with uniform maroon thesis volumes
  const buildThesisBookcases = () => {
    const caseW = 1.35;
    const caseH = 2.10;
    const caseD = 0.36;
    const caseX = 13.30; // East perimeter wall

    const zPositions = [3.2, 5.0, 6.8];

    zPositions.forEach((cz, cIdx) => {
      const bc = new BABYLON.TransformNode(`thesis_case_${cIdx}`, scene);
      bc.parent = root;

      // Outer frame
      box(`bc_${cIdx}_back`, caseW, caseH, 0.02, caseX, caseH / 2, cz, woodDark, true, bc);
      box(`bc_${cIdx}_left`, 0.03, caseH, caseD, caseX, caseH / 2, cz - caseW / 2 + 0.015, woodDark, true, bc);
      box(`bc_${cIdx}_right`, 0.03, caseH, caseD, caseX, caseH / 2, cz + caseW / 2 - 0.015, woodDark, true, bc);
      box(`bc_${cIdx}_top`, caseD, 0.03, caseW, caseX - caseD / 2 + 0.015, caseH, cz, woodMahogany, true, bc);
      box(`bc_${cIdx}_bot`, caseD, 0.04, caseW, caseX - caseD / 2 + 0.015, 0.02, cz, woodDark, true, bc);

      // 4 Internal horizontal shelves
      const shelfHeights = [0.44, 0.86, 1.28, 1.70];
      shelfHeights.forEach((sy, sIdx) => {
        box(`bc_${cIdx}_shelf_${sIdx}`, caseD - 0.02, 0.025, caseW - 0.06, caseX - (caseD - 0.02) / 2, sy, cz, woodDark, true, bc);

        // Populate shelf with uniform dark maroon hardbound Undergraduate Theses
        const numBooks = 14;
        const bookW = (caseW - 0.12) / numBooks;
        const startZ = cz - caseW / 2 + 0.06 + bookW / 2;

        for (let b = 0; b < numBooks; b++) {
          const bkZ = startZ + b * bookW;
          const bkH = 0.28 + ((b * 7) % 5) * 0.01;
          const bkD = caseD - 0.08;
          const bkX = caseX - bkD / 2 - 0.02;

          // Main thesis block (maroon hardbound)
          box(`thesis_${cIdx}_${sIdx}_${b}`, bkD, bkH, bookW * 0.90, bkX, sy + bkH / 2 + 0.012, bkZ, thesisMaroon, false, bc);

          // Gold embossed spine bands (2 thin stripes on each thesis spine)
          const spineX = bkX - bkD / 2 - 0.001;
          box(`gold_band_top_${cIdx}_${sIdx}_${b}`, 0.004, 0.012, bookW * 0.88, spineX, sy + bkH * 0.82, bkZ, goldFoil, false, bc);
          box(`gold_band_bot_${cIdx}_${sIdx}_${b}`, 0.004, 0.012, bookW * 0.88, spineX, sy + bkH * 0.20, bkZ, goldFoil, false, bc);
        }
      });
    });
  };
  buildThesisBookcases();


  // ─── 5. Reference Study Tables & Maroon Monobloc Chairs ───────────────────
  // Recreates the study desk setup seen in user photo media_1791030618528.png
  const buildStudyDesks = () => {
    const tablePositions = [
      { x: 5.0, z: 2.1 },
      { x: 9.0, z: 2.1 },
    ];

    tablePositions.forEach((tp, tIdx) => {
      const tbl = new BABYLON.TransformNode(`study_table_${tIdx}`, scene);
      tbl.parent = root;

      const tW = 1.70;
      const tD = 0.90;
      const tH = 0.74;

      // Tabletop with rich wood grain finish
      box(`tbl_${tIdx}_top`, tW, 0.04, tD, tp.x, tH - 0.02, tp.z, woodTable, true, tbl);

      // Tubular dark grey metal legs
      const legR = 0.025;
      const legH = tH - 0.04;
      const legXOff = tW / 2 - 0.06;
      const legZOff = tD / 2 - 0.06;

      cyl(`tbl_${tIdx}_leg_1`, legR * 2, legR * 2, legH, tp.x - legXOff, legH / 2, tp.z - legZOff, metalGrey, true, tbl);
      cyl(`tbl_${tIdx}_leg_2`, legR * 2, legR * 2, legH, tp.x + legXOff, legH / 2, tp.z - legZOff, metalGrey, true, tbl);
      cyl(`tbl_${tIdx}_leg_3`, legR * 2, legR * 2, legH, tp.x - legXOff, legH / 2, tp.z + legZOff, metalGrey, true, tbl);
      cyl(`tbl_${tIdx}_leg_4`, legR * 2, legR * 2, legH, tp.x + legXOff, legH / 2, tp.z + legZOff, metalGrey, true, tbl);

      // Authentic UB Maroon Monobloc Chairs
      const chairOffsets = [
        { dx: -0.45, dz: -0.65, rotY: 0 },
        { dx:  0.45, dz: -0.65, rotY: 0 },
        { dx: -0.45, dz:  0.65, rotY: Math.PI },
        { dx:  0.45, dz:  0.65, rotY: Math.PI },
      ];

      chairOffsets.forEach((co, cIdx) => {
        const chair = new BABYLON.TransformNode(`chair_${tIdx}_${cIdx}`, scene);
        chair.parent = tbl;
        chair.position = new BABYLON.Vector3(tp.x + co.dx, 0, tp.z + co.dz);
        chair.rotation.y = co.rotY;

        const seatH = 0.44;
        // Seat
        box(`c_seat_${tIdx}_${cIdx}`, 0.44, 0.035, 0.42, 0, seatH, 0, maroonChair, true, chair);
        // Backrest (slanted slightly)
        const back = box(`c_back_${tIdx}_${cIdx}`, 0.44, 0.42, 0.03, 0, seatH + 0.22, 0.19, maroonChair, true, chair);
        back.rotation.x = -0.12;
        // 4 Legs
        const cLegH = seatH - 0.02;
        cyl(`c_leg1_${tIdx}_${cIdx}`, 0.025, 0.02, cLegH, -0.18, cLegH / 2, -0.16, maroonChair, true, chair);
        cyl(`c_leg2_${tIdx}_${cIdx}`, 0.025, 0.02, cLegH,  0.18, cLegH / 2, -0.16, maroonChair, true, chair);
        cyl(`c_leg3_${tIdx}_${cIdx}`, 0.025, 0.02, cLegH, -0.18, cLegH / 2,  0.16, maroonChair, true, chair);
        cyl(`c_leg4_${tIdx}_${cIdx}`, 0.025, 0.02, cLegH,  0.18, cLegH / 2,  0.16, maroonChair, true, chair);
      });

      // Study props on Table 1 (Photo media_1791030618528.png)
      if (tIdx === 0) {
        // Open Laptop
        const lapX = tp.x - 0.40;
        const lapZ = tp.z;
        box('lap_base', 0.32, 0.015, 0.24, lapX, tH + 0.008, lapZ, blackMat, false, tbl);
        const screen = box('lap_screen', 0.32, 0.22, 0.012, lapX, tH + 0.11, lapZ + 0.11, blackMat, false, tbl);
        screen.rotation.x = -0.22;
        // Glowing LCD panel
        const screenPanel = BABYLON.MeshBuilder.CreatePlane('lap_panel', { width: 0.30, height: 0.20 }, scene);
        screenPanel.parent = screen;
        screenPanel.position = new BABYLON.Vector3(0, 0, -0.007);
        screenPanel.material = screenGlow;

        // Open Spiral Research Notebook
        box('spiral_notebook', 0.22, 0.012, 0.28, tp.x + 0.15, tH + 0.006, lapZ + 0.05, paperMat, false, tbl);

        // Water Tumbler / Thermal Flask
        cyl('water_bottle', 0.07, 0.07, 0.22, tp.x + 0.45, tH + 0.11, lapZ - 0.15, metalGrey, false, tbl);

        // Stacks of reference research volumes with paper bookmarks
        box('ref_volume_1', 0.24, 0.045, 0.30, tp.x + 0.40, tH + 0.023, lapZ + 0.15, mat('ref_bk_blue', 0.12, 0.24, 0.52), false, tbl);
        box('ref_volume_2', 0.22, 0.042, 0.28, tp.x + 0.40, tH + 0.067, lapZ + 0.15, mat('ref_bk_red', 0.58, 0.14, 0.15), false, tbl);
      }
    });
  };
  buildStudyDesks();


  // ─── 6. Architectural Pillar with "OBSERVE SILENCE" Plaque ─────────────────
  // Authentic structural column as seen in media_1791030613366.png
  const buildPillarWithSilencePlaque = () => {
    const colX = 0.55;
    const colZ = 13.65;
    const colW = 0.42;

    // Square white plaster column to ceiling
    box('col_silence', colW, CH, colW, colX, CH / 2, colZ, whitePlaster, true);

    // Official "OBSERVE SILENCE" Plaque (Facing North towards lobby/promenade)
    const plaqueW = 0.38;
    const plaqueH = 0.24;
    const plaqueY = 1.72;

    const plaqueBase = box('plaque_silence_base', plaqueW, plaqueH, 0.015, colX, plaqueY, colZ + colW / 2 + 0.008, whitePlastic);

    const dtSilence = new BABYLON.DynamicTexture('dt_silence_plaque', { width: 512, height: 320 }, scene, false);
    const sCtx = dtSilence.getContext();
    sCtx.fillStyle = '#ffffff';
    sCtx.fillRect(0, 0, 512, 320);

    // Bold collegiate double black border
    sCtx.lineWidth = 10;
    sCtx.strokeStyle = '#111111';
    sCtx.strokeRect(6, 6, 500, 308);

    sCtx.lineWidth = 3;
    sCtx.strokeRect(16, 16, 480, 288);

    // Text: OBSERVE SILENCE
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillStyle = '#111111';
    sCtx.font = 'bold 52px "Arial Black", Arial, sans-serif';
    sCtx.fillText('OBSERVE', 256, 100);
    sCtx.fillText('SILENCE', 256, 170);

    // Subtext
    sCtx.fillStyle = '#7a1827';
    sCtx.font = 'bold 22px Arial, sans-serif';
    sCtx.fillText('LIBRARY STUDY AREA', 256, 240);
    dtSilence.update();

    const silenceMat = new BABYLON.StandardMaterial('mat_silence_plaque', scene);
    silenceMat.diffuseTexture = dtSilence;
    silenceMat.emissiveColor = new BABYLON.Color3(0.2, 0.2, 0.2);

    const silenceFace = BABYLON.MeshBuilder.CreatePlane('silence_face', { width: plaqueW - 0.01, height: plaqueH - 0.01 }, scene);
    silenceFace.parent = plaqueBase;
    silenceFace.position = new BABYLON.Vector3(0, 0, 0.009);
    silenceFace.material = silenceMat;

    // Student advisory bulletin board pinned below plaque
    const bulletinBase = box('bulletin_base', plaqueW, 0.40, 0.012, colX, plaqueY - 0.36, colZ + colW / 2 + 0.007, paperMat);
    const dtBulletin = new BABYLON.DynamicTexture('dt_bulletin', { width: 512, height: 512 }, scene, false);
    const bCtx = dtBulletin.getContext();
    bCtx.fillStyle = '#faf8f2';
    bCtx.fillRect(0, 0, 512, 512);
    bCtx.lineWidth = 4;
    bCtx.strokeStyle = '#c49a18';
    bCtx.strokeRect(4, 4, 504, 504);
    bCtx.fillStyle = '#7a1827';
    bCtx.font = 'bold 30px Arial, sans-serif';
    bCtx.textAlign = 'center';
    bCtx.fillText('LIBRARY ADVISORY', 256, 50);
    bCtx.textAlign = 'left';
    bCtx.fillStyle = '#222222';
    bCtx.font = '22px Arial, sans-serif';
    bCtx.fillText('1. Turn mobile phones to silent', 40, 120);
    bCtx.fillText('2. No food or open drinks inside', 40, 180);
    bCtx.fillText('3. Log out after using terminals', 40, 240);
    bCtx.fillText('4. Return reference books to counter', 40, 300);
    bCtx.fillText('5. Academic consultations: loc 703', 40, 360);
    bCtx.fillStyle = '#7a1827';
    bCtx.font = 'bold 22px Arial, sans-serif';
    bCtx.textAlign = 'center';
    bCtx.fillText('University of Batangas LRC', 256, 450);
    dtBulletin.update();

    const bulletinMat = new BABYLON.StandardMaterial('mat_bulletin', scene);
    bulletinMat.diffuseTexture = dtBulletin;
    bulletinMat.emissiveColor = new BABYLON.Color3(0.15, 0.15, 0.15);

    const bulletinFace = BABYLON.MeshBuilder.CreatePlane('bulletin_face', { width: plaqueW - 0.01, height: 0.39 }, scene);
    bulletinFace.parent = bulletinBase;
    bulletinFace.position = new BABYLON.Vector3(0, 0, 0.007);
    bulletinFace.material = bulletinMat;
  };
  buildPillarWithSilencePlaque();


  // ─── 7. Ceiling Orbital Fans & Split AC Climate Unit ───────────────────────
  const buildClimateFixtures = () => {
    // Orbital oscillating ceiling fans (Photos media_1791030613366.png & media_1791030618528.png)
    const fanPositions = [
      { x: 5.0, z: 8.0 },
      { x: 9.0, z: 8.0 },
    ];

    fanPositions.forEach((fp, fIdx) => {
      const fanNode = new BABYLON.TransformNode(`fan_${fIdx}`, scene);
      fanNode.parent = root;

      const fanY = 2.65;
      // Ceiling mount bracket & drop rod
      cyl(`fan_rod_${fIdx}`, 0.03, 0.03, 0.35, fp.x, CH - 0.175, fp.z, whitePlastic, false, fanNode);
      // Motor housing sphere/cylinder
      cyl(`fan_motor_${fIdx}`, 0.18, 0.18, 0.12, fp.x, fanY, fp.z, whitePlastic, false, fanNode);
      // Outer circular wire cage
      cyl(`fan_cage_${fIdx}`, 0.52, 0.52, 0.06, fp.x, fanY - 0.06, fp.z, mat(`fan_wire_${fIdx}`, 0.95, 0.95, 0.95, { spec: 0.5 }), false, fanNode, 24);
      // Central blade hub
      cyl(`fan_hub_${fIdx}`, 0.08, 0.08, 0.04, fp.x, fanY - 0.06, fp.z, mat(`fan_hub_mat_${fIdx}`, 0.4, 0.4, 0.45), false, fanNode);
      // 3 angled fan blades
      for (let b = 0; b < 3; b++) {
        const blade = box(`blade_${fIdx}_${b}`, 0.20, 0.01, 0.06, fp.x, fanY - 0.06, fp.z, mat(`fan_blade_${fIdx}`, 0.85, 0.88, 0.90), false, fanNode);
        blade.rotation.y = (b * Math.PI * 2) / 3;
      }
    });

    // Wall-mounted Split AC Unit (High on east wall beam)
    const acX = 13.44;
    const acZ = 5.5;
    const acY = 2.50;
    const acW = 1.05;
    const acH = 0.34;
    const acD = 0.24;

    const acBody = box('ac_split_unit', acD, acH, acW, acX - acD / 2, acY, acZ, whitePlastic, true);
    // Front intake air grille
    box('ac_grille', 0.01, acH * 0.40, acW * 0.88, acX - acD - 0.005, acY + 0.06, acZ, mat('ac_grille_mat', 0.78, 0.80, 0.82));
    // Bottom louver / air flap
    box('ac_louver', 0.04, 0.015, acW * 0.86, acX - acD * 0.75, acY - acH / 2 + 0.03, acZ, mat('ac_louver_mat', 0.88, 0.90, 0.92));
    // LED display (Green 22°C glow)
    box('ac_led', 0.01, 0.03, 0.06, acX - acD - 0.005, acY - 0.04, acZ + 0.35, mat('ac_led_mat', 0.1, 0.9, 0.2, { emi: [0.1, 0.9, 0.2] }));

    // Insulated conduit line dropping down along the wall
    cyl('ac_pipe_v', 0.04, 0.04, acY - 0.20, acX - 0.03, (acY - 0.20) / 2, acZ + acW / 2 + 0.05, whitePlastic);
  };
  buildClimateFixtures();


  // ─── 8. Recessed Ceiling Light Troffers ─────────────────────────────────────
  // Fluorescent troffers aligned with aisles and desks (Y = 2.98m)
  const trofferCoords = [
    { x: 5.0, z: 4.0 },
    { x: 5.0, z: 8.0 },
    { x: 5.0, z: 12.0 },
    { x: 9.0, z: 4.0 },
    { x: 9.0, z: 8.0 },
    { x: 9.0, z: 12.0 },
  ];

  trofferCoords.forEach((tc, tIdx) => {
    // Metal bezel recessed into ceiling
    box(`troffer_bezel_${tIdx}`, 0.64, 0.02, 1.24, tc.x, CH - 0.01, tc.z, metalGrey);
    // Glowing diffuser panel
    box(`troffer_diffuser_${tIdx}`, 0.56, 0.01, 1.16, tc.x, CH - 0.02, tc.z, trofferLight);
  });

  return root;
}
