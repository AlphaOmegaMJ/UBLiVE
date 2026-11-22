/**
 * outdoorStudyArea.js — Authentic Outdoor LRC Study Commons
 * Replicates the covered study pavilion along the RIGHT SIDE WALL (South wall) of the
 * University of Batangas Learning Resource Center, as photographed in authentic campus references
 * (media_1789713983772.jpg & media_1789709581449.jpg).
 *
 * Looking East (+X) from the front courtyard entrance, the view matches photo media_1789713983772.jpg:
 * - Left side (+Z): Library building stucco wall (Z = 5.15) with bulletin board and blue stadium chairs
 * - Right side (-Z): Low UB Maroon concrete planter wall with white coping, tropical shrubs, and campus garden
 * - In front (+X): Covered study pavilion extending down the right side wall with communal tables, laptops, and chairs
 * - Overhead: Sloped Spanish clay tile roof ("bubong"), ochre fascia board, white ceiling, and fluorescent lighting
 * - Entrance threshold (X = -17.33): Festive UB Maroon & Gold fiesta bunting ribbon streamers fluttering overhead
 */

import { BW, CH } from './anchors.js';
import { createRoofTileTexture } from './exteriorFacade.js?v=12.41';

export function buildOutdoorStudyArea(scene, parent) {
  const root = new BABYLON.TransformNode('outdoor_study_area', scene);
  if (parent) root.parent = parent;

  // ── Coordinates & Spatial Geometry ─────────────────────────────────────────
  // Attached directly to the library's RIGHT SIDE WALL (South wall at Z = 5.15)
  const WALL_Z   = 5.15;           // South wall line of the library
  const DEPTH_Z  = 6.50;           // Outward reach southwards into the garden
  const FRONT_Z  = WALL_Z - DEPTH_Z; // -1.35 (south perimeter edge)
  const MID_Z    = (WALL_Z + FRONT_Z) / 2; // 1.90m
  const SPAN_Z   = DEPTH_Z;        // 6.50m

  // Spans along the right side wall from front corner (X = -17.33) eastward
  const X_START  = -BW / 2;        // -17.33 (front-right corner entrance from courtyard)
  const SPAN_X   = 10.00;          // 10.00m length along the library wall
  const X_END    = X_START + SPAN_X; // -7.33 (east garden boundary)
  const MID_X    = (X_START + X_END) / 2; // -12.33m

  const EAVE_OVERHANG = 0.35;
  const ROOF_FRONT_Z  = FRONT_Z - EAVE_OVERHANG; // -1.70m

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
  // Flush Y = 0 invisible ground collider overlapping outdoor_ground (X <= -17.33),
  // floor_w_gf (Z >= 5.15), and floor_m_gf (X >= -5.33) so walking over the Outdoor Study
  // Commons stays 100% solid at Y = 0 with zero curb snag and zero drop-off!
  const studyGround = BABYLON.MeshBuilder.CreateGround('study_floor_ground', {
    width: 13.5,
    height: 10.2,
  }, scene);
  if (parent) studyGround.parent = parent;
  studyGround.position = new BABYLON.Vector3(-11.58, 0, 0.50);
  studyGround.isVisible = false;
  studyGround.checkCollisions = true;
  root._floorGround = studyGround;

  const floorH = 0.10;
  const floor = BABYLON.MeshBuilder.CreateBox('study_floor', {
    width: SPAN_X,
    height: floorH,
    depth: SPAN_Z,
  }, scene);
  floor.parent = root;
  floor.position = new BABYLON.Vector3(MID_X, floorH / 2, MID_Z);
  floor.material = floorMat;
  // Purely visual raised slab overlay — study_floor_ground at Y=0 supports player cleanly without a 10cm curb snag!
  floor.checkCollisions = false;
  floor.receiveShadows = true;

  // Entrance Chamfer Step on West edge (approaching from the front courtyard promenade)
  const stepW = BABYLON.MeshBuilder.CreateBox('study_step_w', {
    width: 0.30,
    height: floorH / 2,
    depth: SPAN_Z + 0.2,
  }, scene);
  stepW.parent = root;
  stepW.position = new BABYLON.Vector3(X_START - 0.15, floorH / 4, MID_Z);
  stepW.material = floorMat;
  stepW.checkCollisions = false;

  // Chamfer Step on South edge (facing campus garden path)
  const stepS = BABYLON.MeshBuilder.CreateBox('study_step_s', {
    width: SPAN_X + 0.2,
    height: floorH / 2,
    depth: 0.30,
  }, scene);
  stepS.parent = root;
  stepS.position = new BABYLON.Vector3(MID_X, floorH / 4, FRONT_Z - 0.15);
  stepS.material = floorMat;
  stepS.checkCollisions = false;

  // ── 2. Structural Steel Support Posts ──────────────────────────────────────
  const postSize = 0.14;
  const postH    = 3.10;
  const postPositions = [
    // South perimeter posts (along garden edge at Z = FRONT_Z + postSize/2)
    { x: X_START + 0.2, z: FRONT_Z + postSize / 2 },
    { x: MID_X,         z: FRONT_Z + postSize / 2 },
    { x: X_END - 0.2,   z: FRONT_Z + postSize / 2 },
    // West entrance line (central entrance column seen in photo media_1789713983772.jpg!)
    { x: X_START + postSize / 2, z: MID_Z },
    // Library right-side wall anchors (along Z = WALL_Z - postSize/2)
    { x: X_START + 0.2, z: WALL_Z - postSize / 2 },
    { x: MID_X,         z: WALL_Z - postSize / 2 },
    { x: X_END - 0.2,   z: WALL_Z - postSize / 2 },
    // East garden perimeter post
    { x: X_END - postSize / 2, z: MID_Z },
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

    // Anchor baseplate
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
  // South beam (along X at garden edge)
  mkBeam('study_beam_south', SPAN_X, postSize, MID_X, postH - 0.09, FRONT_Z + postSize / 2);
  // North beam (along X against library right side wall)
  mkBeam('study_beam_north', SPAN_X, postSize, MID_X, postH - 0.09, WALL_Z - postSize / 2);
  // West entrance crossbeam (along Z)
  mkBeam('study_beam_west',  postSize, SPAN_Z, X_START + postSize / 2, postH - 0.09, MID_Z);
  // East garden crossbeam (along Z)
  mkBeam('study_beam_east',  postSize, SPAN_Z, X_END - postSize / 2,   postH - 0.09, MID_Z);
  // Middle tie crossbeam (along Z)
  mkBeam('study_beam_mid',   postSize, SPAN_Z, MID_X, postH - 0.09, MID_Z);

  // ── 3. Flat Ceiling & Fluorescent Tube Lighting ───────────────────────────
  const ceiling = BABYLON.MeshBuilder.CreateBox('study_ceiling', {
    width: SPAN_X - 0.05,
    height: 0.06,
    depth: SPAN_Z - 0.05,
  }, scene);
  ceiling.parent = root;
  ceiling.position = new BABYLON.Vector3(MID_X, postH - 0.03, MID_Z);
  ceiling.material = ceilingMat;
  ceiling.checkCollisions = true;

  // 4 Fluorescent Light Fixtures directly above the 4 horizontal study tables
  const tableXs = [
    X_START + 1.80, // -15.53
    X_START + 4.00, // -13.33
    X_START + 6.20, // -11.13
    X_START + 8.40, // -8.93
  ];

  tableXs.forEach((tx, lIdx) => {
    // Fixture trough casing running horizontally across Z
    const fixture = BABYLON.MeshBuilder.CreateBox(`study_light_fix_${lIdx}`, {
      width: 0.28,
      height: 0.06,
      depth: 2.20,
    }, scene);
    fixture.parent = root;
    fixture.position = new BABYLON.Vector3(tx, postH - 0.06, MID_Z);
    fixture.material = whiteFenceMat;

    // Glowing fluorescent diffuser tube
    const tube = BABYLON.MeshBuilder.CreateBox(`study_light_tube_${lIdx}`, {
      width: 0.16,
      height: 0.02,
      depth: 2.00,
    }, scene);
    tube.parent = root;
    tube.position = new BABYLON.Vector3(tx, postH - 0.09, MID_Z);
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
  studyLight.range     = 12.0;

  // ── 4. Sloped Spanish Clay Tile Roof ("Bubong") ───────────────────────────
  // Pitch rises from front/south eave (Y = 3.25m) to library right side wall (Y = 4.05m)
  const ROOF_DROP   = 0.80;
  const ROOF_PEAK_Y = postH + 0.95; // 4.05m (attached to library right side wall)
  const ROOF_EAVE_Y = ROOF_PEAK_Y - ROOF_DROP; // 3.25m (south garden overhang)
  const ROOF_SLOPE_DEPTH = SPAN_Z + EAVE_OVERHANG; // 6.85m
  const ROOF_LENGTH      = SPAN_X + 0.40;          // 10.40m along X
  const roofSlope        = Math.atan2(ROOF_DROP, ROOF_SLOPE_DEPTH);
  const roofHypot        = Math.hypot(ROOF_SLOPE_DEPTH, ROOF_DROP);

  const roofTex = createRoofTileTexture(scene, 'study_bubong_dt', 1.0, 3.2);
  const bubongMat = new BABYLON.StandardMaterial('mat_study_bubong', scene);
  bubongMat.diffuseTexture  = roofTex;
  bubongMat.specularColor   = new BABYLON.Color3(0.18, 0.12, 0.10);
  bubongMat.specularPower   = 32;
  bubongMat.backFaceCulling = false;

  const roofMesh = BABYLON.MeshBuilder.CreateBox('study_roof_plane', {
    width: ROOF_LENGTH,
    height: 0.08,
    depth: roofHypot,
  }, scene);
  roofMesh.parent = root;
  roofMesh.position = new BABYLON.Vector3(
    MID_X,
    (ROOF_PEAK_Y + ROOF_EAVE_Y) / 2,
    (WALL_Z + ROOF_FRONT_Z) / 2
  );
  roofMesh.rotation.x = -roofSlope; // Slopes down towards South
  roofMesh.material = bubongMat;
  roofMesh.checkCollisions = true;

  // South eave scalloped edge fringe
  const eaveTrim = BABYLON.MeshBuilder.CreatePlane('study_roof_eave_trim', {
    width: ROOF_LENGTH,
    height: 0.14,
  }, scene);
  eaveTrim.parent = root;
  eaveTrim.position = new BABYLON.Vector3(MID_X, ROOF_EAVE_Y - 0.07, ROOF_FRONT_Z);
  const trimMat = new BABYLON.StandardMaterial('mat_study_eave_trim', scene);
  trimMat.diffuseColor = new BABYLON.Color3(0.68, 0.22, 0.12);
  trimMat.backFaceCulling = false;
  eaveTrim.material = trimMat;

  // Under-eave Ochre Fascia Board along South edge
  const fasciaH = 0.42;
  const fasciaS = BABYLON.MeshBuilder.CreateBox('study_south_fascia', {
    width: SPAN_X + 0.1,
    height: fasciaH,
    depth: 0.08,
  }, scene);
  fasciaS.parent = root;
  fasciaS.position = new BABYLON.Vector3(MID_X, postH - fasciaH / 2 + 0.15, FRONT_Z - 0.04);
  fasciaS.material = fasciaMat;
  fasciaS.checkCollisions = true;

  // Under-eave Ochre Fascia Board across West entrance header (Matching photo media_1789713983772.jpg!)
  const fasciaW = BABYLON.MeshBuilder.CreateBox('study_west_fascia', {
    width: 0.08,
    height: fasciaH,
    depth: SPAN_Z + 0.1,
  }, scene);
  fasciaW.parent = root;
  fasciaW.position = new BABYLON.Vector3(X_START + 0.04, postH - fasciaH / 2 + 0.15, MID_Z);
  fasciaW.material = fasciaMat;
  fasciaW.checkCollisions = true;

  // ── 5. Communal Study Tables & Ergonomic Chairs ───────────────────────────
  function buildStudyTable(name, tx, tz, tIdx = 0) {
    const tableRoot = new BABYLON.TransformNode(name, scene);
    tableRoot.parent = root;

    const tblL = 2.80; // Length along Z (horizontal across the pavilion view)
    const tblW = 1.00; // Width along X (depth into view)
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
      halfW: tblW / 2,
      halfD: tblL / 2,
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
    // Laptop 1 (West side, facing East)
    const lap1 = BABYLON.MeshBuilder.CreateBox(`${name}_laptop1_base`, { width: 0.24, height: 0.015, depth: 0.32 }, scene);
    lap1.parent = tableRoot;
    lap1.position = new BABYLON.Vector3(tx - 0.20, tblH + 0.008, tz - 0.65);
    lap1.material = laptopMat;

    const lap1Screen = BABYLON.MeshBuilder.CreateBox(`${name}_laptop1_screen`, { width: 0.012, height: 0.21, depth: 0.32 }, scene);
    lap1Screen.parent = tableRoot;
    lap1Screen.position = new BABYLON.Vector3(tx - 0.20 + 0.11, tblH + 0.11, tz - 0.65);
    lap1Screen.rotation.z = -0.22; // Open tilt facing West-side student
    lap1Screen.material = screenMat;

    // Laptop 2 (East side, facing West) — on alternate tables for natural campus look
    if (tIdx % 2 === 0) {
      const lap2 = BABYLON.MeshBuilder.CreateBox(`${name}_laptop2_base`, { width: 0.24, height: 0.015, depth: 0.32 }, scene);
      lap2.parent = tableRoot;
      lap2.position = new BABYLON.Vector3(tx + 0.20, tblH + 0.008, tz + 0.65);
      lap2.material = laptopMat;

      const lap2Screen = BABYLON.MeshBuilder.CreateBox(`${name}_laptop2_screen`, { width: 0.012, height: 0.21, depth: 0.32 }, scene);
      lap2Screen.parent = tableRoot;
      lap2Screen.position = new BABYLON.Vector3(tx + 0.20 - 0.11, tblH + 0.11, tz + 0.65);
      lap2Screen.rotation.z = 0.22; // Open tilt facing East-side student
      lap2Screen.material = screenMat;
    }

    // Stacks of Hardcover Textbooks
    const bookColorsForTable = [
      [(tIdx * 2) % 4, (tIdx * 2 + 1) % 4],
      [(tIdx * 2 + 2) % 4, (tIdx * 2 + 3) % 4, (tIdx + 1) % 4],
    ];
    [
      { x: tx - 0.15, z: tz + 0.50, books: bookColorsForTable[0], rot: 0.12 },
      { x: tx + 0.15, z: tz - 0.25, books: bookColorsForTable[1], rot: -0.08 },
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
    const notebook = BABYLON.MeshBuilder.CreateBox(`${name}_notebook`, { width: 0.22, height: 0.008, depth: 0.28 }, scene);
    notebook.parent = tableRoot;
    notebook.position = new BABYLON.Vector3(tx + 0.15, tblH + 0.004, tz + 0.15);
    notebook.rotation.y = -0.05;
    notebook.material = pageMat;

    // ── 6 Ergonomic Study Chairs ──
    const chairOffsetsZ = [-0.85, 0, 0.85];
    // West side chairs (facing East toward table)
    chairOffsetsZ.forEach((czOff, cIdx) => {
      buildStudyChair(`${name}_chair_w_${cIdx}`, tx - (tblW / 2 + 0.32), tz + czOff, 0);
    });
    // East side chairs (facing West toward table)
    chairOffsetsZ.forEach((czOff, cIdx) => {
      buildStudyChair(`${name}_chair_e_${cIdx}`, tx + (tblW / 2 + 0.32), tz + czOff, Math.PI);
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

  // Place 4 Horizontal Study Tables along the right side wall
  tableXs.forEach((tx, idx) => {
    buildStudyTable(`study_table_${idx + 1}`, tx, MID_Z, idx);
  });

  // ── 6. South Perimeter Retaining Planter Wall (As seen on Right of photo!) ──
  // Low maroon retaining wall separating pavilion floor from south campus greenery
  const southWallH = 0.70;
  const southWallW = SPAN_X - 1.5; // Leaves entrance opening on west
  const sWall = BABYLON.MeshBuilder.CreateBox('study_south_wall', {
    width: southWallW,
    height: southWallH,
    depth: 0.30,
  }, scene);
  sWall.parent = root;
  sWall.position = new BABYLON.Vector3(MID_X + 0.75, southWallH / 2, FRONT_Z - 0.15);
  sWall.material = maroonWallMat;
  sWall.checkCollisions = true;

  const sCap = BABYLON.MeshBuilder.CreateBox('study_south_cap', {
    width: southWallW + 0.08,
    height: 0.08,
    depth: 0.38,
  }, scene);
  sCap.parent = root;
  sCap.position = new BABYLON.Vector3(MID_X + 0.75, southWallH + 0.04, FRONT_Z - 0.15);
  sCap.material = whiteCopingMat;
  sCap.checkCollisions = true;

  // ── 7. East Perimeter Garden Retaining Wall & Balustrade ───────────────────
  const eastWallThick = 0.26;
  const eastWallH     = 0.95;
  const eastWallX     = X_END + eastWallThick / 2; // -7.20

  const eWall = BABYLON.MeshBuilder.CreateBox('study_east_wall', {
    width: eastWallThick,
    height: eastWallH,
    depth: SPAN_Z + 0.4,
  }, scene);
  eWall.parent = root;
  eWall.position = new BABYLON.Vector3(eastWallX, eastWallH / 2, MID_Z);
  eWall.material = maroonWallMat;
  eWall.checkCollisions = true;

  const eCap = BABYLON.MeshBuilder.CreateBox('study_east_cap', {
    width: eastWallThick + 0.08,
    height: 0.08,
    depth: SPAN_Z + 0.5,
  }, scene);
  eCap.parent = root;
  eCap.position = new BABYLON.Vector3(eastWallX, eastWallH + 0.04, MID_Z);
  eCap.material = whiteCopingMat;
  eCap.checkCollisions = true;

  // White Safety Balustrade along East Garden Wall
  const fenceH = 0.55;
  const fenceTop = BABYLON.MeshBuilder.CreateBox('study_fence_rail_east', {
    width: 0.04,
    height: 0.03,
    depth: SPAN_Z + 0.4,
  }, scene);
  fenceTop.parent = root;
  fenceTop.position = new BABYLON.Vector3(eastWallX, eastWallH + 0.08 + fenceH, MID_Z);
  fenceTop.material = whiteFenceMat;

  const balusterCount = 14;
  const balusterSpacing = SPAN_Z / balusterCount;
  for (let b = 0; b <= balusterCount; b++) {
    const bz = (FRONT_Z + 0.1) + b * balusterSpacing;
    const bar = BABYLON.MeshBuilder.CreateCylinder(`study_fence_bar_${b}`, {
      diameter: 0.02,
      height: fenceH,
      tessellation: 6,
    }, scene);
    bar.parent = root;
    bar.position = new BABYLON.Vector3(eastWallX, eastWallH + 0.08 + fenceH / 2, bz);
    bar.material = whiteFenceMat;
  }

  // ── 8. Tropical Potted Campus Palms & Greenery ─────────────────────────────
  // Palms behind east wall in garden
  const planterPositions = [
    MID_Z - 2.0,
    MID_Z - 0.7,
    MID_Z + 0.8,
    MID_Z + 2.0,
  ];
  planterPositions.forEach((pz, pIdx) => {
    // Terracotta Pot
    const pot = BABYLON.MeshBuilder.CreateCylinder(`study_pot_e_${pIdx}`, {
      diameterTop: 0.65,
      diameterBottom: 0.48,
      height: 0.60,
      tessellation: 12,
    }, scene);
    pot.parent = root;
    pot.position = new BABYLON.Vector3(eastWallX + 0.55, 0.30, pz);
    pot.material = potMat;
    pot.checkCollisions = true;

    // Palm Trunk
    const trunkH = 1.40 + (pIdx % 2) * 0.3;
    const trunk = BABYLON.MeshBuilder.CreateCylinder(`study_palm_trunk_e_${pIdx}`, {
      diameterTop: 0.08,
      diameterBottom: 0.11,
      height: trunkH,
      tessellation: 8,
    }, scene);
    trunk.parent = root;
    trunk.position = new BABYLON.Vector3(eastWallX + 0.55, 0.60 + trunkH / 2, pz);
    const trunkMat = new BABYLON.StandardMaterial(`mat_palm_trunk_e_${pIdx}`, scene);
    trunkMat.diffuseColor = new BABYLON.Color3(0.38, 0.26, 0.18);
    trunk.material = trunkMat;

    // Tropical Frond Leaves Fan
    for (let f = 0; f < 6; f++) {
      const angle = (f * Math.PI) / 3;
      const frond = BABYLON.MeshBuilder.CreateDisc(`study_frond_e_${pIdx}_${f}`, {
        radius: 0.75,
        tessellation: 8,
      }, scene);
      frond.parent = root;
      frond.position = new BABYLON.Vector3(
        eastWallX + 0.55 + Math.cos(angle) * 0.45,
        0.60 + trunkH + Math.sin(f) * 0.1,
        pz + Math.sin(angle) * 0.45
      );
      frond.rotation.x = Math.PI / 3;
      frond.rotation.y = angle;
      frond.material = leafMat;
      frond.scaling = new BABYLON.Vector3(0.45, 1.0, 1.0);
    }
  });

  // Additional decorative planter pots along the south retaining wall
  [-2.2, 1.8].forEach((xOff, spIdx) => {
    const sPot = BABYLON.MeshBuilder.CreateCylinder(`study_pot_s_${spIdx}`, {
      diameterTop: 0.55,
      diameterBottom: 0.40,
      height: 0.50,
      tessellation: 10,
    }, scene);
    sPot.parent = root;
    sPot.position = new BABYLON.Vector3(MID_X + xOff, 0.25, FRONT_Z - 0.45);
    sPot.material = potMat;
    sPot.checkCollisions = true;

    const shrub = BABYLON.MeshBuilder.CreateSphere(`study_shrub_s_${spIdx}`, {
      diameterX: 0.65,
      diameterY: 0.60,
      diameterZ: 0.65,
      segments: 8,
    }, scene);
    shrub.parent = root;
    shrub.position = new BABYLON.Vector3(MID_X + xOff, 0.65, FRONT_Z - 0.45);
    shrub.material = leafMat;
  });

  // ── 9. Festive University of Batangas Fiesta Bunting Streamers ─────────────
  // 1. Entrance Threshold Wire (Strung across Z at West entrance, matching photo media_1789713983772.jpg!)
  const wireEntryY = postH + 0.30;
  const wireEntryX = X_START - 0.05;
  const wireEntry = BABYLON.MeshBuilder.CreateCylinder('study_bunting_wire_entry', {
    diameter: 0.008,
    height: SPAN_Z + 0.4,
  }, scene);
  wireEntry.parent = root;
  wireEntry.rotation.x = Math.PI / 2;
  wireEntry.position = new BABYLON.Vector3(wireEntryX, wireEntryY, MID_Z);
  wireEntry.material = steelMat;

  // 18 Alternating Vertical Ribbon Streamers across West Entrance Threshold
  const ribbonCountEntry = 18;
  const ribbonSpacingEntry = SPAN_Z / ribbonCountEntry;
  for (let r = 0; r < ribbonCountEntry; r++) {
    const rz = (FRONT_Z + 0.2) + (r + 0.5) * ribbonSpacingEntry;
    const isMaroon = (r % 2 === 0);
    const rLen = 0.44 + Math.sin(r * 1.7) * 0.09;

    const ribbon = BABYLON.MeshBuilder.CreatePlane(`study_ribbon_entry_${r}`, {
      width: 0.12,
      height: rLen,
    }, scene);
    ribbon.parent = root;
    ribbon.position = new BABYLON.Vector3(wireEntryX, wireEntryY - rLen / 2, rz);
    ribbon.rotation.y = Math.PI / 2 + Math.sin(r * 0.9) * 0.22; // Facing the incoming courtyard visitor
    ribbon.rotation.z = Math.cos(r * 1.3) * 0.14;
    ribbon.material = isMaroon ? buntingMaroonMat : buntingGoldMat;
  }

  // 2. Garden Eave Wire (Strung along X at South garden edge)
  const wireSideZ = FRONT_Z - 0.15;
  const wireSideY = postH + 0.35;
  const wireSide = BABYLON.MeshBuilder.CreateCylinder('study_bunting_wire_side', {
    diameter: 0.008,
    height: SPAN_X + 0.8,
  }, scene);
  wireSide.parent = root;
  wireSide.rotation.z = Math.PI / 2;
  wireSide.position = new BABYLON.Vector3(MID_X, wireSideY, wireSideZ);
  wireSide.material = steelMat;

  const ribbonCountSide = 20;
  const ribbonSpacingSide = SPAN_X / ribbonCountSide;
  for (let s = 0; s < ribbonCountSide; s++) {
    const sx = X_START + (s + 0.5) * ribbonSpacingSide;
    const isMaroon = (s % 2 === 0);
    const rLen = 0.40 + Math.sin(s * 1.4) * 0.08;

    const ribbon = BABYLON.MeshBuilder.CreatePlane(`study_ribbon_side_${s}`, {
      width: 0.11,
      height: rLen,
    }, scene);
    ribbon.parent = root;
    ribbon.position = new BABYLON.Vector3(sx, wireSideY - rLen / 2, wireSideZ);
    ribbon.rotation.y = Math.sin(s * 0.8) * 0.18;
    ribbon.rotation.x = Math.cos(s * 1.1) * 0.12;
    ribbon.material = isMaroon ? buntingMaroonMat : buntingGoldMat;
  }

  // ── 10. Framed Bulletin Notice Showcase on Library Right Side Wall ────────
  // Exterior South wall (sw_h_gf) occupies Z = 4.75..5.15, so outer stucco face is Z = 4.75
  const EXT_WALL_FACE_Z = WALL_Z - 0.40; // 4.75m
  const bFrame = BABYLON.MeshBuilder.CreateBox('study_wall_board_frame', {
    width: 1.65,
    height: 1.25,
    depth: 0.06,
  }, scene);
  bFrame.parent = root;
  bFrame.position = new BABYLON.Vector3(X_START + 2.40, 1.75, EXT_WALL_FACE_Z - 0.03);
  bFrame.material = steelMat;

  const bBoard = BABYLON.MeshBuilder.CreatePlane('study_wall_board_plane', {
    width: 1.55,
    height: 1.15,
  }, scene);
  bBoard.parent = root;
  bBoard.position = new BABYLON.Vector3(X_START + 2.40, 1.75, EXT_WALL_FACE_Z - 0.065);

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

  // Blue Stadium Chairs along library right side wall
  const chairMat = new BABYLON.StandardMaterial('mat_study_wall_chairs', scene);
  chairMat.diffuseColor = new BABYLON.Color3(0.08, 0.16, 0.32); // Stadium Blue
  const chairSteelMat = new BABYLON.StandardMaterial('mat_study_wall_chair_steel', scene);
  chairSteelMat.diffuseColor = new BABYLON.Color3(0.2, 0.2, 0.2);

  const seatBeam = BABYLON.MeshBuilder.CreateBox('study_wall_chair_beam', {
    width: 3.6,
    height: 0.05,
    depth: 0.05,
  }, scene);
  seatBeam.parent = root;
  seatBeam.position = new BABYLON.Vector3(X_START + 6.2, 0.36, EXT_WALL_FACE_Z - 0.26);
  seatBeam.material = chairSteelMat;

  for (let sc = 0; sc < 6; sc++) {
    const scx = (X_START + 4.6) + sc * 0.58;
    const seat = BABYLON.MeshBuilder.CreateBox(`study_wall_seat_${sc}`, {
      width: 0.44,
      height: 0.04,
      depth: 0.42,
    }, scene);
    seat.parent = root;
    seat.position = new BABYLON.Vector3(scx, 0.45, EXT_WALL_FACE_Z - 0.26);
    seat.material = chairMat;
    seat.checkCollisions = true;

    const sBack = BABYLON.MeshBuilder.CreateBox(`study_wall_seat_back_${sc}`, {
      width: 0.42,
      height: 0.38,
      depth: 0.04,
    }, scene);
    sBack.parent = root;
    sBack.position = new BABYLON.Vector3(scx, 0.65, EXT_WALL_FACE_Z - 0.07);
    sBack.rotation.x = -0.12;
    sBack.material = chairMat;
  }

  // ── 11. Interactive Section Trigger for Outdoor Commons ───────────────────
  const studyTrigger = BABYLON.MeshBuilder.CreateBox('section_outdoor_study_area', {
    width: SPAN_X,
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
    bounds: {
      minX: X_START,
      maxX: X_END,
      minZ: FRONT_Z,
      maxZ: EXT_WALL_FACE_Z + 0.05,
      minY: -0.5,
      maxY: 3.2,
    },
  };

  console.log('[OutdoorStudyArea] Built authentic Outdoor LRC Study Commons along library RIGHT SIDE WALL.');
  return root;
}
