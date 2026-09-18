/**
 * outdoorStudyArea.js — Authentic Outdoor LRC Study Commons
 * Replicates the covered study pavilion on the south wing of the UB Learning Resource Center
 * as photographed in authentic campus references (media_1789713983772.jpg & media_1789709581449.jpg).
 *
 * Looking South (-Z) from the west entrance promenade, the view matches photo media_1789713983772.jpg:
 * - Library stucco wall with bulletin boards and blue stadium bucket chairs on the left (+X)
 * - Covered study pavilion extending ahead (-Z) with communal study tables, laptops, textbooks, and chairs
 * - Low UB Maroon concrete planter wall with white coping and tropical palms on the right (-X)
 * - Warm ochre fascia board, clean white ceiling, and fluorescent tube lighting overhead
 * - Festive University of Batangas Maroon & Gold fiesta bunting ribbons strung across the entrance threshold
 * - Sloped Spanish clay tile roof ("bubong") with rounded clay tile eave trims
 */

import { BW, CH } from './anchors.js';
import { createRoofTileTexture } from './exteriorFacade.js';

export function buildOutdoorStudyArea(scene, parent) {
  const root = new BABYLON.TransformNode('outdoor_study_area', scene);
  if (parent) root.parent = parent;

  // ── Coordinates & Spatial Geometry ─────────────────────────────────────────
  const WALL_INT_X = -BW / 2;       // -17.33 (building west interior wall line)
  const PAVILION_W = 6.50;          // Outward reach into courtyard (X)
  const EAVE_OVERHANG = 0.35;
  const FRONT_X    = WALL_INT_X - PAVILION_W; // -23.83
  const ROOF_FRONT = FRONT_X - EAVE_OVERHANG; // -24.18

  // Relocated to South side of facade (south of entrance where adjacent building was cleared)
  const Z_NORTH = 5.80;             // North entry threshold (connects to facade walkway & stadium seats)
  const Z_SOUTH = -2.20;            // South boundary wall against campus garden
  const Z_START = Z_SOUTH;          // -2.20
  const Z_END   = Z_NORTH;          // 5.80
  const SPAN_Z  = Z_END - Z_START;  // 8.00m
  const MID_Z   = (Z_START + Z_END) / 2; // 1.80m
  const MID_X   = (WALL_INT_X + FRONT_X) / 2; // -20.58m

  // ── Materials ─────────────────────────────────────────────────────────────
  // 1. Concrete Study Floor
  const floorMat = new BABYLON.StandardMaterial('mat_study_floor', scene);
  floorMat.diffuseColor  = new BABYLON.Color3(0.78, 0.77, 0.74);
  floorMat.specularColor = new BABYLON.Color3(0.15, 0.15, 0.15);

  // 2. Structural Steel Frame
  const steelMat = new BABYLON.StandardMaterial('mat_study_steel', scene);
  steelMat.diffuseColor  = new BABYLON.Color3(0.18, 0.16, 0.15); // Dark bronze charcoal
  steelMat.specularColor = new BABYLON.Color3(0.35, 0.35, 0.35);
  steelMat.specularPower = 32;

  // 3. Ochre / Mustard Fascia Board (Prominent in photo!)
  const fasciaMat = new BABYLON.StandardMaterial('mat_study_fascia', scene);
  fasciaMat.diffuseColor  = new BABYLON.Color3(0.86, 0.60, 0.30); // Warm sunlit ochre
  fasciaMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);

  // 4. White Ceiling
  const ceilingMat = new BABYLON.StandardMaterial('mat_study_ceiling', scene);
  ceilingMat.diffuseColor  = new BABYLON.Color3(0.93, 0.92, 0.88);
  ceilingMat.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);

  // 5. Tabletop & Furniture Materials
  const tableWoodMat = new BABYLON.StandardMaterial('mat_study_tbl_wood', scene);
  tableWoodMat.diffuseColor  = new BABYLON.Color3(0.76, 0.65, 0.50); // Birch laminate
  tableWoodMat.specularColor = new BABYLON.Color3(0.20, 0.18, 0.14);

  const tableFrameMat = new BABYLON.StandardMaterial('mat_study_tbl_frame', scene);
  tableFrameMat.diffuseColor  = new BABYLON.Color3(0.22, 0.22, 0.24);
  tableFrameMat.specularColor = new BABYLON.Color3(0.40, 0.40, 0.40);

  const chairSeatMat = new BABYLON.StandardMaterial('mat_study_chair_seat', scene);
  chairSeatMat.diffuseColor  = new BABYLON.Color3(0.12, 0.18, 0.28); // Campus Navy
  chairSeatMat.specularColor = new BABYLON.Color3(0.30, 0.35, 0.42);

  // 6. Laptop Materials
  const laptopMat = new BABYLON.StandardMaterial('mat_study_laptop', scene);
  laptopMat.diffuseColor  = new BABYLON.Color3(0.82, 0.84, 0.88); // Silver aluminum
  laptopMat.specularColor = new BABYLON.Color3(0.60, 0.60, 0.65);

  const screenMat = new BABYLON.StandardMaterial('mat_study_screen', scene);
  screenMat.diffuseColor    = new BABYLON.Color3(0.85, 0.92, 1.0);
  screenMat.emissiveColor   = new BABYLON.Color3(0.85, 0.92, 1.0); // Backlit screen glow
  screenMat.disableLighting = true;

  // 7. Textbook Materials
  const bookColors = [
    new BABYLON.Color3(0.58, 0.08, 0.14), // UB Maroon
    new BABYLON.Color3(0.10, 0.24, 0.48), // Deep Navy
    new BABYLON.Color3(0.12, 0.46, 0.22), // Emerald
    new BABYLON.Color3(0.82, 0.58, 0.12), // Ochre Gold
  ];
  const bookMats = bookColors.map((col, idx) => {
    const bm = new BABYLON.StandardMaterial(`mat_study_bk_${idx}`, scene);
    bm.diffuseColor  = col;
    bm.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);
    return bm;
  });

  const pageMat = new BABYLON.StandardMaterial('mat_study_pages', scene);
  pageMat.diffuseColor = new BABYLON.Color3(0.96, 0.95, 0.92);

  // 8. Perimeter Maroon Wall & Coping
  const maroonWallMat = new BABYLON.StandardMaterial('mat_study_maroon_wall', scene);
  maroonWallMat.diffuseColor  = new BABYLON.Color3(0.44, 0.07, 0.11); // UB Deep Maroon
  maroonWallMat.specularColor = new BABYLON.Color3(0.12, 0.08, 0.08);

  const whiteCopingMat = new BABYLON.StandardMaterial('mat_study_coping', scene);
  whiteCopingMat.diffuseColor  = new BABYLON.Color3(0.92, 0.90, 0.85);
  whiteCopingMat.specularColor = new BABYLON.Color3(0.15, 0.15, 0.15);

  const whiteFenceMat = new BABYLON.StandardMaterial('mat_study_fence', scene);
  whiteFenceMat.diffuseColor  = new BABYLON.Color3(0.95, 0.95, 0.96);
  whiteFenceMat.specularColor = new BABYLON.Color3(0.35, 0.35, 0.35);

  // 9. Foliage & Planters
  const leafMat = new BABYLON.StandardMaterial('mat_study_leaf', scene);
  leafMat.diffuseColor  = new BABYLON.Color3(0.16, 0.46, 0.18);
  leafMat.specularColor = new BABYLON.Color3(0.10, 0.20, 0.10);

  const potMat = new BABYLON.StandardMaterial('mat_study_pot', scene);
  potMat.diffuseColor = new BABYLON.Color3(0.65, 0.35, 0.22); // Terracotta planter

  // 10. Fiesta Bunting Ribbon Streamers
  const buntingMaroonMat = new BABYLON.StandardMaterial('mat_bunting_maroon', scene);
  buntingMaroonMat.diffuseColor  = new BABYLON.Color3(0.55, 0.06, 0.12);
  buntingMaroonMat.backFaceCulling = false;

  const buntingGoldMat = new BABYLON.StandardMaterial('mat_bunting_gold', scene);
  buntingGoldMat.diffuseColor  = new BABYLON.Color3(0.98, 0.76, 0.06);
  buntingGoldMat.backFaceCulling = false;

  // ── 1. Concrete Study Floor Slab ──────────────────────────────────────────
  const floorH = 0.10;
  const floor = BABYLON.MeshBuilder.CreateBox('study_floor', {
    width: PAVILION_W,
    height: floorH,
    depth: SPAN_Z,
  }, scene);
  floor.parent = root;
  floor.position = new BABYLON.Vector3(MID_X, floorH / 2, MID_Z);
  floor.material = floorMat;
  floor.checkCollisions = true;
  floor.receiveShadows = true;

  // Entrance Chamfer Step on North edge (walkway approach from library entrance)
  const stepN = BABYLON.MeshBuilder.CreateBox('study_step_n', {
    width: PAVILION_W + 0.2,
    height: floorH / 2,
    depth: 0.30,
  }, scene);
  stepN.parent = root;
  stepN.position = new BABYLON.Vector3(MID_X, floorH / 4, Z_END + 0.15);
  stepN.material = floorMat;
  stepN.checkCollisions = true;

  // Entrance Chamfer Step on West edge (courtyard approach)
  const stepW = BABYLON.MeshBuilder.CreateBox('study_step_w', {
    width: 0.30,
    height: floorH / 2,
    depth: SPAN_Z + 0.2,
  }, scene);
  stepW.parent = root;
  stepW.position = new BABYLON.Vector3(FRONT_X - 0.15, floorH / 4, MID_Z);
  stepW.material = floorMat;
  stepW.checkCollisions = true;

  // ── 2. Structural Steel Support Posts ──────────────────────────────────────
  const postSize = 0.14;
  const postH    = 3.10;
  const postPositions = [
    // Front line along courtyard (X = FRONT_X + postSize/2)
    { x: FRONT_X + postSize / 2, z: Z_START + 0.2 },
    { x: FRONT_X + postSize / 2, z: MID_Z },
    { x: FRONT_X + postSize / 2, z: Z_END - 0.2 },
    // North entrance threshold (central post seen prominently in photo media_1789713983772.jpg!)
    { x: MID_X, z: Z_END - postSize / 2 },
    // Building wall anchors (X = WALL_INT_X - postSize/2)
    { x: WALL_INT_X - postSize / 2, z: Z_END - postSize / 2 },
    { x: WALL_INT_X - postSize / 2, z: MID_Z },
    { x: WALL_INT_X - postSize / 2, z: Z_START + 0.2 },
    // South garden line
    { x: MID_X, z: Z_START + postSize / 2 },
  ];

  postPositions.forEach((pos, idx) => {
    const post = BABYLON.MeshBuilder.CreateBox(`study_post_${idx}`, {
      width: postSize,
      height: postH,
      depth: postSize,
    }, scene);
    post.parent = root;
    post.position = new BABYLON.Vector3(pos.x, postH / 2, pos.z);
    post.material = steelMat;
    post.checkCollisions = true;

    // Post anchor baseplate
    const foot = BABYLON.MeshBuilder.CreateBox(`study_post_foot_${idx}`, {
      width: postSize + 0.08,
      height: 0.02,
      depth: postSize + 0.08,
    }, scene);
    foot.parent = root;
    foot.position = new BABYLON.Vector3(pos.x, floorH + 0.01, pos.z);
    foot.material = steelMat;
  });

  // Structural perimeter crossbeams under ceiling
  const mkBeam = (bName, w, d, cx, cy, cz) => {
    const b = BABYLON.MeshBuilder.CreateBox(bName, { width: w, height: 0.18, depth: d }, scene);
    b.parent = root;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = steelMat;
    b.checkCollisions = true;
  };
  // Front beam (along Z at courtyard edge)
  mkBeam('study_beam_front', postSize, SPAN_Z, FRONT_X + postSize / 2, postH - 0.09, MID_Z);
  // Back beam against building
  mkBeam('study_beam_back',  postSize, SPAN_Z, WALL_INT_X - postSize / 2, postH - 0.09, MID_Z);
  // North crossbeam above entrance
  mkBeam('study_beam_north', PAVILION_W, postSize, MID_X, postH - 0.09, Z_END - postSize / 2);
  // South crossbeam above south garden wall
  mkBeam('study_beam_south', PAVILION_W, postSize, MID_X, postH - 0.09, Z_START + postSize / 2);
  // Middle tie beam
  mkBeam('study_beam_mid',   PAVILION_W, postSize, MID_X, postH - 0.09, MID_Z);

  // ── 3. Flat Ceiling & Fluorescent Tube Lighting ───────────────────────────
  const ceiling = BABYLON.MeshBuilder.CreateBox('study_ceiling', {
    width: PAVILION_W - 0.05,
    height: 0.06,
    depth: SPAN_Z - 0.05,
  }, scene);
  ceiling.parent = root;
  ceiling.position = new BABYLON.Vector3(MID_X, postH - 0.03, MID_Z);
  ceiling.material = ceilingMat;
  ceiling.checkCollisions = true;

  // 4 Fluorescent Light Fixtures (2 rows of 2 tubes illuminating tables)
  const lightOffsets = [
    { x: MID_X - 1.2, z: Z_START + 2.1 },
    { x: MID_X + 1.2, z: Z_START + 2.1 },
    { x: MID_X - 1.2, z: Z_END - 2.1 },
    { x: MID_X + 1.2, z: Z_END - 2.1 },
  ];
  lightOffsets.forEach((lPos, lIdx) => {
    // Fixture trough casing
    const fixture = BABYLON.MeshBuilder.CreateBox(`study_light_fix_${lIdx}`, {
      width: 0.22,
      height: 0.06,
      depth: 1.40,
    }, scene);
    fixture.parent = root;
    fixture.position = new BABYLON.Vector3(lPos.x, postH - 0.06, lPos.z);
    fixture.material = whiteFenceMat;

    // Glowing fluorescent diffuser tube
    const tube = BABYLON.MeshBuilder.CreateBox(`study_light_tube_${lIdx}`, {
      width: 0.16,
      height: 0.02,
      depth: 1.30,
    }, scene);
    tube.parent = root;
    tube.position = new BABYLON.Vector3(lPos.x, postH - 0.09, lPos.z);
    const tubeMat = new BABYLON.StandardMaterial(`mat_study_tube_${lIdx}`, scene);
    tubeMat.diffuseColor    = new BABYLON.Color3(1.0, 0.98, 0.92);
    tubeMat.emissiveColor   = new BABYLON.Color3(1.0, 0.98, 0.92);
    tubeMat.disableLighting = true;
    tube.material = tubeMat;
  });

  // Soft ambient point light under ceiling
  const studyLight = new BABYLON.PointLight('study_ambient_light', new BABYLON.Vector3(MID_X, postH - 0.3, MID_Z), scene);
  studyLight.diffuse   = new BABYLON.Color3(1.0, 0.96, 0.90);
  studyLight.intensity = 0.55;
  studyLight.range     = 10.0;

  // ── 4. Sloped Spanish Clay Tile Roof ("Bubong") ───────────────────────────
  // Pitch rises from front eave (Y = 3.25m) to wall ridge (Y = 4.05m)
  const ROOF_DROP   = 0.80;
  const ROOF_PEAK_Y = postH + 0.95; // 4.05m
  const ROOF_EAVE_Y = ROOF_PEAK_Y - ROOF_DROP; // 3.25m
  const ROOF_W      = PAVILION_W + EAVE_OVERHANG; // 6.85m
  const ROOF_DEPTH  = SPAN_Z + 0.40; // 8.40m
  const roofSlope   = Math.atan2(ROOF_DROP, ROOF_W);
  const roofHypot   = Math.hypot(ROOF_W, ROOF_DROP);

  const roofTex = createRoofTileTexture(scene, 'study_bubong_dt', 1.0, 2.6);
  const bubongMat = new BABYLON.StandardMaterial('mat_study_bubong', scene);
  bubongMat.diffuseTexture  = roofTex;
  bubongMat.specularColor   = new BABYLON.Color3(0.18, 0.12, 0.10);
  bubongMat.specularPower   = 32;
  bubongMat.backFaceCulling = false;

  const roofMesh = BABYLON.MeshBuilder.CreateBox('study_roof_plane', {
    width: roofHypot,
    height: 0.08,
    depth: ROOF_DEPTH,
  }, scene);
  roofMesh.parent = root;
  roofMesh.position = new BABYLON.Vector3(
    WALL_INT_X - ROOF_W / 2,
    (ROOF_PEAK_Y + ROOF_EAVE_Y) / 2,
    MID_Z
  );
  roofMesh.rotation.z = roofSlope;
  roofMesh.material = bubongMat;
  roofMesh.checkCollisions = true;

  // Front eave scalloped edge fringe along West edge
  const eaveTrim = BABYLON.MeshBuilder.CreatePlane('study_roof_eave_trim', {
    width: ROOF_DEPTH,
    height: 0.14,
  }, scene);
  eaveTrim.parent = root;
  eaveTrim.rotation.y = Math.PI / 2;
  eaveTrim.position = new BABYLON.Vector3(ROOF_FRONT, ROOF_EAVE_Y - 0.07, MID_Z);
  const trimMat = new BABYLON.StandardMaterial('mat_study_eave_trim', scene);
  trimMat.diffuseColor = new BABYLON.Color3(0.68, 0.22, 0.12);
  trimMat.backFaceCulling = false;
  eaveTrim.material = trimMat;

  // Under-eave Ochre Fascia Board on West Edge (Courtyard side)
  const fasciaH = 0.42;
  const fasciaW = BABYLON.MeshBuilder.CreateBox('study_front_fascia', {
    width: 0.08,
    height: fasciaH,
    depth: SPAN_Z + 0.1,
  }, scene);
  fasciaW.parent = root;
  fasciaW.position = new BABYLON.Vector3(FRONT_X + 0.04, postH - fasciaH / 2 + 0.15, MID_Z);
  fasciaW.material = fasciaMat;
  fasciaW.checkCollisions = true;

  // Under-eave Ochre Fascia Board on North Edge (Entrance Header visible in photo media_1789713983772.jpg!)
  const fasciaN = BABYLON.MeshBuilder.CreateBox('study_north_fascia', {
    width: PAVILION_W + 0.1,
    height: fasciaH,
    depth: 0.08,
  }, scene);
  fasciaN.parent = root;
  fasciaN.position = new BABYLON.Vector3(MID_X, postH - fasciaH / 2 + 0.15, Z_END - 0.04);
  fasciaN.material = fasciaMat;
  fasciaN.checkCollisions = true;

  // ── 5. Communal Study Tables & Ergonomic Chairs ───────────────────────────
  function buildStudyTable(name, tx, tz) {
    const tableRoot = new BABYLON.TransformNode(name, scene);
    tableRoot.parent = root;

    const tblL = 2.60; // Length along Z
    const tblW = 1.15; // Width along X
    const tblH = 0.76;
    const topT = 0.04;

    // Tabletop
    const top = BABYLON.MeshBuilder.CreateBox(`${name}_top`, {
      width: tblW,
      height: topT,
      depth: tblL,
    }, scene);
    top.parent = tableRoot;
    top.position = new BABYLON.Vector3(tx, tblH - topT / 2, tz);
    top.material = tableWoodMat;
    top.checkCollisions = true;
    top.metadata = {
      type: 'outdoor_study_area',
      name: 'Outdoor LRC Study Commons',
      prompt: '[E] Study at Outdoor LRC Commons',
      position: new BABYLON.Vector3(tx, tblH, tz),
    };

    // Steel Apron under top
    const apron = BABYLON.MeshBuilder.CreateBox(`${name}_apron`, {
      width: tblW - 0.08,
      height: 0.05,
      depth: tblL - 0.08,
    }, scene);
    apron.parent = tableRoot;
    apron.position = new BABYLON.Vector3(tx, tblH - topT - 0.025, tz);
    apron.material = tableFrameMat;

    // 4 Legs
    const legW = 0.05;
    const legH = tblH - topT;
    const legXOff = (tblW - 0.14) / 2;
    const legZOff = (tblL - 0.16) / 2;
    [
      [-legXOff, -legZOff],
      [ legXOff, -legZOff],
      [-legXOff,  legZOff],
      [ legXOff,  legZOff],
    ].forEach(([lx, lz], lIdx) => {
      const leg = BABYLON.MeshBuilder.CreateBox(`${name}_leg_${lIdx}`, {
        width: legW,
        height: legH,
        depth: legW,
      }, scene);
      leg.parent = tableRoot;
      leg.position = new BABYLON.Vector3(tx + lx, legH / 2, tz + lz);
      leg.material = tableFrameMat;
      leg.checkCollisions = true;
    });

    // Central Stretcher beam
    const stretcher = BABYLON.MeshBuilder.CreateBox(`${name}_stretcher`, {
      width: 0.04,
      height: 0.04,
      depth: tblL - 0.20,
    }, scene);
    stretcher.parent = tableRoot;
    stretcher.position = new BABYLON.Vector3(tx, 0.18, tz);
    stretcher.material = tableFrameMat;

    // ── Tabletop Accessories: Laptops, Books, Notebooks ──
    // Laptop 1 (South end)
    const lap1 = BABYLON.MeshBuilder.CreateBox(`${name}_laptop1_base`, { width: 0.32, height: 0.015, depth: 0.22 }, scene);
    lap1.parent = tableRoot;
    lap1.position = new BABYLON.Vector3(tx - 0.22, tblH + 0.008, tz - 0.65);
    lap1.material = laptopMat;

    const lap1Screen = BABYLON.MeshBuilder.CreateBox(`${name}_laptop1_screen`, { width: 0.32, height: 0.21, depth: 0.012 }, scene);
    lap1Screen.parent = tableRoot;
    lap1Screen.position = new BABYLON.Vector3(tx - 0.22, tblH + 0.11, tz - 0.76);
    lap1Screen.rotation.x = -0.22; // Open tilt
    lap1Screen.material = screenMat;

    // Laptop 2 (North end)
    const lap2 = BABYLON.MeshBuilder.CreateBox(`${name}_laptop2_base`, { width: 0.32, height: 0.015, depth: 0.22 }, scene);
    lap2.parent = tableRoot;
    lap2.position = new BABYLON.Vector3(tx + 0.22, tblH + 0.008, tz + 0.65);
    lap2.material = laptopMat;

    const lap2Screen = BABYLON.MeshBuilder.CreateBox(`${name}_laptop2_screen`, { width: 0.32, height: 0.21, depth: 0.012 }, scene);
    lap2Screen.parent = tableRoot;
    lap2Screen.position = new BABYLON.Vector3(tx + 0.22, tblH + 0.11, tz + 0.76);
    lap2Screen.rotation.x = 0.22;
    lap2Screen.material = screenMat;

    // Stacks of Hardcover Textbooks
    [
      { x: tx + 0.25, z: tz - 0.50, books: [0, 1, 2], rot: 0.12 },
      { x: tx - 0.22, z: tz + 0.45, books: [3, 0],    rot: -0.08 },
    ].forEach((stack, sIdx) => {
      let curY = tblH;
      stack.books.forEach((bMatIdx, bIdx) => {
        const bH = 0.038;
        const book = BABYLON.MeshBuilder.CreateBox(`${name}_book_${sIdx}_${bIdx}`, {
          width: 0.20,
          height: bH,
          depth: 0.26,
        }, scene);
        book.parent = tableRoot;
        book.position = new BABYLON.Vector3(stack.x, curY + bH / 2, stack.z);
        book.rotation.y = stack.rot + bIdx * 0.05;
        book.material = bookMats[bMatIdx];
        curY += bH;

        // White paper edge trim
        const pages = BABYLON.MeshBuilder.CreateBox(`${name}_pages_${sIdx}_${bIdx}`, {
          width: 0.18,
          height: bH - 0.008,
          depth: 0.24,
        }, scene);
        pages.parent = book;
        pages.position = new BABYLON.Vector3(0.005, 0, 0);
        pages.material = pageMat;
      });
    });

    // Open study notebook
    const notebook = BABYLON.MeshBuilder.CreateBox(`${name}_notebook`, { width: 0.28, height: 0.008, depth: 0.22 }, scene);
    notebook.parent = tableRoot;
    notebook.position = new BABYLON.Vector3(tx, tblH + 0.004, tz);
    notebook.rotation.y = -0.05;
    notebook.material = pageMat;

    // ── 6 Ergonomic Study Chairs ──
    const chairOffsetsZ = [-0.75, 0, 0.75];
    // West side chairs (facing East toward table)
    chairOffsetsZ.forEach((czOff, cIdx) => {
      buildStudyChair(`${name}_chair_w_${cIdx}`, tx - (tblW / 2 + 0.32), tz + czOff, Math.PI / 2);
    });
    // East side chairs (facing West toward table)
    chairOffsetsZ.forEach((czOff, cIdx) => {
      buildStudyChair(`${name}_chair_e_${cIdx}`, tx + (tblW / 2 + 0.32), tz + czOff, -Math.PI / 2);
    });

    return tableRoot;
  }

  function buildStudyChair(cName, cx, cz, rotY) {
    const chairRoot = new BABYLON.TransformNode(cName, scene);
    chairRoot.parent = root;
    chairRoot.position = new BABYLON.Vector3(cx, 0, cz);
    chairRoot.rotation.y = rotY;

    const seatH = 0.45;
    const seatW = 0.44;
    const seatD = 0.42;

    // Molded ergonomic seat pan
    const pan = BABYLON.MeshBuilder.CreateBox(`${cName}_pan`, { width: seatD, height: 0.04, depth: seatW }, scene);
    pan.parent = chairRoot;
    pan.position = new BABYLON.Vector3(0, seatH, 0);
    pan.material = chairSeatMat;
    pan.checkCollisions = true;

    // Curved backrest
    const back = BABYLON.MeshBuilder.CreateBox(`${cName}_back`, { width: 0.04, height: 0.36, depth: seatW - 0.04 }, scene);
    back.parent = chairRoot;
    back.position = new BABYLON.Vector3(-seatD / 2 + 0.02, seatH + 0.22, 0);
    back.rotation.z = -0.12; // Reclined ergonomic contour
    back.material = chairSeatMat;
    back.checkCollisions = true;

    // Tubular Steel 4-Leg Frame
    const legThick = 0.028;
    const legX = seatD / 2 - 0.04;
    const legZ = seatW / 2 - 0.04;
    [
      [-legX, -legZ],
      [ legX, -legZ],
      [-legX,  legZ],
      [ legX,  legZ],
    ].forEach(([lx, lz], idx) => {
      const leg = BABYLON.MeshBuilder.CreateCylinder(`${cName}_leg_${idx}`, {
        diameter: legThick,
        height: seatH,
        tessellation: 8,
      }, scene);
      leg.parent = chairRoot;
      leg.position = new BABYLON.Vector3(lx, seatH / 2, lz);
      leg.material = tableFrameMat;
      leg.checkCollisions = true;
    });
  }

  // Place Table 1 (North Bay, near entrance walkway) & Table 2 (South Bay)
  buildStudyTable('study_table_north', MID_X, Z_END   - 2.10); // Z = 3.70
  buildStudyTable('study_table_south', MID_X, Z_START + 2.10); // Z = -0.10

  // ── 6. South Perimeter Maroon Retaining Wall & Garden Railing ───────────────
  const wallThick = 0.26;
  const wallH     = 0.95;
  const wallZ     = Z_START - wallThick / 2; // -2.33

  // Red/Maroon Concrete Retaining Wall along South edge
  const sWall = BABYLON.MeshBuilder.CreateBox('study_south_wall', {
    width: PAVILION_W + 0.4,
    height: wallH,
    depth: wallThick,
  }, scene);
  sWall.parent = root;
  sWall.position = new BABYLON.Vector3(MID_X, wallH / 2, wallZ);
  sWall.material = maroonWallMat;
  sWall.checkCollisions = true;

  // White Coping Cap on South Wall
  const sCap = BABYLON.MeshBuilder.CreateBox('study_south_cap', {
    width: PAVILION_W + 0.5,
    height: 0.08,
    depth: wallThick + 0.08,
  }, scene);
  sCap.parent = root;
  sCap.position = new BABYLON.Vector3(MID_X, wallH + 0.04, wallZ);
  sCap.material = whiteCopingMat;
  sCap.checkCollisions = true;

  // White Safety Balustrade / Fence on Wall Top (Matching photo!)
  const fenceH = 0.55;
  const fenceTop = BABYLON.MeshBuilder.CreateBox('study_fence_rail_t', {
    width: PAVILION_W + 0.4,
    height: 0.03,
    depth: 0.04,
  }, scene);
  fenceTop.parent = root;
  fenceTop.position = new BABYLON.Vector3(MID_X, wallH + 0.08 + fenceH, wallZ);
  fenceTop.material = whiteFenceMat;

  // Vertical white balusters along fence
  const balusterCount = 14;
  const balusterSpacing = PAVILION_W / balusterCount;
  for (let b = 0; b <= balusterCount; b++) {
    const bx = (WALL_INT_X + 0.1) - b * balusterSpacing;
    const bar = BABYLON.MeshBuilder.CreateCylinder(`study_fence_bar_${b}`, {
      diameter: 0.02,
      height: fenceH,
      tessellation: 6,
    }, scene);
    bar.parent = root;
    bar.position = new BABYLON.Vector3(bx, wallH + 0.08 + fenceH / 2, wallZ);
    bar.material = whiteFenceMat;
  }

  // ── 7. West Perimeter Planter Retaining Wall (As seen on Right of photo!) ──
  // Separates the covered study commons from the open courtyard/promenade
  const westWallH = 0.70;
  const westWallD = SPAN_Z - 1.6; // Leaves a 1.6m entry threshold from northwest
  const wWall = BABYLON.MeshBuilder.CreateBox('study_west_wall', {
    width: 0.32,
    height: westWallH,
    depth: westWallD,
  }, scene);
  wWall.parent = root;
  wWall.position = new BABYLON.Vector3(FRONT_X + 0.16, westWallH / 2, MID_Z - 0.80);
  wWall.material = maroonWallMat;
  wWall.checkCollisions = true;

  const wCap = BABYLON.MeshBuilder.CreateBox('study_west_cap', {
    width: 0.40,
    height: 0.08,
    depth: westWallD + 0.08,
  }, scene);
  wCap.parent = root;
  wCap.position = new BABYLON.Vector3(FRONT_X + 0.16, westWallH + 0.04, MID_Z - 0.80);
  wCap.material = whiteCopingMat;
  wCap.checkCollisions = true;

  // ── 8. Tropical Potted Campus Palms & Greenery ─────────────────────────────
  // Palms behind south wall in garden
  const planterPositions = [
    MID_X - 2.2,
    MID_X - 0.7,
    MID_X + 0.8,
    MID_X + 2.2,
  ];
  planterPositions.forEach((px, pIdx) => {
    // Terracotta Pot
    const pot = BABYLON.MeshBuilder.CreateCylinder(`study_pot_s_${pIdx}`, {
      diameterTop: 0.65,
      diameterBottom: 0.48,
      height: 0.60,
      tessellation: 12,
    }, scene);
    pot.parent = root;
    pot.position = new BABYLON.Vector3(px, 0.30, wallZ - 0.55);
    pot.material = potMat;
    pot.checkCollisions = true;

    // Palm Trunk
    const trunkH = 1.40 + (pIdx % 2) * 0.3;
    const trunk = BABYLON.MeshBuilder.CreateCylinder(`study_palm_trunk_s_${pIdx}`, {
      diameterTop: 0.08,
      diameterBottom: 0.11,
      height: trunkH,
      tessellation: 8,
    }, scene);
    trunk.parent = root;
    trunk.position = new BABYLON.Vector3(px, 0.60 + trunkH / 2, wallZ - 0.55);
    const trunkMat = new BABYLON.StandardMaterial(`mat_palm_trunk_s_${pIdx}`, scene);
    trunkMat.diffuseColor = new BABYLON.Color3(0.38, 0.26, 0.18);
    trunk.material = trunkMat;

    // Tropical Frond Leaves Fan (6 arching fan blades)
    for (let f = 0; f < 6; f++) {
      const angle = (f * Math.PI) / 3;
      const frond = BABYLON.MeshBuilder.CreateDisc(`study_frond_s_${pIdx}_${f}`, {
        radius: 0.75,
        tessellation: 8,
      }, scene);
      frond.parent = root;
      frond.position = new BABYLON.Vector3(
        px + Math.cos(angle) * 0.45,
        0.60 + trunkH + Math.sin(f) * 0.1,
        wallZ - 0.55 + Math.sin(angle) * 0.45
      );
      frond.rotation.x = Math.PI / 3;
      frond.rotation.y = angle;
      frond.material = leafMat;
      frond.scaling = new BABYLON.Vector3(0.45, 1.0, 1.0);
    }
  });

  // Additional decorative planter pots along the west retaining wall
  [-1.2, 1.4].forEach((zOff, wpIdx) => {
    const wPot = BABYLON.MeshBuilder.CreateCylinder(`study_pot_w_${wpIdx}`, {
      diameterTop: 0.55,
      diameterBottom: 0.40,
      height: 0.50,
      tessellation: 10,
    }, scene);
    wPot.parent = root;
    wPot.position = new BABYLON.Vector3(FRONT_X - 0.35, 0.25, MID_Z + zOff);
    wPot.material = potMat;
    wPot.checkCollisions = true;

    const shrub = BABYLON.MeshBuilder.CreateSphere(`study_shrub_w_${wpIdx}`, {
      diameterX: 0.65,
      diameterY: 0.60,
      diameterZ: 0.65,
      segments: 8,
    }, scene);
    shrub.parent = root;
    shrub.position = new BABYLON.Vector3(FRONT_X - 0.35, 0.65, MID_Z + zOff);
    shrub.material = leafMat;
  });

  // ── 9. Festive University of Batangas Fiesta Bunting Streamers ─────────────
  // 1. Entrance Threshold Wire (Strung across X at North entrance, prominent in photo media_1789713983772.jpg!)
  const wireEntryY = postH + 0.30;
  const wireEntryZ = Z_END + 0.05;
  const wireEntry = BABYLON.MeshBuilder.CreateCylinder('study_bunting_wire_entry', {
    diameter: 0.008,
    height: PAVILION_W + 0.4,
  }, scene);
  wireEntry.parent = root;
  wireEntry.rotation.z = Math.PI / 2;
  wireEntry.position = new BABYLON.Vector3(MID_X, wireEntryY, wireEntryZ);
  wireEntry.material = steelMat;

  // 18 Alternating Vertical Ribbon Streamers across Entrance Threshold
  const ribbonCountEntry = 18;
  const ribbonSpacingEntry = PAVILION_W / ribbonCountEntry;
  for (let r = 0; r < ribbonCountEntry; r++) {
    const rx = (FRONT_X + 0.2) + (r + 0.5) * ribbonSpacingEntry;
    const isMaroon = (r % 2 === 0);
    const rLen = 0.44 + Math.sin(r * 1.7) * 0.09;

    const ribbon = BABYLON.MeshBuilder.CreatePlane(`study_ribbon_entry_${r}`, {
      width: 0.12,
      height: rLen,
    }, scene);
    ribbon.parent = root;
    ribbon.position = new BABYLON.Vector3(rx, wireEntryY - rLen / 2, wireEntryZ);
    ribbon.rotation.y = Math.sin(r * 0.9) * 0.22; // Fluttering angle facing entrance
    ribbon.rotation.x = Math.cos(r * 1.3) * 0.14;
    ribbon.material = isMaroon ? buntingMaroonMat : buntingGoldMat;
  }

  // 2. Courtyard Eave Wire (Strung along Z at front edge, matching campus-wide decorations)
  const wireSideX = FRONT_X - 0.15;
  const wireSideY = postH + 0.35;
  const wireSide = BABYLON.MeshBuilder.CreateCylinder('study_bunting_wire_side', {
    diameter: 0.008,
    height: SPAN_Z + 0.8,
  }, scene);
  wireSide.parent = root;
  wireSide.rotation.x = Math.PI / 2;
  wireSide.position = new BABYLON.Vector3(wireSideX, wireSideY, MID_Z);
  wireSide.material = steelMat;

  const ribbonCountSide = 20;
  const ribbonSpacingSide = SPAN_Z / ribbonCountSide;
  for (let s = 0; s < ribbonCountSide; s++) {
    const sz = Z_START + (s + 0.5) * ribbonSpacingSide;
    const isMaroon = (s % 2 === 0);
    const rLen = 0.40 + Math.sin(s * 1.4) * 0.08;

    const ribbon = BABYLON.MeshBuilder.CreatePlane(`study_ribbon_side_${s}`, {
      width: 0.11,
      height: rLen,
    }, scene);
    ribbon.parent = root;
    ribbon.position = new BABYLON.Vector3(wireSideX, wireSideY - rLen / 2, sz);
    ribbon.rotation.y = Math.PI / 2 + Math.sin(s * 0.8) * 0.18;
    ribbon.rotation.x = Math.cos(s * 1.1) * 0.12;
    ribbon.material = isMaroon ? buntingMaroonMat : buntingGoldMat;
  }

  // ── 10. Framed Bulletin Notice Showcase on Library Wall ───────────────────
  // Replicates the notice board seen on the left building wall in photo media_1789713983772.jpg
  const bFrame = BABYLON.MeshBuilder.CreateBox('study_wall_board_frame', {
    width: 0.06,
    height: 1.25,
    depth: 1.65,
  }, scene);
  bFrame.parent = root;
  bFrame.position = new BABYLON.Vector3(WALL_INT_X - 0.03, 1.75, 4.70);
  bFrame.material = steelMat;

  const bBoard = BABYLON.MeshBuilder.CreatePlane('study_wall_board_plane', {
    width: 1.55,
    height: 1.15,
  }, scene);
  bBoard.parent = root;
  bBoard.rotation.y = Math.PI / 2;
  bBoard.position = new BABYLON.Vector3(WALL_INT_X - 0.065, 1.75, 4.70);

  const bTex = new BABYLON.DynamicTexture('study_board_dt', { width: 512, height: 380 }, scene, true);
  const bCtx = bTex.getContext();
  bCtx.fillStyle = '#f8f5ee'; // Cork / paper board background
  bCtx.fillRect(0, 0, 512, 380);

  bCtx.fillStyle = '#6b1426'; // UB Maroon header
  bCtx.fillRect(0, 0, 512, 54);
  bCtx.fillStyle = '#ffffff';
  bCtx.font = 'bold 22px sans-serif';
  bCtx.textAlign = 'center';
  bCtx.fillText('CAMPUS ACTIVITIES & NOTICES', 256, 36);

  // Posted flyers & notices
  const flyers = [
    { x: 25,  y: 75,  w: 135, h: 180, bg: '#ffffff', title: 'UB FESTIVAL', col: '#b82035' },
    { x: 185, y: 75,  w: 140, h: 180, bg: '#ffffff', title: 'LRC STUDY',    col: '#1a4478' },
    { x: 350, y: 75,  w: 135, h: 180, bg: '#fffbe8', title: 'SEMINAR',      col: '#966010' },
    { x: 25,  y: 275, w: 220, h: 85,  bg: '#eef6fc', title: 'WIFI ACCESS',  col: '#085890' },
    { x: 265, y: 275, w: 220, h: 85,  bg: '#ffffff', title: 'SCHEDULES',    col: '#444444' },
  ];
  flyers.forEach((f) => {
    bCtx.fillStyle = f.bg;
    bCtx.fillRect(f.x, f.y, f.w, f.h);
    bCtx.strokeStyle = '#cccccc';
    bCtx.lineWidth = 2;
    bCtx.strokeRect(f.x, f.y, f.w, f.h);

    bCtx.fillStyle = f.col;
    bCtx.font = 'bold 15px sans-serif';
    bCtx.textAlign = 'center';
    bCtx.fillText(f.title, f.x + f.w / 2, f.y + 24);

    // Mock text lines
    bCtx.fillStyle = '#888888';
    for (let lineY = f.y + 42; lineY < f.y + f.h - 10; lineY += 12) {
      bCtx.fillRect(f.x + 12, lineY, f.w - 24, 4);
    }
  });
  bTex.update();

  const bMat = new BABYLON.StandardMaterial('mat_study_wall_board', scene);
  bMat.diffuseTexture = bTex;
  bMat.backFaceCulling = false;
  bBoard.material = bMat;

  // ── 11. Interactive Section Trigger for Outdoor Commons ───────────────────
  const studyTrigger = BABYLON.MeshBuilder.CreateBox('section_outdoor_study_area', {
    width: PAVILION_W,
    height: 2.2,
    depth: SPAN_Z,
  }, scene);
  studyTrigger.parent = root;
  studyTrigger.position = new BABYLON.Vector3(MID_X, 1.2, MID_Z);
  studyTrigger.isVisible = false;
  studyTrigger.checkCollisions = false;
  studyTrigger.metadata = {
    type: 'section',
    id: 'outdoor_study_area',
    label: 'Outdoor Study Commons',
  };

  console.log('[OutdoorStudyArea] Built authentic Outdoor LRC Study Commons on South wing.');
  return root;
}
