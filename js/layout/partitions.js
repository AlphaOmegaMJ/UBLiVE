/**
 * partitions.js — Authentic UB LRC Entrance Lobby, Glass Partitions, OPAC Counter & Entry Doors.
 *
 * Faithfully reproduces the entrance walkthrough video (00:00–00:10) and the two side-by-side
 * entrance lobby panorama photos (media_1794977029601_349f4ab0.png & media_1794977025028_dcfc40d4.jpg):
 *
 * 1. Continuous High-Gloss White Ceramic Tile Floor across the Entrance Vestibule, Lobby
 *    (X = -17.33 -> -11.33, Z = 5.15 -> 24.21), Discussion Room 1, and Main Reading Hallway.
 * 2. Main West Entrance (X = -17.33 & X = -14.58, Z = 16.03 — Video 00:00–00:02):
 *    - Dark grey entrance doormat, aluminum-framed double glass doorway with central vertical
 *      aluminum/glass mullion post, "LEARNING RESOURCE CENTER / MAIN" white/maroon header sign,
 *      illuminated green "EXIT" sign, coral/red "EXIT" (left) & "ENTRANCE" (right) transom plaques,
 *      pink reminder poster on central mullion, and stainless-steel U-turnstile barrier rail.
 * 3. North 3-Bay Wood-and-Glass Partition & Displays (X = -11.33, Z = 17.65 -> 23.80):
 *    - "80th FOUNDING ANNIVERSARY" translucent gold/white banner & book shelf (Bay 3),
 *    - "36th LIBRARY AND INFORMATION SERVICES MONTH — ASEAN LINK" colorful board on cabinet (Bay 2),
 *    - "Gender and Development Corner" display table with magenta-pink & lime-green pleated skirt (Bay 1).
 * 4. Central Aluminum-Framed Double Glass Doorway into Main Hall (X = -11.33, Z = 15.10 -> 17.20):
 *    - Flanked by North White Pillar (Z = 17.42) and South White Pillar (Z = 14.15),
 *    - Silver anodized aluminum door frame & leaves with curved semicircular D-handles, "SCAN ME"
 *      QR poster on left glass leaf, hanging "INFORMATION" sign, ceiling orbit fan, air-curtain unit,
 *      and interior Control Desk + white column + low wooden bookcase with colorful books inside.
 * 5. South White Pillar ("NOTICE: NO FOOD OR DRINK ALLOWED") & Bag Deposit Desk (X = -12.02, Z = 14.15):
 *    - Warm brown wooden desk with raised box tier, "BAGS ARE NOT ALLOWED INSIDE" white tent sign,
 *      "BAG DEPOSIT AREA REMINDERS" red-bordered plaque, and blue backpack.
 * 6. 4-Bay Wood-and-Glass Partition, Slanted Logbook Podium, 4-Bay OPAC Counter & "HANDLING COMPLAINTS"
 *    A-Frame Easel (X = -11.33 -> -11.78, Z = 9.05 -> 13.92):
 *    - Hanging "ONLINE PUBLIC ACCESS CATALOG" ceiling sign + white dome CCTV camera,
 *    - Slanted wooden logbook lectern stand (Z = 13.42),
 *    - 4-bay dark-brown wooden OPAC counter (Z = 10.32 -> 13.08) with 2 black flat-screen monitors,
 *      2 keyboards & mice, 2 black ATX PC towers in lower bays, 2 QR survey stands, and
 *      "Customer Satisfaction Survey" glass sign (wired with interactive opac_kiosk metadata),
 *    - Dark-brown wooden A-frame easel ("HANDLING COMPLAINTS / PROCEDURES") at Z = 9.52,
 *    - Grey slotted-steel periodical racks & "Knowledge Collection" blue banner visible behind the glass.
 * 7. South Staircase Header ("ENTRANCE" + CCTV), Round Black Trash Bin & South Wall Doorway (Video 00:06–00:07).
 */

import {
  BW, CH, FLOOR_HEIGHT,
  Z_PART_S, Z_N_WALL, Z_NWR_S,
  WEST_DOOR_Z, WEST_DOOR_W,
  BD_MAX, X_W_MID, X_E_ENTRY, V1X,
} from './anchors.js';
import { C, mkMat, createWall, vWall } from './walls.js';

export function buildGlassPartition(scene, parent) {
  const root = new BABYLON.TransformNode('lobby_partition_root', scene);
  root.parent = parent;

  const px = X_W_MID; // -11.33

  // ── Material Helpers ────────────────────────────────────────────────────────
  const mat = (name, r, g, b, { spec = 0.12, power = 24, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_lp_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  const makeUnlitSignMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_unlit_lp_' + name, scene);
    m.diffuseTexture  = dt;
    m.emissiveTexture = dt;
    m.emissiveColor   = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  const woodDark    = mat('wood_dark',    0.35, 0.17, 0.08, { spec: 0.22, power: 32 }); // Dark mahogany frame & OPAC counter
  const woodMed     = mat('wood_med',     0.58, 0.36, 0.20, { spec: 0.20, power: 28 }); // Warm brown Bag Deposit desk
  const woodTrim    = mat('wood_trim',    0.28, 0.13, 0.06, { spec: 0.18, power: 24 });
  const glassMat    = mat('glass_clear',  0.88, 0.94, 0.98, { spec: 0.92, power: 64, alpha: 0.16 });
  const alumMat     = mat('alum_silver',  0.78, 0.80, 0.83, { spec: 0.88, power: 64, emi: [0.08, 0.08, 0.09] });
  const chromeMat   = mat('chrome_steel', 0.84, 0.86, 0.90, { spec: 0.95, power: 64, emi: [0.10, 0.10, 0.11] });
  const wallWhite   = mat('wall_white',   0.95, 0.95, 0.94, { spec: 0.06, power: 16, emi: [0.08, 0.08, 0.08] });
  const stairWall   = mat('stair_peach',  0.88, 0.78, 0.68, { spec: 0.08, power: 16 });
  const blackMat    = mat('black_pc',     0.10, 0.11, 0.13, { spec: 0.35, power: 32 });
  const darkGreyMat = mat('dark_grey',    0.22, 0.24, 0.26, { spec: 0.15, power: 16 });
  const metalGrey   = mat('metal_rack',   0.74, 0.76, 0.78, { spec: 0.40, power: 36, emi: [0.10, 0.10, 0.11] });
  const pinkSkirt   = mat('pink_skirt',   0.92, 0.22, 0.56, { spec: 0.15, power: 20, emi: [0.12, 0.03, 0.07] });
  const greenSkirt  = mat('green_skirt',  0.48, 0.78, 0.16, { spec: 0.15, power: 20, emi: [0.06, 0.10, 0.02] });
  const bagBlue     = mat('bag_blue',     0.16, 0.36, 0.54, { spec: 0.18, power: 20 });

  const box = (name, w, h, d, cx, cy, cz, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('lp_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(cx, yPos(cy), cz);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };
  function yPos(v) { return v; }

  const cyl = (name, dTop, dBot, h, cx, cy, cz, m, coll = false, par = root, tess = 20) => {
    const c = BABYLON.MeshBuilder.CreateCylinder('lp_' + name, {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess,
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(cx, cy, cz);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  const plane = (name, w, h, cx, cy, cz, rotY, m, par = root) => {
    const p = BABYLON.MeshBuilder.CreatePlane('lp_' + name, { width: w, height: h }, scene);
    p.parent = par;
    p.position = new BABYLON.Vector3(cx, cy, cz);
    p.rotation.y = rotY;
    p.material = m;
    return p;
  };

  // ── 1. Continuous High-Gloss White Ceramic Tile Floor Overlay ───────────────
  // Covers the entire Entrance Foyer & Discussion Room 1 (X = -17.33 -> -11.33, Z = 5.15 -> 24.21)
  // plus the Reading Room Entry Promenade (X = -11.33 -> -4.50, Z = 15.65 -> 22.00)
  const buildLobbyTileFloor = () => {
    const res = 512;
    const dtTile = new BABYLON.DynamicTexture('dt_lp_white_tile', { width: res, height: res }, scene, false);
    const tCtx = dtTile.getContext();
    tCtx.fillStyle = '#f2f3f5';
    tCtx.fillRect(0, 0, res, res);
    tCtx.fillStyle = '#f9fafb';
    tCtx.fillRect(5, 5, res - 10, res - 10);
    tCtx.fillStyle = '#b4b8bf';
    tCtx.fillRect(0, 0, res, 5);
    tCtx.fillRect(0, 0, 5, res);
    tCtx.fillRect(res - 5, 0, 5, res);
    tCtx.fillRect(0, res - 5, res, 5);
    dtTile.update();
    dtTile.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    dtTile.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;

    const addTilePatch = (name, x1, x2, z1, z2, y = 0.003) => {
      const w = Math.abs(x2 - x1);
      const d = Math.abs(z2 - z1);
      const cloneTex = dtTile.clone();
      cloneTex.uScale = w / 0.45;
      cloneTex.vScale = d / 0.45;
      const fMat = new BABYLON.StandardMaterial('mat_lp_floor_' + name, scene);
      fMat.diffuseTexture = cloneTex;
      fMat.specularColor  = new BABYLON.Color3(0.55, 0.55, 0.58);
      fMat.specularPower  = 64;
      const g = BABYLON.MeshBuilder.CreateGround('lp_floor_' + name, { width: w, height: d }, scene);
      g.parent = root;
      g.position = new BABYLON.Vector3((x1 + x2) / 2, y, (z1 + z2) / 2);
      g.material = fMat;
      g.checkCollisions = false;
      g.receiveShadows  = true;
    };

    // Entire West Wing Lobby, Discussion Room 1, Depository & both Staircase landings
    addTilePatch('foyer_main', -17.33, -11.33, 5.15, 29.01, 0.003);
    // Main Reading Hallway & North-West Display Hall East of the Aluminum Glass Doorway
    addTilePatch('hall_promenade', -11.33, 7.50, 15.65, 24.21, 0.003);
    // Chief Librarian / Office Rooms behind the Lounge Couch (X = -5.33 -> 0.47, Z = 10.65 -> 15.65)
    addTilePatch('east_rooms_floor', -5.33, 0.47, 10.65, 15.65, 0.003);
  };
  buildLobbyTileFloor();

  // ── 2. Concrete Walls Beside Both Staircases (X = -11.33) ───────────────────
  // South staircase wall runs Z = 5.15 -> 9.00 (leaving Z = 9.00 -> 13.92 open for the 4-bay OPAC glass partition!)
  vWall(scene, parent, 'stair_concrete_wall_south', px, Z_PART_S, 9.00, stairWall);
  vWall(scene, parent, 'stair_concrete_wall_north', px, Z_NWR_S,  Z_N_WALL, stairWall);

  // Continuous ceiling wood cornice molding along Lobby East & West walls
  box('lobby_cornice_e', 0.08, 0.09, 15.20, px - 0.04, CH - 0.045, 16.60, woodTrim, false);

  // ── 3. North 3-Bay Wood-and-Glass Partition & Displays (Z = 17.65 -> 24.21) ─
  // Matches left half of media_1794977029601_349f4ab0.png
  const nStart = 17.64;
  const nEnd   = Z_NWR_S; // 24.21
  const nLen   = nEnd - nStart;
  const nMidZ  = (nStart + nEnd) / 2;
  const wainH  = 0.50;
  const transY = 2.42;
  const glassH = transY - wainH;
  const lintH  = CH - transY;

  box('gp_north_wainscot', 0.12, wainH, nLen, px, wainH / 2, nMidZ, woodDark, true);
  box('gp_north_sill_lip', 0.15, 0.04, nLen + 0.02, px, wainH, nMidZ, woodTrim, false);
  box('gp_north_glass',    0.05, glassH, nLen, px, wainH + glassH / 2, nMidZ, glassMat, true);
  box('gp_north_trans_bar', 0.11, 0.08, nLen, px, transY, nMidZ, woodDark, false);
  box('gp_north_trans_gls', 0.05, lintH - 0.08, nLen, px, transY + (lintH - 0.08) / 2, nMidZ, glassMat, false);
  box('gp_north_top_rail',  0.11, 0.08, nLen, px, CH - 0.04, nMidZ, woodDark, false);

  for (const mz of [17.66, 19.65, 21.75, 23.85]) {
    box(`gp_north_mull_${mz.toFixed(1)}`, 0.11, CH, 0.09, px, CH / 2, mz, woodDark, false);
  }

  // ── 3B. North-West Display & Information Hall Inside the Aluminum Doorway (media_1794980320206_5e59b256.mp4 00:00–00:12) ──
  const yellowCloth = mat('yellow_cloth', 0.96, 0.80, 0.14, { spec: 0.15, power: 20, emi: [0.10, 0.08, 0.01] });
  const maroonSkirt = mat('maroon_skirt', 0.56, 0.08, 0.15, { spec: 0.15, power: 20, emi: [0.07, 0.01, 0.02] });
  const maroonDark  = mat('maroon_dark',  0.40, 0.05, 0.10, { spec: 0.12, power: 16 });
  const cyanSkirt   = mat('cyan_skirt',   0.04, 0.56, 0.84, { spec: 0.15, power: 20, emi: [0.01, 0.07, 0.11] });
  const cyanFold    = mat('cyan_fold',    0.03, 0.42, 0.68, { spec: 0.12, power: 16 });
  const pinkFold    = mat('pink_fold',    0.76, 0.14, 0.44, { spec: 0.12, power: 16 });
  const greenFold   = mat('green_fold',   0.36, 0.62, 0.10, { spec: 0.12, power: 16 });
  const fireRed     = mat('fire_red_lp',  0.82, 0.12, 0.14, { spec: 0.45, power: 36, emi: [0.10, 0.01, 0.01] });
  const plantGreen  = mat('plant_grn_lp', 0.18, 0.52, 0.22, { spec: 0.25, power: 24 });
  const goldFoil    = mat('gold_foil_lp', 0.88, 0.70, 0.20, { spec: 0.70, power: 48, emi: [0.10, 0.08, 0.02] });

  // Helper to add vertical fabric pleats along a table skirt front
  const addPleatFolds = (pfx, cx, cz, w, h, d, foldMat, count, par = root) => {
    const step = w / count;
    for (let i = 0; i < count; i++) {
      const fx = cx - w / 2 + step * (i + 0.5);
      box(`${pfx}_pf_${i}`, step * 0.36, h, 0.018, fx, h / 2, cz - d / 2 - 0.006, foldMat, false, par);
    }
  };

  // (a) Left/West Wall Display Table (X = -10.68, Z = 20.35, parallel to West glass partition — 00:03–00:05):
  //     Golden-Yellow Top Cloth & Deep Maroon Swag-Pleated Skirt + "80th FOUNDING ANNIVERSARY" Backdrop + 3 Commemorative Plaques!
  const ymX = px + 0.65; // -10.68
  const ymZ = 20.35;
  const ymW = 0.62;
  const ymL = 1.56;
  const ymH = 0.76;
  box('ym_table_skirt', ymW, ymH - 0.08, ymL, ymX, (ymH - 0.08) / 2, ymZ, maroonSkirt, true);
  box('ym_table_top',   ymW + 0.04, 0.09, ymL + 0.04, ymX, ymH - 0.04, ymZ, yellowCloth, true);
  // Maroon vertical pleat ribs & draped swag border along East (+X) front face (00:04-00:05)
  for (let p = 0; p < 12; p++) {
    const pz = ymZ - ymL / 2 + 0.065 + p * (ymL / 12);
    box(`ym_pleat_${p}`, 0.018, ymH - 0.10, 0.04, ymX + ymW / 2 + 0.008, (ymH - 0.10) / 2, pz, maroonDark, false);
  }
  for (let sw = 0; sw < 3; sw++) {
    const sz = ymZ - ymL / 3 + sw * (ymL / 3);
    const swag = cyl(`ym_swag_${sw}`, 0.16, 0.16, ymL / 3 - 0.04, ymX + ymW / 2 + 0.015, ymH - 0.16, sz, maroonSkirt, false);
    swag.rotation.x = Math.PI / 2;
  }

  // 3 Angled Commemorative Plaques & Flat Display Books on top of Yellow/Maroon table (00:04-00:05):
  // 1. Left: Tall Gold-Face Plaque on Wooden Stand
  const plq1 = box('ym_plaque_gold_bg', 0.03, 0.42, 0.30, ymX - 0.04, ymH + 0.21, ymZ - 0.46, woodDark, false);
  plq1.rotation.z = -0.22;
  const plq1Face = box('ym_plaque_gold_fg', 0.01, 0.36, 0.24, ymX - 0.02, ymH + 0.21, ymZ - 0.46, goldFoil, false);
  plq1Face.rotation.z = -0.22;
  // 2. Center: Dark Maroon/Gold Framed Plaque
  const plq2 = box('ym_plaque_mid_bg', 0.03, 0.32, 0.28, ymX - 0.04, ymH + 0.16, ymZ - 0.06, woodDark, false);
  plq2.rotation.z = -0.24;
  const plq2Face = box('ym_plaque_mid_fg', 0.01, 0.24, 0.20, ymX - 0.02, ymH + 0.16, ymZ - 0.06, wallWhite, false);
  plq2Face.rotation.z = -0.24;
  // 3. Right: Framed Certificate Plaque
  const plq3 = box('ym_plaque_rt_bg', 0.025, 0.28, 0.24, ymX - 0.02, ymH + 0.14, ymZ + 0.34, woodMed, false);
  plq3.rotation.z = -0.24;
  // Flat brochures/books along the front edge of the yellow table
  for (let b = 0; b < 4; b++) {
    box(`ym_flat_bk_${b}`, 0.18, 0.02, 0.24, ymX + 0.16, ymH + 0.015, ymZ - 0.48 + b * 0.32, wallWhite, false);
  }

  // "80th FOUNDING ANNIVERSARY — UNIVERSITY OF BATANGAS" Purple-Maroon & Gold Tarpaulin Banner directly behind the Yellow/Maroon table (00:04-00:05!)
  const dtAnniv = new BABYLON.DynamicTexture('dt_lp_anniv_sign', { width: 512, height: 340 }, scene, false);
  const anCtx = dtAnniv.getContext();
  const anGrad = anCtx.createLinearGradient(0, 0, 512, 340);
  anGrad.addColorStop(0, '#4a1d3d');
  anGrad.addColorStop(0.5, '#6b213c');
  anGrad.addColorStop(1, '#3b152f');
  anCtx.fillStyle = anGrad;
  anCtx.fillRect(0, 0, 512, 340);
  anCtx.strokeStyle = '#fbbf24';
  anCtx.lineWidth = 6;
  anCtx.strokeRect(10, 10, 492, 320);
  anCtx.fillStyle = '#fde68a';
  anCtx.font = 'bold 20px Arial, sans-serif';
  anCtx.textAlign = 'center';
  anCtx.fillText('UNIVERSITY OF BATANGAS', 256, 48);
  anCtx.fillStyle = '#fbbf24';
  anCtx.font = '900 104px Georgia, serif';
  anCtx.fillText('80th', 235, 158);
  anCtx.fillStyle = '#ffffff';
  anCtx.font = 'bold 34px Georgia, serif';
  anCtx.fillText('FOUNDING', 256, 218);
  anCtx.fillText('ANNIVERSARY', 256, 260);
  anCtx.fillStyle = '#fde68a';
  anCtx.font = 'italic 18px Georgia, serif';
  anCtx.fillText('Celebrating 80 Years of Academic Excellence', 256, 302);
  dtAnniv.update();
  box('anniv_banner_back', 0.025, 0.94, 1.48, px + 0.14, 1.24, ymZ, woodDark, false);
  plane('anniv_banner', 1.44, 0.90, px + 0.16, 1.24, ymZ, -Math.PI / 2, makeUnlitSignMat('anniv_sign', dtAnniv));
  plane('anniv_banner_lobby', 1.44, 0.90, px - 0.06, 1.42, 22.15, Math.PI / 2, makeUnlitSignMat('anniv_sign_lob', dtAnniv));

  // (a2) Tall Vertical "UB" Photo Collage Standee Board with Yellow Flowers & Green Leaf Garland (00:04–00:05, between Yellow/Maroon & Blue SDG tables!)
  const ubBoardNode = new BABYLON.TransformNode('lp_ub_photo_board_node', scene);
  ubBoardNode.parent = root;
  ubBoardNode.position = new BABYLON.Vector3(-10.58, 0, 21.82);
  ubBoardNode.rotation.y = -0.42; // Angled in the corner between the West glass partition and the SDG table (00:04-00:05)

  const ubW = 0.84;
  const ubH = 1.82;
  box('ub_photo_frame', 0.04, ubH, ubW, 0, ubH / 2, 0, metalGrey, true, ubBoardNode);

  const dtUbGrid = new BABYLON.DynamicTexture('dt_lp_ub_photo_grid', { width: 512, height: 1024 }, scene, false);
  const ugCtx = dtUbGrid.getContext();
  ugCtx.fillStyle = '#cbd5e1';
  ugCtx.fillRect(0, 0, 512, 1024);
  // Top crimson/gold "UB" varsity emblem
  ugCtx.fillStyle = '#991b1b';
  ugCtx.fillRect(156, 16, 200, 96);
  ugCtx.strokeStyle = '#ffffff';
  ugCtx.lineWidth = 6;
  ugCtx.strokeRect(156, 16, 200, 96);
  ugCtx.fillStyle = '#ffffff';
  ugCtx.font = '900 76px "Arial Black", Arial, sans-serif';
  ugCtx.textAlign = 'center';
  ugCtx.fillText('UB', 256, 92);
  // Yellow paper flowers at top-left & top-right corners (00:05)
  ugCtx.fillStyle = '#facc15';
  ugCtx.beginPath(); ugCtx.arc(54, 64, 42, 0, Math.PI * 2); ugCtx.fill();
  ugCtx.beginPath(); ugCtx.arc(458, 64, 42, 0, Math.PI * 2); ugCtx.fill();
  // Green leafy garland along right & bottom border (00:05)
  ugCtx.fillStyle = '#22c55e';
  ugCtx.fillRect(456, 120, 48, 880);
  ugCtx.fillRect(16, 948, 488, 64);
  // 3 columns x 4 rows of framed portrait photographs (00:05)
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const px0 = 32 + c * 138;
      const py0 = 140 + r * 195;
      ugCtx.fillStyle = '#1e293b';
      ugCtx.fillRect(px0, py0, 118, 168);
      ugCtx.fillStyle = '#f8fafc';
      ugCtx.fillRect(px0 + 8, py0 + 8, 102, 152);
      ugCtx.fillStyle = '#94a3b8';
      ugCtx.fillRect(px0 + 16, py0 + 18, 86, 96);
      ugCtx.fillStyle = '#475569';
      ugCtx.beginPath(); ugCtx.arc(px0 + 59, py0 + 54, 20, 0, Math.PI * 2); ugCtx.fill();
      ugCtx.fillRect(px0 + 34, py0 + 78, 50, 34);
    }
  }
  dtUbGrid.update();
  plane('ub_photo_grid_face', ubW - 0.04, ubH - 0.04, 0.024, ubH / 2, 0, -Math.PI / 2, makeUnlitSignMat('ub_grid', dtUbGrid), ubBoardNode);

  // (b) 3 Pleated-Skirt Display Tables along the North Half-Height Partition (Z = 22.85 -> 23.10, facing South -Z in 00:05–00:08!)
  const dispZ = 23.08;
  const dispD = 0.64;
  const dispH = 0.76;

  // Table 2 (Left, X = -9.52, Z = 22.78, slightly angled in corner — 00:05–00:06):
  // Bright Sky-Blue Pleated Skirt + White Top + "SUSTAINABLE DEVELOPMENT GOALS" (17 SDGs) Board
  const sdgNode = new BABYLON.TransformNode('lp_sdg_table_node', scene);
  sdgNode.parent = root;
  sdgNode.position = new BABYLON.Vector3(-9.52, 0, 22.78);
  sdgNode.rotation.y = 0.26; // Angled across the corner as shown in 00:05-00:06!
  const t1W = 1.48;
  box('sdg_table_skirt', t1W, dispH - 0.06, dispD, 0, (dispH - 0.06) / 2, 0, cyanSkirt, true, sdgNode);
  box('sdg_table_top',   t1W + 0.03, 0.07, dispD + 0.03, 0, dispH - 0.03, 0, wallWhite, true, sdgNode);
  addPleatFolds('sdg', 0, 0, t1W, dispH - 0.06, dispD, cyanFold, 14, sdgNode);
  // 2 stepped tiers of colorful upright face-out books on SDG table (00:05-00:06)
  box('sdg_riser', t1W - 0.24, 0.10, 0.20, 0, dispH + 0.05, 0.06, wallWhite, false, sdgNode);
  for (let b = 0; b < 5; b++) {
    const bx = -0.52 + b * 0.26;
    const bk1 = box(`sdg_bk_f_${b}`, 0.15, 0.21, 0.035, bx, dispH + 0.105, -0.14, (b % 2 === 0) ? cyanSkirt : wallWhite, false, sdgNode);
    bk1.rotation.x = -0.16;
    if (b < 4) {
      const bk2 = box(`sdg_bk_b_${b}`, 0.15, 0.21, 0.035, bx + 0.13, dispH + 0.20, 0.06, (b % 2 === 0) ? goldFoil : pinkSkirt, false, sdgNode);
      bk2.rotation.x = -0.16;
    }
  }
  const dtSdg = new BABYLON.DynamicTexture('dt_lp_sdg_board', { width: 512, height: 320 }, scene, false);
  const sCtx = dtSdg.getContext();
  sCtx.fillStyle = '#ffffff';
  sCtx.fillRect(0, 0, 512, 320);
  sCtx.fillStyle = '#0284c7';
  sCtx.font = '900 26px "Arial Black", Arial, sans-serif';
  sCtx.textAlign = 'center';
  sCtx.fillText('SUSTAINABLE DEVELOPMENT', 256, 38);
  sCtx.fillText('GOALS', 256, 68);
  const sdgCols = ['#e5243b', '#dda63a', '#4c9f38', '#c5192d', '#ff3a21', '#26bde2', '#fcc30b', '#a21942', '#fd6925', '#dd1367', '#fd9d24', '#bf8b2e', '#3f7e44', '#0a97d9', '#56c02b', '#00689d', '#19486a'];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const idx = r * 6 + c;
      if (idx < 17) {
        sCtx.fillStyle = sdgCols[idx];
        sCtx.fillRect(34 + c * 75, 86 + r * 72, 66, 64);
      }
    }
  }
  dtSdg.update();
  box('sdg_board_backing', 1.36, 0.80, 0.035, 0, dispH + 0.40, 0.22, wallWhite, false, sdgNode);
  plane('sdg_board_face',  1.32, 0.76, 0, dispH + 0.40, 0.198, 0, makeUnlitSignMat('sdg_sign', dtSdg), sdgNode);

  // Table 3 (Center, X = -7.84, Z = 23.08 — 00:06–00:07):
  // Solid Hot-Pink Pleated Skirt + White Top + "36th LIBRARY AND INFORMATION SERVICES MONTH — ASEAN LINK" Banner
  const t2X = -7.84;
  const t2W = 1.72;
  box('asean_table_skirt', t2W, dispH - 0.06, dispD, t2X, (dispH - 0.06) / 2, dispZ, pinkSkirt, true);
  box('asean_table_top',   t2W + 0.03, 0.07, dispD + 0.03, t2X, dispH - 0.03, dispZ, wallWhite, true);
  addPleatFolds('asean', t2X, dispZ, t2W, dispH - 0.06, dispD, pinkFold, 16);
  for (let b = 0; b < 6; b++) {
    const bx = t2X - 0.65 + b * 0.26;
    const bk = box(`asean_bk_${b}`, 0.15, 0.22, 0.035, bx, dispH + 0.11, dispZ - 0.10, (b % 3 === 0) ? goldFoil : (b % 2 === 0 ? wallWhite : bagBlue), false);
    bk.rotation.x = -0.18;
  }
  const dtAsean = new BABYLON.DynamicTexture('dt_lp_asean_sign', { width: 512, height: 320 }, scene, false);
  const aCtx = dtAsean.getContext();
  aCtx.fillStyle = '#fffbeb';
  aCtx.fillRect(0, 0, 512, 320);
  aCtx.fillStyle = '#0284c7';
  aCtx.fillRect(0, 0, 512, 48);
  aCtx.fillStyle = '#f59e0b';
  aCtx.fillRect(0, 268, 512, 52);
  aCtx.fillStyle = '#1e3a8a';
  aCtx.font = 'bold 20px Arial, sans-serif';
  aCtx.textAlign = 'center';
  aCtx.fillText('36th LIBRARY AND INFORMATION SERVICES MONTH', 256, 82);
  aCtx.fillStyle = '#dc2626';
  aCtx.font = '900 44px "Arial Black", Arial, sans-serif';
  aCtx.fillText('ASEAN LINK:', 256, 144);
  aCtx.fillStyle = '#0f766e';
  aCtx.font = 'italic bold 24px Georgia, serif';
  aCtx.fillText('Boundless Possibilities', 256, 188);
  aCtx.fillText('for Culture, Learning & Collaboration', 256, 224);
  dtAsean.update();
  const aseanMat = makeUnlitSignMat('asean_sign', dtAsean);
  box('asean_board_backing', 1.62, 0.84, 0.035, t2X, dispH + 0.42, dispZ + 0.22, wallWhite, false);
  plane('asean_board_face',  1.58, 0.80, t2X, dispH + 0.42, dispZ + 0.198, 0, aseanMat);

  // Table 4 (Right, X = -6.24, Z = 23.08 — 00:07–00:08):
  // 100% Solid Lime-Green Pleated Skirt + White Top + "Gender and Development Corner" Banner
  const t3X = -6.24;
  const t3W = 1.36;
  box('gad_skirt_green', t3W, dispH - 0.06, dispD, t3X, (dispH - 0.06) / 2, dispZ, greenSkirt, true);
  box('gad_table_top',   t3W + 0.03, 0.07, dispD + 0.03, t3X, dispH - 0.03, dispZ, wallWhite, true);
  addPleatFolds('gad', t3X, dispZ, t3W, dispH - 0.06, dispD, greenFold, 14);
  box('gad_riser', t3W - 0.20, 0.10, 0.20, t3X, dispH + 0.05, dispZ + 0.06, wallWhite, false);
  for (let b = 0; b < 4; b++) {
    const bx = t3X - 0.44 + b * 0.29;
    const bk1 = box(`gad_book_f_${b}`, 0.15, 0.21, 0.035, bx, dispH + 0.105, dispZ - 0.12, (b % 2 === 0) ? wallWhite : pinkSkirt, false);
    bk1.rotation.x = -0.16;
    if (b < 3) {
      const bk2 = box(`gad_book_b_${b}`, 0.15, 0.21, 0.035, bx + 0.14, dispH + 0.20, dispZ + 0.06, (b % 2 === 0) ? bagBlue : goldFoil, false);
      bk2.rotation.x = -0.16;
    }
  }
  const dtGad = new BABYLON.DynamicTexture('dt_lp_gad_sign', { width: 512, height: 260 }, scene, false);
  const gCtx = dtGad.getContext();
  const gadGrad = gCtx.createLinearGradient(0, 0, 512, 260);
  gadGrad.addColorStop(0, '#e0f2fe');
  gadGrad.addColorStop(0.6, '#ffffff');
  gadGrad.addColorStop(1, '#bae6fd');
  gCtx.fillStyle = gadGrad;
  gCtx.fillRect(0, 0, 512, 260);
  gCtx.strokeStyle = '#ec4899';
  gCtx.lineWidth = 10;
  gCtx.beginPath(); gCtx.arc(96, 140, 40, 0, Math.PI * 2); gCtx.stroke();
  gCtx.strokeStyle = '#0284c7';
  gCtx.beginPath(); gCtx.arc(138, 114, 40, 0, Math.PI * 2); gCtx.stroke();
  gCtx.fillStyle = '#0284c7';
  gCtx.font = 'bold 38px Arial, sans-serif';
  gCtx.textAlign = 'center';
  gCtx.fillText('Gender', 330, 82);
  gCtx.fillStyle = '#ec4899';
  gCtx.font = 'italic bold 26px Arial, sans-serif';
  gCtx.fillText('and', 330, 118);
  gCtx.fillStyle = '#4f46e5';
  gCtx.font = 'bold 34px Arial, sans-serif';
  gCtx.fillText('Development', 330, 158);
  gCtx.fillStyle = '#0284c7';
  gCtx.fillText('Corner', 330, 198);
  dtGad.update();
  box('gad_board_backing', 1.30, 0.74, 0.035, t3X, dispH + 0.37, dispZ + 0.22, wallWhite, false);
  plane('gad_header_sign', 1.26, 0.70, t3X, dispH + 0.37, dispZ + 0.198, 0, makeUnlitSignMat('gad_sign', dtGad));

  // (c) North-Central White Structural Column (X = -5.33, Z = 23.36) with 3D Red Fire Extinguisher, "FIRE" Arrow Sign & Variegated Leaf Plant (00:08–00:09!)
  const ncPilX = -5.33;
  const ncPilZ = 23.36;
  box('nc_hall_pillar',       0.44, CH, 0.44, ncPilX, CH / 2, ncPilZ, wallWhite, true);
  box('nc_hall_pillar_crown', 0.50, 0.10, 0.50, ncPilX, CH - 0.05, ncPilZ, woodTrim, false);
  box('nc_hall_pillar_base',  0.48, 0.09, 0.48, ncPilX, 0.045, ncPilZ, woodTrim, false);

  // 3D Red Fire Extinguisher Cylinder + White Label Band + Black Hose + "FIRE" Downward-Arrow Sign on South (-Z) Face of Column (00:08-00:09!)
  const feSouthZ = ncPilZ - 0.22;
  cyl('nc_pil_fe_tank',  0.13, 0.13, 0.40, ncPilX, 1.04, feSouthZ - 0.075, fireRed, false);
  const feTop = BABYLON.MeshBuilder.CreateSphere('lp_nc_fe_dome', { diameter: 0.13 }, scene);
  feTop.parent = root;
  feTop.position = new BABYLON.Vector3(ncPilX, 1.24, feSouthZ - 0.075);
  feTop.material = fireRed;
  cyl('nc_pil_fe_band',  0.134, 0.134, 0.15, ncPilX, 1.04, feSouthZ - 0.075, wallWhite, false);
  cyl('nc_pil_fe_valve', 0.04, 0.05, 0.07, ncPilX, 1.29, feSouthZ - 0.075, chromeMat, false);
  cyl('nc_pil_fe_hose',  0.018, 0.022, 0.34, ncPilX - 0.07, 1.08, feSouthZ - 0.075, blackMat, false);
  box('nc_pil_fe_tag',   0.06, 0.11, 0.008, ncPilX + 0.04, 1.18, feSouthZ - 0.145, wallWhite, false);

  const dtFeArrow = new BABYLON.DynamicTexture('dt_lp_fe_arrow', { width: 128, height: 320 }, scene, false);
  const faCtx = dtFeArrow.getContext();
  faCtx.fillStyle = '#ffffff';
  faCtx.fillRect(0, 0, 128, 320);
  faCtx.strokeStyle = '#dc2626';
  faCtx.lineWidth = 10;
  faCtx.strokeRect(6, 6, 116, 308);
  faCtx.fillStyle = '#dc2626';
  faCtx.font = '900 32px "Arial Black", Arial, sans-serif';
  faCtx.textAlign = 'center';
  faCtx.fillText('FIRE', 64, 46);
  faCtx.fillRect(48, 64, 32, 160);
  faCtx.beginPath();
  faCtx.moveTo(22, 214);
  faCtx.lineTo(106, 214);
  faCtx.lineTo(64, 294);
  faCtx.closePath();
  faCtx.fill();
  dtFeArrow.update();
  plane('nc_pil_fe_arrow_sign', 0.09, 0.24, ncPilX, 1.54, feSouthZ - 0.006, 0, makeUnlitSignMat('fe_arrow_lp', dtFeArrow));

  // Terracotta Potted Plant with Arching Green & Yellow Leaves at West-South Base of Column (00:08-00:09!)
  const potX = ncPilX - 0.28;
  const potZ = ncPilZ - 0.24;
  cyl('nc_pil_plant_pot', 0.24, 0.17, 0.25, potX, 0.125, potZ, woodMed, false);
  cyl('nc_pil_plant_rim', 0.26, 0.24, 0.035, potX, 0.24, potZ, woodMed, false);
  for (let lf = 0; lf < 9; lf++) {
    const ang = (lf * Math.PI * 2) / 9;
    const leaf = box(`nc_pil_leaf_${lf}`, 0.09, 0.34, 0.01, potX + Math.cos(ang) * 0.11, 0.34, potZ + Math.sin(ang) * 0.11, plantGreen, false);
    leaf.rotation.y = -ang + Math.PI / 2;
    leaf.rotation.x = 0.42;
  }

  // (d) Enclosed Periodicals & Staff Work Area Behind the Z = 23.55 Windowed Partition (00:05–00:10):
  //     Back White Interior Wall at Z = 27.60 (X = -11.33 -> -1.80) with Split-Type AC, Wall Clock, Whiteboard & Brown "EXIT" Door!
  const nwBackWallZ = 27.60;
  box('nw_staff_back_wall', 9.53, CH, 0.14, (-11.33 + -1.80) / 2, CH / 2, nwBackWallZ, wallWhite, true);
  box('nw_staff_back_crown', 9.53, 0.09, 0.18, (-11.33 + -1.80) / 2, CH - 0.045, nwBackWallZ, woodTrim, false);
  // White Split-Type Air Conditioner on back wall (00:06-00:08 at X = -6.75, Y = 2.68m)
  box('nw_hall_split_ac', 1.12, 0.30, 0.24, -6.75, 2.68, nwBackWallZ - 0.16, wallWhite, false);
  box('nw_hall_ac_louv',  0.98, 0.05, 0.02, -6.75, 2.58, nwBackWallZ - 0.28, blackMat, false);
  // Round White Wall Clock & Whiteboard on back wall (00:08-00:10 at X = -4.25)
  const clkRim = cyl('nw_staff_clock_rim', 0.34, 0.34, 0.04, -4.25, 2.52, nwBackWallZ - 0.08, woodDark, false);
  clkRim.rotation.x = Math.PI / 2;
  const clkFace = cyl('nw_staff_clock_face', 0.29, 0.29, 0.045, -4.25, 2.52, nwBackWallZ - 0.082, wallWhite, false);
  clkFace.rotation.x = Math.PI / 2;
  box('nw_staff_whiteboard', 1.85, 1.10, 0.04, -4.25, 1.52, nwBackWallZ - 0.09, wallWhite, false);
  box('nw_staff_wb_frame',   1.89, 1.14, 0.03, -4.25, 1.52, nwBackWallZ - 0.08, alumMat, false);
  // Brown Wooden Door with Green "EXIT" Sign on back wall (00:09-00:10 at X = -2.45)
  box('nw_staff_exit_door',  0.88, 2.12, 0.06, -2.45, 1.06, nwBackWallZ - 0.06, woodMed, false);
  box('nw_staff_exit_frame', 0.96, 2.16, 0.08, -2.45, 1.08, nwBackWallZ - 0.05, woodDark, false);
  box('nw_staff_exit_sign',  0.34, 0.14, 0.04, -2.45, 2.28, nwBackWallZ - 0.08, plantGreen, false);
  // Staff Desks, Monitors & Bookshelves inside X = -4.90 -> -2.30, Z = 24.50 -> 26.50 (visible through the 3 glass bays in 00:08-00:10!)
  box('nw_staff_bookcase', 0.36, 1.85, 2.10, -5.05, 0.925, 25.20, woodDark, false);
  for (const sy of [0.45, 0.85, 1.25, 1.62]) {
    box(`nw_staff_bks_${sy}`, 0.26, 0.26, 1.90, -5.02, sy + 0.13, 25.20, (sy > 1.0) ? bagBlue : fireRed, false);
  }
  box('nw_staff_desk', 1.55, 0.75, 0.70, -3.45, 0.375, 25.10, woodMed, false);
  box('nw_staff_mon1', 0.44, 0.28, 0.03, -3.75, 0.92, 25.10, blackMat, false);
  box('nw_staff_mon2', 0.44, 0.28, 0.03, -3.10, 0.92, 25.10, blackMat, false);

  // Ceiling Orbit Fan over Display Area (00:06-00:08)
  cyl('nw_hall_fan_rod',  0.025, 0.025, 0.26, -7.85, CH - 0.13, 21.10, wallWhite, false);
  cyl('nw_hall_fan_cage', 0.44, 0.40, 0.14, -7.85, CH - 0.30, 21.10, chromeMat, false);

  // ── 4. North White Structural Pillar (X = -11.33, Z = 17.42) with Twin Beige Light Switch Boxes (00:01–00:03) ──
  const nPilZ = 17.42;
  const pilW  = 0.44;
  box('north_white_pillar',       pilW, CH, pilW, px, CH / 2, nPilZ, wallWhite, true);
  box('north_white_pillar_crown', pilW + 0.08, 0.10, pilW + 0.08, px, CH - 0.05, nPilZ, woodTrim, false);
  box('north_white_pillar_base',  pilW + 0.04, 0.10, pilW + 0.04, px, 0.05, nPilZ, woodTrim, false);
  // Two side-by-side beige switch boxes + vertical conduit on East (+X) face of North White Pillar (00:01-00:03!)
  const swBeige = mat('sw_beige_lp', 0.85, 0.80, 0.66, { spec: 0.22 });
  for (const zOff of [-0.055, 0.055]) {
    box(`npil_sw_box_${zOff}`, 0.025, 0.13, 0.08, px + pilW / 2 + 0.012, 1.42, nPilZ + zOff, swBeige, false);
    box(`npil_sw_btn_${zOff}`, 0.032, 0.06, 0.04, px + pilW / 2 + 0.016, 1.42, nPilZ + zOff, wallWhite, false);
  }
  box('npil_sw_conduit', 0.018, CH - 1.50, 0.022, px + pilW / 2 + 0.009, 1.48 + (CH - 1.50) / 2, nPilZ, wallWhite, false);

  // ── 5. Central Aluminum-Framed Double Glass Doorway into Main Hall (Z = 15.14 -> 17.20 — 00:00–00:02) ──
  const dNorthZ = 17.20;
  const dSouthZ = 15.14;
  const dMidZ   = (dNorthZ + dSouthZ) / 2; // 16.17
  const dSpan   = dNorthZ - dSouthZ;       // 2.06 m
  const dH      = 2.38;

  // Dark-brown wooden outer header & transom above aluminum doorway
  box('hall_door_wood_hdr',   0.14, 0.09, dSpan + 0.10, px, dH + 0.045, dMidZ, woodDark, false);
  box('hall_door_trans_mull', 0.12, CH - dH, 0.08, px, dH + (CH - dH) / 2, dMidZ, woodDark, false);
  box('hall_door_trans_gls',  0.05, CH - dH - 0.12, dSpan, px, dH + (CH - dH) / 2, dMidZ, glassMat, true);

  // White Horizontal Air-Curtain Blower Unit with Black Louver Grilles above Left Doorway (00:00–00:01!)
  const acUnitZ = 15.66;
  const acUnitY = dH + 0.11;
  box('hall_trans_airbox', 0.22, 0.22, 0.96, px + 0.14, acUnitY, acUnitZ, wallWhite, false);
  box('hall_airbox_grille_l', 0.015, 0.13, 0.41, px + 0.252, acUnitY + 0.01, acUnitZ - 0.22, blackMat, false);
  box('hall_airbox_grille_r', 0.015, 0.13, 0.41, px + 0.252, acUnitY + 0.01, acUnitZ + 0.22, blackMat, false);
  box('hall_airbox_slot',     0.06, 0.015, 0.90, px + 0.18,  acUnitY - 0.105, acUnitZ, blackMat, false);

  // Double-Sided Hanging "INFORMATION" Sign with Ceiling V-Wires above the Information Desk (00:01–00:02!)
  const dtInfo = new BABYLON.DynamicTexture('dt_lp_info_sign', { width: 256, height: 96 }, scene, false);
  const iCtx = dtInfo.getContext();
  iCtx.fillStyle = '#ffffff';
  iCtx.fillRect(0, 0, 256, 96);
  iCtx.strokeStyle = '#dc2626';
  iCtx.lineWidth = 6;
  iCtx.strokeRect(4, 4, 248, 88);
  iCtx.fillStyle = '#dc2626';
  iCtx.font = 'bold 30px Arial, sans-serif';
  iCtx.textAlign = 'center';
  iCtx.fillText('INFORMATION', 128, 58);
  dtInfo.update();
  const infoSignMat = makeUnlitSignMat('info_sign', dtInfo);
  const infoSignX = px + 0.72; // -10.61
  const infoSignZ = 17.35;
  const infoSignY = 2.68;
  box('hall_info_sign_board', 0.016, 0.14, 0.42, infoSignX, infoSignY, infoSignZ, wallWhite, false);
  plane('hall_info_sign_e', 0.40, 0.13, infoSignX + 0.010, infoSignY, infoSignZ, -Math.PI / 2, infoSignMat);
  plane('hall_info_sign_w', 0.40, 0.13, infoSignX - 0.010, infoSignY, infoSignZ,  Math.PI / 2, infoSignMat);
  const iWire1 = cyl('hall_info_wire_1', 0.005, 0.005, 0.48, infoSignX, infoSignY + 0.24, infoSignZ - 0.14, chromeMat, false);
  iWire1.rotation.x = -0.18;
  const iWire2 = cyl('hall_info_wire_2', 0.005, 0.005, 0.48, infoSignX, infoSignY + 0.24, infoSignZ + 0.14, chromeMat, false);
  iWire2.rotation.x = 0.18;

  // Silver anodized aluminum outer jambs & header bar
  box('hall_alum_jamb_n', 0.09, dH, 0.06, px, dH / 2, dNorthZ - 0.03, alumMat, true);
  box('hall_alum_jamb_s', 0.09, dH, 0.06, px, dH / 2, dSouthZ + 0.03, alumMat, true);
  box('hall_alum_hdr',    0.09, 0.06, dSpan, px, dH - 0.03, dMidZ, alumMat, false);

  // Right (North) Closed Aluminum Glass Door Leaf (00:00–00:02: Z = 16.17 -> 17.14)
  const leafW = (dSpan - 0.12) / 2; // 0.97 m
  const nLeafZ = dNorthZ - 0.06 - leafW / 2; // 16.655
  box('hall_leaf_n_glass',   0.03, dH - 0.16, leafW - 0.10, px, dH / 2 + 0.02, nLeafZ, glassMat, false);
  box('hall_leaf_n_stile_l', 0.06, dH, 0.055, px, dH / 2, dNorthZ - 0.09, alumMat, false);
  box('hall_leaf_n_stile_r', 0.06, dH, 0.055, px, dH / 2, dMidZ + 0.03,   alumMat, false);
  box('hall_leaf_n_rail_t',  0.06, 0.06, leafW, px, dH - 0.03, nLeafZ,    alumMat, false);
  box('hall_leaf_n_rail_b',  0.06, 0.11, leafW, px, 0.055,     nLeafZ,    alumMat, false);

  // Curved semicircular stainless-steel C-pull handle on North leaf (00:00–00:01)
  const hTorus = BABYLON.MeshBuilder.CreateTorus('lp_hall_door_handle', {
    diameter: 0.22, thickness: 0.018, tessellation: 24,
  }, scene);
  hTorus.parent = root;
  hTorus.position = new BABYLON.Vector3(px, 1.08, dMidZ + 0.09);
  hTorus.rotation.z = Math.PI / 2;
  hTorus.material = chromeMat;

  // "SCAN ME" QR Code Poster on the North Aluminum Glass Door Leaf (front facing lobby, white backing facing inside as in 00:00-00:01)
  const dtScanDoor = new BABYLON.DynamicTexture('dt_lp_scan_door', { width: 256, height: 340 }, scene, false);
  const sdCtx = dtScanDoor.getContext();
  sdCtx.fillStyle = '#ffffff';
  sdCtx.fillRect(0, 0, 256, 340);
  sdCtx.fillStyle = '#d97706';
  sdCtx.fillRect(0, 0, 256, 44);
  sdCtx.fillStyle = '#ffffff';
  sdCtx.font = 'bold 20px Arial, sans-serif';
  sdCtx.textAlign = 'center';
  sdCtx.fillText('SCAN ME', 128, 30);
  sdCtx.fillStyle = '#111827';
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      if ((r + c) % 2 === 0 || (r === 0 || r === 5 || c === 0 || c === 5)) {
        sdCtx.fillRect(68 + c * 20, 66 + r * 20, 16, 16);
      }
    }
  }
  sdCtx.fillStyle = '#374151';
  sdCtx.font = '14px Arial, sans-serif';
  sdCtx.fillText('Library Attendance', 128, 224);
  sdCtx.fillText('& Digital Logbook', 128, 248);
  dtScanDoor.update();
  plane('hall_door_scan_poster', 0.24, 0.32, px - 0.022, 1.38, nLeafZ, Math.PI / 2, makeUnlitSignMat('scan_door', dtScanDoor));
  box('hall_door_scan_back', 0.004, 0.32, 0.24, px + 0.018, 1.38, nLeafZ, wallWhite, false);

  // Left (South) Aluminum Glass Door Leaf swung open inward (+X) at Z = 15.20 (00:00–00:01)
  const sLeafX = px + 0.06 + leafW / 2;
  const sLeafZ = dSouthZ + 0.08;
  box('hall_leaf_s_glass',   leafW - 0.10, dH - 0.16, 0.03, sLeafX, dH / 2 + 0.02, sLeafZ, glassMat, false);
  box('hall_leaf_s_stile_w', 0.055, dH, 0.06, px + 0.09,     dH / 2, sLeafZ, alumMat, false);
  box('hall_leaf_s_stile_e', 0.055, dH, 0.06, px + leafW,    dH / 2, sLeafZ, alumMat, false);
  box('hall_leaf_s_rail_t',  leafW, 0.06, 0.06, sLeafX, dH - 0.03, sLeafZ,   alumMat, false);
  box('hall_leaf_s_rail_b',  leafW, 0.11, 0.06, sLeafX, 0.055,     sLeafZ,   alumMat, false);
  const sHandle = BABYLON.MeshBuilder.CreateTorus('lp_hall_s_door_handle', {
    diameter: 0.22, thickness: 0.018, tessellation: 24,
  }, scene);
  sHandle.parent = root;
  sHandle.position = new BABYLON.Vector3(px + leafW - 0.08, 1.08, sLeafZ);
  sHandle.rotation.x = Math.PI / 2;
  sHandle.material = chromeMat;

  // Wooden A-Frame Newspaper / Magazine Rack inside Hallway on Left of Open Door (00:00 far left edge!)
  const inNpNode = new BABYLON.TransformNode('lp_in_np_rack_node', scene);
  inNpNode.parent = root;
  inNpNode.position = new BABYLON.Vector3(px + 0.42, 0, 14.55);
  inNpNode.rotation.y = 0.25;
  box('in_np_post_l', 0.04, 1.28, 0.36, 0, 0.64, -0.28, woodMed, true, inNpNode);
  box('in_np_post_r', 0.04, 1.28, 0.36, 0, 0.64,  0.28, woodMed, true, inNpNode);
  for (const ry of [0.38, 0.68, 0.98]) {
    const sh = box(`in_np_sh_${ry}`, 0.26, 0.025, 0.54, 0.04, ry, 0, woodDark, false, inNpNode);
    sh.rotation.z = -0.32;
    const ppr = box(`in_np_ppr_${ry}`, 0.20, 0.018, 0.42, 0.05, ry + 0.02, 0, wallWhite, false, inNpNode);
    ppr.rotation.z = -0.32;
  }

  // ── Inside the Aluminum Glass Doorway (00:01–00:04):
  // (a) Small 4-Legged Wooden CPU Stand against White Pillar + Curved-End Wooden Information Desk on Legs!
  // 1. Small 4-legged wooden stand holding the black ATX CPU tower against the Z = 17.42 white pillar (00:01-00:02!)
  const cpuStX = px + 0.44; // -10.89
  const cpuStZ = 17.48;
  box('in_cpu_stand_top', 0.42, 0.03, 0.42, cpuStX, 0.50, cpuStZ, woodDark, false);
  box('in_cpu_stand_sh',  0.38, 0.025, 0.38, cpuStX, 0.16, cpuStZ, woodDark, false);
  for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
    box(`in_cpu_st_leg_${lx}_${lz}`, 0.035, 0.50, 0.035, cpuStX + lx, 0.25, cpuStZ + lz, woodDark, false);
  }
  box('in_ctrl_pc_cpu',  0.38, 0.42, 0.19, cpuStX, 0.72, cpuStZ, blackMat, false);
  box('in_ctrl_cpu_ppr', 0.34, 0.025, 0.22, cpuStX, 0.94, cpuStZ, wallWhite, false);

  // 2. Warm-Brown Wooden Information Desk with Recessed Front Panels, 4 Square Wooden Legs & Rounded Right Overhang (00:01-00:04!)
  const idNode = new BABYLON.TransformNode('lp_info_desk_node', scene);
  idNode.parent = root;
  idNode.position = new BABYLON.Vector3(-10.18, 0, 18.28);
  idNode.rotation.y = -0.18; // Slightly angled facing the entrance & study hall as in 00:02-00:04!

  const idD = 0.72; // depth along X
  const idL = 1.28; // main rectangular length along Z
  const idH = 0.76;
  const legClearH = 0.15; // Authentic 15cm floor clearance under apron on square wooden legs (00:02-00:04!)
  const apronH = idH - 0.04 - legClearH; // 0.57m

  // Main wooden apron body raised on 4 square wooden legs
  box('in_ctrl_desk_body', idD - 0.06, apronH, idL - 0.06, 0, legClearH + apronH / 2, 0, woodMed, true, idNode);
  // 2 Recessed rectangular decorative panels on front (+X) apron face (00:02-00:03!)
  box('in_ctrl_panel_l', 0.018, apronH - 0.12, idL * 0.40, (idD - 0.06) / 2 + 0.008, legClearH + apronH / 2, -idL * 0.23, woodDark, false, idNode);
  box('in_ctrl_panel_r', 0.018, apronH - 0.12, idL * 0.40, (idD - 0.06) / 2 + 0.008, legClearH + apronH / 2,  idL * 0.23, woodDark, false, idNode);
  // 4 Square wooden legs extending down to the tile floor (00:02-00:04!)
  for (const [lx, lz] of [[-(idD - 0.08) / 2, -(idL - 0.08) / 2], [(idD - 0.08) / 2, -(idL - 0.08) / 2],
                          [-(idD - 0.08) / 2,  (idL - 0.08) / 2], [(idD - 0.08) / 2,  (idL - 0.08) / 2]]) {
    box(`in_ctrl_leg_${lx.toFixed(2)}_${lz.toFixed(2)}`, 0.055, idH - 0.04, 0.055, lx, (idH - 0.04) / 2, lz, woodMed, false, idNode);
  }
  // Overhanging wooden desktop with semicircular rounded North (+Z) end (00:02-00:04!)
  box('in_ctrl_desk_top', idD + 0.04, 0.04, idL + 0.04, 0, idH - 0.02, 0, woodMed, true, idNode);
  cyl('in_ctrl_desk_curve_top', idD + 0.04, idD + 0.04, 0.04, 0, idH - 0.02, idL / 2, woodMed, true, idNode, 28);
  cyl('in_ctrl_desk_curve_apron', idD - 0.08, idD - 0.08, apronH * 0.65, 0, legClearH + apronH * 0.65 / 2, idL / 2 - 0.02, woodMed, false, idNode, 24);

  // Librarian chair tucked behind Information Desk (-X side)
  box('in_ctrl_chair_seat', 0.44, 0.04, 0.44, -0.52, 0.44, -0.08, blackMat, false, idNode);
  box('in_ctrl_chair_back', 0.04, 0.42, 0.42, -0.72, 0.66, -0.08, blackMat, false, idNode);

  // Black Flat-Screen Monitor + Framed "SCAN ME" QR Code Stand + Yellow Table Tent Card on Left of Desk (00:02–00:03!)
  box('in_ctrl_mon_base', 0.16, 0.015, 0.20, -0.06, idH + 0.008, -0.34, blackMat, false, idNode);
  box('in_ctrl_mon_neck', 0.03, 0.12, 0.04,  -0.04, idH + 0.06,  -0.34, blackMat, false, idNode);
  box('in_ctrl_pc_mon',   0.03, 0.30, 0.48,  -0.02, idH + 0.22,  -0.34, blackMat, false, idNode);
  box('in_ctrl_kb',       0.14, 0.016, 0.38, -0.22, idH + 0.008, -0.34, blackMat, false, idNode);

  // Framed "SCAN ME" QR Code Standee in front (+X) of the monitor back (00:02-00:03!)
  box('in_ctrl_qr_frame', 0.022, 0.26, 0.21, 0.14, idH + 0.13, -0.28, woodDark, false, idNode);
  plane('in_ctrl_qr_face', 0.18, 0.23, 0.153, idH + 0.13, -0.28, -Math.PI / 2, makeUnlitSignMat('in_ctrl_qr', dtScanDoor), idNode);

  // Narrow Yellow & White Vertical Brochure Tent Card to the left (-Z) of the QR Frame (00:02-00:03!)
  const dtYellowTent = new BABYLON.DynamicTexture('dt_lp_yellow_tent', { width: 128, height: 256 }, scene, false);
  const ytCtx = dtYellowTent.getContext();
  ytCtx.fillStyle = '#fef08a';
  ytCtx.fillRect(0, 0, 128, 256);
  ytCtx.fillStyle = '#ca8a04';
  ytCtx.fillRect(8, 8, 112, 42);
  ytCtx.fillStyle = '#ffffff';
  ytCtx.font = 'bold 18px Arial, sans-serif';
  ytCtx.textAlign = 'center';
  ytCtx.fillText('REMINDER', 64, 35);
  ytCtx.fillStyle = '#1e293b';
  for (let r = 70; r < 230; r += 22) {
    ytCtx.fillRect(18, r, 92, 8);
  }
  dtYellowTent.update();
  box('in_ctrl_ylw_tent', 0.02, 0.23, 0.10, 0.16, idH + 0.115, -0.48, yellowCloth, false, idNode);
  plane('in_ctrl_ylw_face', 0.095, 0.22, 0.172, idH + 0.115, -0.48, -Math.PI / 2, makeUnlitSignMat('ylw_tent', dtYellowTent), idNode);

  // (b) Central White Structural Column & Slanted-Top Dictionary Stand (X = -5.33, Z = 16.45)
  // Matches the foreground-right column & dictionary lectern in media_1794980106290_21286063.png!
  const cPilX = -5.33;
  const cPilZ = 16.45;
  box('in_hall_pillar',       0.46, CH, 0.46, cPilX, CH / 2, cPilZ, wallWhite, true);
  box('in_hall_pillar_crown', 0.52, 0.10, 0.52, cPilX, CH - 0.05, cPilZ, woodTrim, false);
  box('in_hall_pillar_base',  0.50, 0.08, 0.50, cPilX, 0.04, cPilZ, woodTrim, false);

  // Slanted-Top Dictionary / Reference Stand against West face of column (X = -5.76, Z = 16.45)
  const lbcX = cPilX - 0.42; // -5.75
  const lbcW = 0.88; // along Z
  const lbcD = 0.38; // along X
  box('dict_stand_base',   lbcD, 0.62, lbcW - 0.04, lbcX, 0.31, cPilZ, woodMed, true);
  box('dict_stand_side_n', lbcD, 1.00, 0.035, lbcX, 0.50, cPilZ + lbcW / 2 - 0.018, woodMed, true);
  box('dict_stand_side_s', lbcD, 1.00, 0.035, lbcX, 0.50, cPilZ - lbcW / 2 + 0.018, woodMed, true);
  box('dict_stand_back',   0.03, 1.00, lbcW, lbcX + lbcD / 2 - 0.015, 0.50, cPilZ, woodMed, false);
  box('dict_stand_shelf',  lbcD - 0.02, 0.03, lbcW - 0.06, lbcX, 0.62, cPilZ, woodDark, false);

  const dictTop = box('dict_stand_top', lbcD + 0.06, 0.035, lbcW + 0.04, lbcX - 0.01, 0.99, cPilZ, woodMed, true);
  dictTop.rotation.z = 0.14;
  const topOpenBk = box('in_hall_bc_top_bk', 0.28, 0.055, 0.36, lbcX - 0.02, 1.035, cPilZ, fireRed, false);
  topOpenBk.rotation.z = 0.14;
  const topBkPages = box('in_hall_bc_top_pg', 0.26, 0.042, 0.34, lbcX - 0.025, 1.035, cPilZ, wallWhite, false);
  topBkPages.rotation.z = 0.14;

  const dictColors = [bagBlue, fireRed, maroonSkirt, wallWhite, plantGreen, cyanSkirt, woodDark];
  for (let b = 0; b < 11; b++) {
    const bz = cPilZ - 0.38 + b * 0.076;
    const bMat = dictColors[b % dictColors.length];
    box(`in_hall_bc_bk_${b}`, 0.28, 0.27, 0.066, lbcX - 0.03, 0.77, bz, bMat, false);
  }

  // (c) Main Study Hall Structural White Columns (matching media_1794980106290_21286063.png & 00:12!)
  // Column 2 (South-Center, X = -0.45, Z = 16.45) with red/white "OBSERVE SILENCE" plaque
  box('in_hall_pillar_2',       0.44, CH, 0.44, -0.45, CH / 2, cPilZ, wallWhite, true);
  box('in_hall_pillar_2_crown', 0.50, 0.10, 0.50, -0.45, CH - 0.05, cPilZ, woodTrim, false);
  box('in_hall_pillar_2_base',  0.48, 0.08, 0.48, -0.45, 0.04, cPilZ, woodTrim, false);

  const dtHallObs = new BABYLON.DynamicTexture('dt_lp_hall_obs', { width: 256, height: 160 }, scene, false);
  const hoCtx = dtHallObs.getContext();
  hoCtx.fillStyle = '#ffffff';
  hoCtx.fillRect(0, 0, 256, 160);
  hoCtx.strokeStyle = '#b91c1c';
  hoCtx.lineWidth = 10;
  hoCtx.strokeRect(6, 6, 244, 148);
  hoCtx.fillStyle = '#b91c1c';
  hoCtx.font = '900 38px "Arial Black", Arial, sans-serif';
  hoCtx.textAlign = 'center';
  hoCtx.fillText('OBSERVE', 128, 68);
  hoCtx.fillText('SILENCE', 128, 122);
  dtHallObs.update();
  plane('in_hall_pil2_plaque', 0.26, 0.16, -0.45 - 0.225, 1.62, cPilZ, Math.PI / 2, makeUnlitSignMat('hall_obs', dtHallObs));

  // Column 3 (North-Center, X = 1.05, Z = 22.85 — right behind the first study carrel in 00:12!)
  const nColX = 1.05;
  const nColZ = 22.85;
  box('in_hall_pillar_3',       0.44, CH, 0.44, nColX, CH / 2, nColZ, wallWhite, true);
  box('in_hall_pillar_3_crown', 0.50, 0.10, 0.50, nColX, CH - 0.05, nColZ, woodTrim, false);
  box('in_hall_pillar_3_base',  0.48, 0.08, 0.48, nColX, 0.04, nColZ, woodTrim, false);

  // Column 4 (South-East, X = 4.20, Z = 16.45)
  box('in_hall_pillar_4',       0.42, CH, 0.42, 4.20, CH / 2, cPilZ, wallWhite, true);
  box('in_hall_pillar_4_crown', 0.48, 0.10, 0.48, 4.20, CH - 0.05, cPilZ, woodTrim, false);
  box('in_hall_pillar_4_base',  0.46, 0.08, 0.46, 4.20, 0.04, cPilZ, woodTrim, false);

  // (d) Row of Individual Warm-Brown Wooden Study Carrels (Cubicles) along Z = 23.15 (00:12 right side!)
  const buildStudyCarrel = (idx, cx, cz) => {
    const cW = 0.86;
    const cD = 0.72;
    const cH = 1.32;
    box(`carrel_side_w_${idx}`, 0.035, cH, cD, cx - cW / 2, cH / 2, cz, woodMed, true);
    box(`carrel_side_e_${idx}`, 0.035, cH, cD, cx + cW / 2, cH / 2, cz, woodMed, true);
    box(`carrel_back_${idx}`,   cW, cH, 0.035, cx, cH / 2, cz + cD / 2, woodMed, true);
    box(`carrel_desk_${idx}`,   cW - 0.04, 0.035, cD - 0.06, cx, 0.74, cz + 0.02, woodMed, false);
    box(`carrel_shelf_${idx}`,  cW - 0.04, 0.025, 0.24, cx, 1.08, cz + cD / 2 - 0.14, woodDark, false);
    box(`carrel_ch_seat_${idx}`, 0.42, 0.04, 0.40, cx, 0.44, cz - 0.12, blackMat, false);
    box(`carrel_ch_back_${idx}`, 0.38, 0.32, 0.04, cx, 0.64, cz - 0.30, blackMat, false);
  };
  [0.25, 1.65, 2.55, 3.45].forEach((cx, idx) => {
    buildStudyCarrel(idx, cx, 23.15);
  });

  // (e) Floor-Standing White Tower Air Conditioner outside Technical Room NW Corner (X = 7.15, Z = 23.45)
  box('tr_tower_ac_body',   0.54, 1.92, 0.42, 7.15, 0.96, 23.45, wallWhite, true);
  box('tr_tower_ac_grille', 0.46, 0.28, 0.02, 7.15 - 0.275, 1.62, 23.45, blackMat, false);
  box('tr_tower_ac_vent',   0.46, 0.12, 0.02, 7.15 - 0.275, 0.24, 23.45, darkGreyMat, false);

  // (f) Hanging "GRADUATE STUDIES" Ceiling Sign with Angled V-Wires (00:10–00:11 at X = -1.65, Z = 23.55, Y = 2.66m!)
  const dtGradSign = new BABYLON.DynamicTexture('dt_lp_grad_sign', { width: 512, height: 140 }, scene, false);
  const gsCtx = dtGradSign.getContext();
  gsCtx.fillStyle = '#ffffff';
  gsCtx.fillRect(0, 0, 512, 140);
  gsCtx.strokeStyle = '#b91c1c';
  gsCtx.lineWidth = 8;
  gsCtx.strokeRect(6, 6, 500, 128);
  gsCtx.fillStyle = '#b91c1c';
  gsCtx.font = '900 48px "Arial Narrow", Arial, sans-serif';
  gsCtx.textAlign = 'center';
  gsCtx.textBaseline = 'middle';
  gsCtx.fillText('GRADUATE STUDIES', 256, 74);
  dtGradSign.update();
  const gradSignMat = makeUnlitSignMat('grad_sign', dtGradSign);
  const gsX = -1.75;
  const gsZ = 23.20;
  box('grad_hang_board', 0.56, 0.15, 0.02, gsX, 2.66, gsZ, wallWhite, false);
  plane('grad_hang_face_s', 0.54, 0.13, gsX, 2.66, gsZ - 0.012, 0, gradSignMat);
  plane('grad_hang_face_n', 0.54, 0.13, gsX, 2.66, gsZ + 0.012, Math.PI, gradSignMat);
  const gWire1 = cyl('grad_wire_1', 0.005, 0.005, 0.52, gsX - 0.18, 2.92, gsZ, chromeMat, false);
  gWire1.rotation.z = 0.22;
  const gWire2 = cyl('grad_wire_2', 0.005, 0.005, 0.52, gsX + 0.18, 2.92, gsZ, chromeMat, false);
  gWire2.rotation.z = -0.22;

  // (g) Grey Slotted-Steel Book Stacks inside Graduate Studies Area (00:10–00:12: Z = 25.00 -> 28.30, X = -1.35 -> 3.45!)
  for (const gx of [-1.25, 0.25, 1.75, 3.25]) {
    const stLen = 3.10;
    const stZ   = 26.60;
    const stH   = 2.18;
    const stD   = 0.52;
    box(`grad_stack_p1_${gx}`, 0.04, stH, 0.04, gx - stD / 2, stH / 2, stZ - stLen / 2, metalGrey, true);
    box(`grad_stack_p2_${gx}`, 0.04, stH, 0.04, gx + stD / 2, stH / 2, stZ - stLen / 2, metalGrey, true);
    box(`grad_stack_p3_${gx}`, 0.04, stH, 0.04, gx - stD / 2, stH / 2, stZ + stLen / 2, metalGrey, true);
    box(`grad_stack_p4_${gx}`, 0.04, stH, 0.04, gx + stD / 2, stH / 2, stZ + stLen / 2, metalGrey, true);
    [0.18, 0.58, 0.98, 1.38, 1.78, 2.14].forEach((sy, sIdx) => {
      box(`grad_stack_sh_${gx}_${sIdx}`, stD, 0.025, stLen, gx, sy, stZ, metalGrey, false);
      if (sIdx < 5) {
        box(`grad_stack_bks_${gx}_${sIdx}`, stD - 0.10, 0.28, stLen - 0.16, gx, sy + 0.15, stZ, dictColors[(sIdx + Math.abs(Math.round(gx))) % dictColors.length], false);
      }
    });
  }

  // (h) Main Study Hall Ceiling Grid of Wood-Framed Fluorescent Troffers & Orbit Fans (media_1794980106290_21286063.png top!)
  const hallTrofferGlow = mat('hall_trof_glow', 0.98, 0.99, 1.0, { emi: [0.90, 0.92, 0.96] });
  for (const hx of [-5.20, -2.10, 1.00, 4.10]) {
    for (const hz of [16.80, 19.60, 22.40]) {
      box(`hall_trof_fr_${hx}_${hz}`, 1.24, 0.04, 0.36, hx, CH - 0.02, hz, woodTrim, false);
      box(`hall_trof_lt_${hx}_${hz}`, 1.16, 0.02, 0.28, hx, CH - 0.035, hz, hallTrofferGlow, false);
    }
  }
  for (const [fx, fz] of [[-2.10, 18.20], [-2.10, 21.00], [1.00, 18.20], [1.00, 21.00], [4.10, 18.20], [4.10, 21.00]]) {
    cyl(`hall_fan_rod_${fx}_${fz}`,  0.025, 0.025, 0.26, fx, CH - 0.13, fz, wallWhite, false);
    cyl(`hall_fan_cage_${fx}_${fz}`, 0.44, 0.40, 0.14, fx, CH - 0.30, fz, chromeMat, false);
  }

  // ── 6. Narrow Glass Bay (Z = 14.38 -> 15.14) & South White Pillar (Z = 14.15) ─
  // Matches overlap between media_1794977029601_349f4ab0.png (right edge) & media_1794977025028_dcfc40d4.jpg (left edge)
  const midBayLen = dSouthZ - 14.38; // 0.76 m
  const midBayZ   = (dSouthZ + 14.38) / 2; // 14.76
  box('gp_mid_wainscot',  0.12, wainH, midBayLen, px, wainH / 2, midBayZ, woodDark, true);
  box('gp_mid_glass',     0.05, glassH, midBayLen, px, wainH + glassH / 2, midBayZ, glassMat, true);
  box('gp_mid_trans_bar', 0.11, 0.08, midBayLen, px, transY, midBayZ, woodDark, false);
  box('gp_mid_trans_gls', 0.05, lintH - 0.08, midBayLen, px, transY + (lintH - 0.08) / 2, midBayZ, glassMat, false);
  box('gp_mid_top_rail',  0.11, 0.08, midBayLen, px, CH - 0.04, midBayZ, woodDark, false);

  // Wooden periodical/newspaper rack standing at Z = 14.80
  box('np_rack_post_n', 0.04, 1.35, 0.04, px - 0.28, 0.675, 15.02, woodDark, false);
  box('np_rack_post_s', 0.04, 1.35, 0.04, px - 0.28, 0.675, 14.52, woodDark, false);
  for (const ry of [0.45, 0.78, 1.12]) {
    box(`np_rack_bar_${ry}`, 0.26, 0.03, 0.52, px - 0.28, ry, 14.77, woodMed, false);
  }

  // South White Structural Pillar (X = -11.33, Z = 14.15) with "NOTICE: NO FOOD OR DRINK ALLOWED"
  const sPilZ = 14.15;
  box('south_white_pillar',       0.46, CH, 0.46, px, CH / 2, sPilZ, wallWhite, true);
  box('south_white_pillar_crown', 0.54, 0.10, 0.54, px, CH - 0.05, sPilZ, woodTrim, false);
  box('south_white_pillar_base',  0.50, 0.10, 0.50, px, 0.05, sPilZ, woodTrim, false);

  const dtNoFood = new BABYLON.DynamicTexture('dt_lp_no_food', { width: 256, height: 256 }, scene, false);
  const nfCtx = dtNoFood.getContext();
  nfCtx.fillStyle = '#ffffff';
  nfCtx.fillRect(0, 0, 256, 256);
  nfCtx.strokeStyle = '#94a3b8';
  nfCtx.lineWidth = 4;
  nfCtx.strokeRect(4, 4, 248, 248);
  nfCtx.fillStyle = '#0284c7';
  nfCtx.fillRect(14, 14, 228, 52);
  nfCtx.fillStyle = '#ffffff';
  nfCtx.font = 'bold 34px Arial, sans-serif';
  nfCtx.textAlign = 'center';
  nfCtx.fillText('NOTICE', 128, 52);
  // Red prohibition circle on left
  nfCtx.strokeStyle = '#dc2626';
  nfCtx.lineWidth = 10;
  nfCtx.beginPath(); nfCtx.arc(68, 152, 42, 0, Math.PI * 2); nfCtx.stroke();
  nfCtx.beginPath(); nfCtx.moveTo(38, 122); nfCtx.lineTo(98, 182); nfCtx.stroke();
  // Text on right
  nfCtx.fillStyle = '#1e293b';
  nfCtx.font = '900 22px "Arial Black", Arial, sans-serif';
  nfCtx.fillText('NO FOOD', 176, 128);
  nfCtx.fillText('OR DRINK', 176, 158);
  nfCtx.fillText('ALLOWED', 176, 188);
  dtNoFood.update();
  plane('south_pillar_nofood_sign', 0.25, 0.25, px - 0.235, 1.54, sPilZ, Math.PI / 2, makeUnlitSignMat('no_food', dtNoFood));

  // ── 7. Warm Brown Wooden Bag Deposit Desk ("BAGS ARE NOT ALLOWED INSIDE") ───
  // Positioned right in front of the South White Pillar at X = -12.02, Z = 14.15 (media_1794977025028_dcfc40d4.jpg & Video 00:03-00:04)
  const bdX = px - 0.68; // -12.01
  const bdZ = 14.15;
  const bdD = 0.62; // along X
  const bdW = 1.06; // along Z
  const bdH = 0.74;

  box('bag_desk_top',   bdD + 0.04, 0.035, bdW + 0.04, bdX, bdH - 0.018, bdZ, woodMed, true);
  box('bag_desk_apron', bdD, 0.44, bdW - 0.06, bdX, bdH - 0.24, bdZ, woodMed, true);
  // 4 square wooden legs down to floor
  for (const [lx, lz] of [[-bdD / 2 + 0.03, -bdW / 2 + 0.03], [bdD / 2 - 0.03, -bdW / 2 + 0.03],
                          [-bdD / 2 + 0.03,  bdW / 2 - 0.03], [bdD / 2 - 0.03,  bdW / 2 - 0.03]]) {
    box(`bag_desk_leg_${lx.toFixed(2)}_${lz.toFixed(2)}`, 0.055, bdH, 0.055, bdX + lx, bdH / 2, bdZ + lz, woodMed, false);
  }
  // Raised wooden box ledge on left (North) half of desk
  box('bag_desk_riser', 0.36, 0.11, 0.48, bdX - 0.08, bdH + 0.055, bdZ + 0.24, woodMed, false);

  // "BAGS ARE NOT ALLOWED INSIDE" White Sign + "BAG DEPOSIT AREA REMINDERS" Red Header
  const dtBagSign = new BABYLON.DynamicTexture('dt_lp_bag_sign', { width: 320, height: 360 }, scene, false);
  const bCtx = dtBagSign.getContext();
  bCtx.fillStyle = '#ffffff';
  bCtx.fillRect(0, 0, 320, 360);
  // Top red reminder header
  bCtx.strokeStyle = '#dc2626';
  bCtx.lineWidth = 6;
  bCtx.strokeRect(24, 10, 272, 78);
  bCtx.fillStyle = '#dc2626';
  bCtx.font = 'bold 20px Arial, sans-serif';
  bCtx.textAlign = 'center';
  bCtx.fillText('BAG DEPOSIT', 160, 38);
  bCtx.fillText('AREA REMINDERS', 160, 64);
  // Main bold black text below
  bCtx.strokeStyle = '#cbd5e1';
  bCtx.lineWidth = 4;
  bCtx.strokeRect(10, 96, 300, 254);
  bCtx.fillStyle = '#0f172a';
  bCtx.font = '900 42px "Arial Black", Arial, sans-serif';
  bCtx.fillText('BAGS ARE', 160, 148);
  bCtx.fillText('NOT', 160, 204);
  bCtx.fillText('ALLOWED', 160, 260);
  bCtx.fillText('INSIDE', 160, 316);
  dtBagSign.update();
  plane('bag_desk_sign', 0.28, 0.31, bdX - bdD / 2 - 0.01, bdH + 0.18, bdZ + 0.24, Math.PI / 2, makeUnlitSignMat('bag_sign', dtBagSign));

  // ── 8. 4-Bay Wood-and-Glass Partition, Slanted Logbook Stand, 4-Bay OPAC Counter & "HANDLING COMPLAINTS" Easel ──
  // Spans Z = 9.00 -> 13.92 along X = -11.33 (media_1794977025028_dcfc40d4.jpg & Video 00:04-00:06)
  const sStart = 9.00;
  const sEnd   = 13.92; // South face of South White Pillar
  const sLen   = sEnd - sStart; // 4.92 m (4 glass bays of 1.23 m)
  const sMidZ  = (sStart + sEnd) / 2; // 11.46

  box('gp_south_wainscot', 0.12, wainH, sLen, px, wainH / 2, sMidZ, woodDark, true);
  box('gp_south_sill_lip', 0.15, 0.04, sLen + 0.02, px, wainH, sMidZ, woodTrim, false);
  box('gp_south_glass',    0.05, CH - wainH - 0.08, sLen, px, wainH + (CH - wainH - 0.08) / 2, sMidZ, glassMat, true);
  box('gp_south_top_rail', 0.12, 0.09, sLen, px, CH - 0.045, sMidZ, woodDark, false);

  // 5 vertical wooden mullions dividing the 4 glass bays (Z = 9.00, 10.23, 11.46, 12.69, 13.90)
  for (let i = 0; i <= 4; i++) {
    const mz = sStart + i * (sLen / 4);
    box(`gp_south_mull_${i}`, 0.12, CH, 0.09, px, CH / 2, mz, woodDark, false);
  }

  // White dome CCTV camera mounted on ceiling cornice above 3rd mullion (media_1794977025028_dcfc40d4.jpg)
  cyl('opac_cctv_base', 0.09, 0.10, 0.04, px - 0.10, CH - 0.06, 11.32, wallWhite, false);
  const cctvDome1 = BABYLON.MeshBuilder.CreateSphere('lp_opac_cctv_dome', { diameter: 0.075 }, scene);
  cctvDome1.parent = root;
  cctvDome1.position = new BABYLON.Vector3(px - 0.10, CH - 0.09, 11.32);
  cctvDome1.material = blackMat;

  // Suspended "ONLINE PUBLIC ACCESS CATALOG" Sign (hanging from ceiling at Z = 10.45 in media_1794977025028_dcfc40d4.jpg)
  const opacSignX = px - 0.22;
  const opacSignZ = 10.45;
  const opacSignY = 2.66;
  const dtOpacSign = new BABYLON.DynamicTexture('dt_lp_opac_hang', { width: 512, height: 220 }, scene, false);
  const osCtx = dtOpacSign.getContext();
  osCtx.fillStyle = '#ffffff';
  osCtx.fillRect(0, 0, 512, 220);
  osCtx.strokeStyle = '#b91c1c';
  osCtx.lineWidth = 8;
  osCtx.strokeRect(6, 6, 500, 208);
  osCtx.fillStyle = '#b91c1c';
  osCtx.textAlign = 'center';
  osCtx.font = 'bold 46px "Arial Narrow", Arial, sans-serif';
  osCtx.fillText('ONLINE PUBLIC', 256, 88);
  osCtx.fillText('ACCESS CATALOG', 256, 158);
  dtOpacSign.update();
  const opacHangMat = makeUnlitSignMat('opac_hang', dtOpacSign);
  box('opac_hang_board', 0.02, 0.22, 0.54, opacSignX, opacSignY, opacSignZ, wallWhite, false);
  plane('opac_hang_face', 0.52, 0.20, opacSignX - 0.012, opacSignY, opacSignZ, Math.PI / 2, opacHangMat);
  // V-wires suspending the sign from ceiling cornice
  const wireL = cyl('opac_wire_l', 0.006, 0.006, 0.48, opacSignX, opacSignY + 0.28, opacSignZ + 0.24, blackMat, false);
  wireL.rotation.x = 0.22;
  const wireR = cyl('opac_wire_r', 0.006, 0.006, 0.48, opacSignX, opacSignY + 0.28, opacSignZ - 0.24, blackMat, false);
  wireR.rotation.x = -0.22;

  // (A) Slanted Wooden Logbook / Directory Podium (X = -11.72, Z = 13.42 in media_1794977025028_dcfc40d4.jpg)
  const podX = px - 0.36; // -11.69
  const podZ = 13.42;
  const podH = 0.96;
  box('log_podium_side_n', 0.42, podH, 0.035, podX, podH / 2, podZ + 0.25, woodDark, true);
  box('log_podium_side_s', 0.42, podH, 0.035, podX, podH / 2, podZ - 0.25, woodDark, true);
  box('log_podium_back',   0.03, podH, 0.50,  podX + 0.19, podH / 2, podZ, woodDark, false);
  box('log_podium_sh1',    0.38, 0.03, 0.48,  podX, 0.14, podZ, woodDark, false);
  box('log_podium_sh2',    0.38, 0.03, 0.48,  podX, 0.52, podZ, woodDark, false);
  const podTop = box('log_podium_top', 0.48, 0.035, 0.58, podX, podH, podZ, woodDark, true);
  podTop.rotation.z = 0.18; // Slanted toward viewer (-X)
  const openBook = box('log_podium_book', 0.32, 0.025, 0.46, podX - 0.02, podH + 0.03, podZ, wallWhite, false);
  openBook.rotation.z = 0.18;

  // (B) 4-Bay Dark-Brown Wooden OPAC Counter (X = -11.66, Z = 10.30 -> 13.10 in media_1794977025028_dcfc40d4.jpg)
  const ocX    = px - 0.34; // -11.67
  const ocZMin = 10.30;
  const ocZMax = 13.10;
  const ocLen  = ocZMax - ocZMin; // 2.80 m (4 bays of 0.70 m)
  const ocMidZ = (ocZMin + ocZMax) / 2; // 11.70
  const ocD    = 0.52;
  const ocH    = 0.92;

  const opacMeta = {
    type: 'opac_kiosk',
    name: 'OPAC Catalog Terminal',
    prompt: '[E] Search UB Online Public Access Catalog (OPAC)',
    position: new BABYLON.Vector3(ocX - 0.30, 1.0, ocMidZ),
  };

  // Counter top, bottom base shelf, keyboard shelf, and back panel
  const ocTop = box('opac_cnt_top',  ocD + 0.04, 0.04, ocLen + 0.04, ocX, ocH - 0.02, ocMidZ, woodDark, true);
  ocTop.metadata = opacMeta;
  box('opac_cnt_kb_sh',  ocD - 0.04, 0.025, ocLen - 0.04, ocX, ocH - 0.18, ocMidZ, woodDark, false);
  box('opac_cnt_bot_sh', ocD, 0.06, ocLen, ocX, 0.05, ocMidZ, woodDark, true);
  box('opac_cnt_back',   0.025, ocH - 0.04, ocLen, ocX + ocD / 2 - 0.015, ocH / 2, ocMidZ, woodDark, false);

  // 5 vertical wooden bay dividers creating the 4 open OPAC bays
  for (let b = 0; b <= 4; b++) {
    const divZ = ocZMin + b * (ocLen / 4);
    box(`opac_cnt_div_${b}`, ocD, ocH - 0.04, 0.035, ocX, (ocH - 0.04) / 2, divZ, woodDark, true);
  }

  // Bay 1 (North/Left bay, Z = 12.75): Two Table-Top QR Code Survey Standees + "Customer Satisfaction Survey" Glass Sign
  const qr1Z = 12.82;
  const qr2Z = 12.56;
  box('opac_qr_stand1', 0.04, 0.24, 0.17, ocX - 0.05, ocH + 0.12, qr1Z, wallWhite, false);
  box('opac_qr_stand2', 0.04, 0.22, 0.15, ocX - 0.05, ocH + 0.11, qr2Z, mat('qr_maroon', 0.45, 0.10, 0.14), false);

  const dtCssSign = new BABYLON.DynamicTexture('dt_lp_css_sign', { width: 384, height: 180 }, scene, false);
  const csCtx = dtCssSign.getContext();
  csCtx.fillStyle = '#ffffff';
  csCtx.fillRect(0, 0, 384, 180);
  csCtx.strokeStyle = '#64748b';
  csCtx.lineWidth = 4;
  csCtx.strokeRect(4, 4, 376, 172);
  csCtx.fillStyle = '#1e293b';
  csCtx.textAlign = 'center';
  csCtx.font = 'bold 34px Georgia, serif';
  csCtx.fillText('Customer', 192, 54);
  csCtx.fillText('Satisfaction', 192, 102);
  csCtx.fillText('Survey', 192, 150);
  dtCssSign.update();
  plane('opac_css_glass_sign', 0.36, 0.17, px - 0.035, 1.38, 12.75, Math.PI / 2, makeUnlitSignMat('css_sign', dtCssSign));

  // Dynamic Texture for OPAC Terminal 1 Screen (matches colorful yellow/magenta/cyan/green tile UI in media_1794977025028_dcfc40d4.jpg!)
  const dtOpacScreen1 = new BABYLON.DynamicTexture('dt_lp_opac_scr1', { width: 512, height: 340 }, scene, false);
  const s1Ctx = dtOpacScreen1.getContext();
  s1Ctx.fillStyle = '#f8fafc';
  s1Ctx.fillRect(0, 0, 512, 340);
  s1Ctx.fillStyle = '#dbeafe';
  s1Ctx.fillRect(16, 16, 220, 308);
  // Colorful category blocks on right half matching real photo
  const tileColors = ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#fb923c'];
  tileColors.forEach((col, idx) => {
    s1Ctx.fillStyle = col;
    s1Ctx.fillRect(256, 20 + idx * 60, 232, 48);
  });
  dtOpacScreen1.update();
  const opacScreen1Mat = makeUnlitSignMat('opac_scr1', dtOpacScreen1);

  // Helper to build an authentic OPAC Desktop PC Station (Monitor + Keyboard + Mouse + Lower ATX PC Tower)
  const buildOPACStation = (idx, bayZ, isScreenOn) => {
    // Monitor stand & bezel on countertop
    box(`opac_mon_base_${idx}`, 0.16, 0.015, 0.20, ocX + 0.04, ocH + 0.008, bayZ, blackMat, false);
    box(`opac_mon_neck_${idx}`, 0.03, 0.12, 0.05,  ocX + 0.06, ocH + 0.06,  bayZ, blackMat, false);
    const mon = box(`opac_mon_panel_${idx}`, 0.035, 0.30, 0.46, ocX + 0.02, ocH + 0.24, bayZ, blackMat, true);
    mon.metadata = opacMeta;
    mon.isPickable = true;

    if (isScreenOn) {
      const scr = plane(`opac_mon_scr_${idx}`, 0.42, 0.26, ocX + 0.001, ocH + 0.24, bayZ, Math.PI / 2, opacScreen1Mat);
      scr.metadata = opacMeta;
      scr.isPickable = true;
    } else {
      const scrOff = plane(`opac_mon_scr_${idx}`, 0.42, 0.26, ocX + 0.001, ocH + 0.24, bayZ, Math.PI / 2, darkGreyMat);
      scrOff.metadata = opacMeta;
      scrOff.isPickable = true;
    }

    // Keyboard & Mouse on counter in front of monitor
    box(`opac_kb_${idx}`,    0.14, 0.018, 0.38, ocX - 0.14, ocH + 0.01, bayZ + 0.03, blackMat, false);
    box(`opac_mouse_${idx}`, 0.09, 0.016, 0.055, ocX - 0.14, ocH + 0.01, bayZ - 0.22, blackMat, false);

    // Black ATX Desktop PC Tower (CPU Case) inside lower bay (media_1794977025028_dcfc40d4.jpg)
    const cpuX = ocX + 0.02;
    const cpuZ = bayZ - 0.08;
    box(`opac_cpu_case_${idx}`, 0.40, 0.42, 0.18, cpuX, 0.08 + 0.21, cpuZ, blackMat, false);
    box(`opac_cpu_trim_${idx}`, 0.005, 0.38, 0.14, cpuX - 0.201, 0.08 + 0.21, cpuZ, darkGreyMat, false);
    cyl(`opac_cpu_btn_${idx}`,  0.022, 0.022, 0.008, cpuX - 0.202, 0.38, cpuZ, chromeMat, false);
  };

  // Bay 2 (Z = 12.00, active bright screen) & Bay 4 (Z = 10.65, second OPAC PC)
  buildOPACStation(1, 12.00, true);
  buildOPACStation(2, 10.65, false);

  // (C) Dark-Brown Wooden A-Frame Easel Board ("HANDLING COMPLAINTS / PROCEDURES", Z = 9.52 in media_1794977025028_dcfc40d4.jpg & Video 00:06)
  const easelNode = new BABYLON.TransformNode('lp_complaints_easel_node', scene);
  easelNode.parent = root;
  easelNode.position = new BABYLON.Vector3(px - 0.42, 0, 9.52);
  easelNode.rotation.y = -0.16; // Slightly angled toward viewer as in photo & video

  const eW = 0.76;
  const eH = 1.12;
  // Front & back A-frame wooden legs
  const legFL = box('easel_leg_fl', 0.04, 1.56, 0.04, -0.06, 0.78,  eW / 2 - 0.04, woodDark, true, easelNode);
  legFL.rotation.z = -0.10;
  const legFR = box('easel_leg_fr', 0.04, 1.56, 0.04, -0.06, 0.78, -eW / 2 + 0.04, woodDark, true, easelNode);
  legFR.rotation.z = -0.10;
  const legBL = box('easel_leg_bl', 0.04, 1.52, 0.04,  0.18, 0.76,  eW / 2 - 0.06, woodDark, false, easelNode);
  legBL.rotation.z = 0.22;
  const legBR = box('easel_leg_br', 0.04, 1.52, 0.04,  0.18, 0.76, -eW / 2 + 0.06, woodDark, false, easelNode);
  legBR.rotation.z = 0.22;
  box('easel_crossbar', 0.04, 0.04, eW, -0.14, 0.36, 0, woodDark, false, easelNode);

  // Framed poster board on easel
  const easelBoard = box('easel_board', 0.035, eH, eW, -0.06, 0.96, 0, woodDark, true, easelNode);
  easelBoard.rotation.z = -0.10;

  const dtEasel = new BABYLON.DynamicTexture('dt_lp_complaints', { width: 512, height: 768 }, scene, false);
  const eCtx = dtEasel.getContext();
  // Maroon UB Header
  eCtx.fillStyle = '#581c1c';
  eCtx.fillRect(0, 0, 512, 165);
  eCtx.fillStyle = '#ffffff';
  eCtx.font = 'bold 24px Arial, sans-serif';
  eCtx.fillText('HANDLING', 28, 62);
  eCtx.font = '900 40px "Arial Black", Arial, sans-serif';
  eCtx.fillText('COMPLAINTS', 28, 112);
  // UB Seal on top right
  eCtx.fillStyle = '#d4af37';
  eCtx.beginPath(); eCtx.arc(365, 76, 26, 0, Math.PI * 2); eCtx.fill();
  eCtx.fillStyle = '#ffffff';
  eCtx.font = 'bold 16px Georgia, serif';
  eCtx.fillText('University of', 402, 72);
  eCtx.fillText('Batangas', 402, 92);
  // White Procedures Table Body
  eCtx.fillStyle = '#f8fafc';
  eCtx.fillRect(18, 175, 476, 540);
  eCtx.fillStyle = '#581c1c';
  eCtx.font = 'bold 22px Arial, sans-serif';
  eCtx.fillText('PROCEDURES', 32, 208);
  // 3-column procedure lines matching reference photo
  for (let col = 0; col < 3; col++) {
    const cx = 32 + col * 154;
    eCtx.fillStyle = '#cbd5e1';
    eCtx.fillRect(cx, 224, 142, 26);
    eCtx.fillStyle = '#475569';
    for (let ln = 0; ln < 16; ln++) {
      eCtx.fillRect(cx, 264 + ln * 26, (ln % 3 === 0) ? 136 : 112, 8);
    }
  }
  eCtx.fillStyle = '#581c1c';
  eCtx.fillRect(0, 715, 512, 53);
  dtEasel.update();

  const easelFace = plane('easel_poster_face', eW - 0.06, eH - 0.06, -0.022, 0, 0, Math.PI / 2, makeUnlitSignMat('easel_poster', dtEasel), easelBoard);
  easelFace.rotation.z = 0;

  // (D) Periodical Racks & "Knowledge Collection" Blue Banner Visible Behind the 4-Bay OPAC Glass (X = -10.75, Z = 9.30 -> 13.70)
  // Matches what is seen through the glass behind the OPAC monitors in media_1794977025028_dcfc40d4.jpg!
  for (const rz of [10.10, 11.45, 12.95]) {
    box(`bg_opac_rack_p1_${rz}`, 0.035, 1.52, 0.035, px + 0.45, 0.76, rz - 0.52, metalGrey, false);
    box(`bg_opac_rack_p2_${rz}`, 0.035, 1.52, 0.035, px + 0.45, 0.76, rz + 0.52, metalGrey, false);
    box(`bg_opac_rack_top_${rz}`, 0.34, 0.08, 1.08, px + 0.55, 1.48, rz, metalGrey, false);
    box(`bg_opac_rack_mid_${rz}`, 0.34, 0.04, 1.08, px + 0.55, 1.04, rz, metalGrey, false);
  }
  // Blue "Knowledge Collection" + UB Student Portrait Standee behind Bay 2/3 (X = -10.25, Z = 11.75)
  const dtKnow = new BABYLON.DynamicTexture('dt_lp_know_banner', { width: 320, height: 512 }, scene, false);
  const kCtx = dtKnow.getContext();
  kCtx.fillStyle = '#f8fafc';
  kCtx.fillRect(0, 0, 320, 512);
  kCtx.fillStyle = '#0284c7';
  kCtx.fillRect(0, 0, 128, 220);
  kCtx.fillStyle = '#ffffff';
  kCtx.font = 'bold 22px Arial, sans-serif';
  kCtx.fillText('Knowledge', 10, 68);
  kCtx.fillText('Resource', 10, 98);
  kCtx.fillText('Collection', 10, 128);
  // Gold UB crest
  kCtx.fillStyle = '#d97706';
  kCtx.beginPath(); kCtx.arc(165, 95, 24, 0, Math.PI * 2); kCtx.fill();
  // Teal blazer figure on right
  kCtx.fillStyle = '#0f766e';
  kCtx.fillRect(195, 155, 95, 140);
  kCtx.fillStyle = '#d6a888';
  kCtx.beginPath(); kCtx.arc(242, 118, 26, 0, Math.PI * 2); kCtx.fill();
  kCtx.fillStyle = '#1e293b';
  kCtx.beginPath(); kCtx.arc(244, 108, 27, Math.PI, Math.PI * 2); kCtx.fill();
  dtKnow.update();
  plane('bg_opac_know_banner', 0.78, 1.25, px + 0.92, 1.45, 11.78, Math.PI / 2, makeUnlitSignMat('know_banner', dtKnow));

  // ── 9. South Staircase Header ("ENTRANCE" + CCTV), Round Black Trash Bin & South Wall Doorway (Video 00:06-00:07) ──
  // Ceiling soffit beam across foot of South staircase (Z = 8.95)
  const soffitW = 3.25; // spans X = -14.58 -> -11.33
  const soffitX = (X_E_ENTRY + px) / 2; // -12.955
  box('stair_header_soffit', soffitW, 0.42, 0.22, soffitX, CH - 0.21, 8.95, wallWhite, false);
  box('stair_header_trim',   soffitW, 0.06, 0.26, soffitX, CH - 0.03, 8.95, woodTrim, false);

  // Red "ENTRANCE" text on Staircase Header Beam + White Dome CCTV Camera (Video 00:06-00:07)
  const dtStairEnt = new BABYLON.DynamicTexture('dt_lp_stair_ent', { width: 512, height: 128 }, scene, false);
  const seCtx = dtStairEnt.getContext();
  seCtx.fillStyle = '#f2f2f0';
  seCtx.fillRect(0, 0, 512, 128);
  seCtx.fillStyle = '#991b1b';
  seCtx.font = '900 58px "Arial Black", Arial, sans-serif';
  seCtx.textAlign = 'center';
  seCtx.textBaseline = 'middle';
  seCtx.fillText('ENTRANCE', 256, 68);
  dtStairEnt.update();
  plane('stair_ent_sign', 0.68, 0.17, -12.10, CH - 0.26, 8.95 + 0.115, Math.PI, makeUnlitSignMat('stair_ent', dtStairEnt));

  // White dome CCTV camera mounted on North face of staircase soffit beam (Video 00:06-00:07)
  cyl('stair_cctv_base', 0.09, 0.10, 0.05, -12.62, CH - 0.16, 8.95 + 0.13, wallWhite, false);
  const cctvDome2 = BABYLON.MeshBuilder.CreateSphere('lp_stair_cctv_dome', { diameter: 0.075 }, scene);
  cctvDome2.parent = root;
  cctvDome2.position = new BABYLON.Vector3(-12.62, CH - 0.18, 8.95 + 0.15);
  cctvDome2.material = blackMat;

  // Round Black Plastic Trash Bin at the foot of the South staircase balustrade (Video 00:07)
  const binX = -13.18;
  const binZ = 8.62;
  cyl('stair_trash_bin_body', 0.34, 0.26, 0.48, binX, 0.24, binZ, blackMat, true);
  cyl('stair_trash_bin_rim',  0.37, 0.35, 0.04, binX, 0.48, binZ, blackMat, false);

  // South Wall Recess (X = -14.58 -> -12.90, Z = 5.25): Dark Doormat & Brown Wooden Door Frame on Right (Video 00:07)
  box('south_recess_cornice', 1.70, 0.08, 0.06, -13.75, CH - 0.04, 5.28, woodTrim, false);
  box('south_recess_base',    1.70, 0.08, 0.04, -13.75, 0.04,      5.28, woodTrim, false);
  box('south_recess_doormat', 0.56, 0.012, 0.38, -14.02, 0.008,    5.78, darkGreyMat, false);
  // Brown wooden door jamb trim on East wall of SW Room (X = -14.58, Z = 6.75)
  box('sw_room_door_jamb_s', 0.14, 2.15, 0.07, X_E_ENTRY, 1.075, 6.22, woodDark, false);
  box('sw_room_door_jamb_n', 0.14, 2.15, 0.07, X_E_ENTRY, 1.075, 7.32, woodDark, false);
  box('sw_room_door_hdr',    0.14, 0.08, 1.18, X_E_ENTRY, 2.18,  6.77, woodDark, false);

  // Lobby Ceiling Fluorescent Troffers (matching media_1794977025028_dcfc40d4.jpg & Video 00:00-00:10)
  const trofferGlow = mat('lobby_troffer_glow', 0.98, 0.99, 1.0, { emi: [0.88, 0.90, 0.94] });
  for (const [tx, tz] of [[-12.85, 11.45], [-12.85, 15.80], [-12.85, 19.80]]) {
    box(`lobby_troffer_fr_${tz}`, 0.34, 0.04, 1.24, tx, CH - 0.02, tz, woodTrim, false);
    box(`lobby_troffer_lt_${tz}`, 0.26, 0.02, 1.16, tx, CH - 0.035, tz, trofferGlow, false);
  }
}

export function buildGlassDoor(scene, parent) {
  const root = new BABYLON.TransformNode('west_entry_door_root', scene);
  root.parent = parent;

  const glassMat = new BABYLON.StandardMaterial('mat_glass_door', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.88, 0.94, 0.98);
  glassMat.specularColor   = new BABYLON.Color3(0.92, 0.92, 0.95);
  glassMat.alpha           = 0.16;
  glassMat.backFaceCulling = false;

  const alumMat = new BABYLON.StandardMaterial('mat_entry_alum', scene);
  alumMat.diffuseColor  = new BABYLON.Color3(0.78, 0.80, 0.83);
  alumMat.specularColor = new BABYLON.Color3(0.92, 0.92, 0.95);
  alumMat.emissiveColor = new BABYLON.Color3(0.08, 0.08, 0.09);
  alumMat.specularPower = 64;

  const chromeMat = new BABYLON.StandardMaterial('mat_entry_chrome', scene);
  chromeMat.diffuseColor  = new BABYLON.Color3(0.84, 0.86, 0.90);
  chromeMat.specularColor = new BABYLON.Color3(0.98, 0.98, 1.0);
  chromeMat.emissiveColor = new BABYLON.Color3(0.10, 0.10, 0.12);
  chromeMat.specularPower = 64;

  const woodMat = new BABYLON.StandardMaterial('mat_entry_wood_frame', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.36, 0.18, 0.09);
  woodMat.specularColor = new BABYLON.Color3(0.20, 0.12, 0.08);
  woodMat.specularPower = 28;

  const matGreyFloor = new BABYLON.StandardMaterial('mat_entry_doormat', scene);
  matGreyFloor.diffuseColor  = new BABYLON.Color3(0.28, 0.29, 0.30);
  matGreyFloor.specularColor = new BABYLON.Color3(0.05, 0.05, 0.05);

  const makeUnlitSignMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_unlit_ed_' + name, scene);
    m.diffuseTexture  = dt;
    m.emissiveTexture = dt;
    m.emissiveColor   = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  const box = (name, w, h, d, cx, cy, cz, m, coll = false) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.parent = root;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, d, h, cx, cy, cz, m, coll = false) => {
    const c = BABYLON.MeshBuilder.CreateCylinder(name, { diameter: d, height: h, tessellation: 20 }, scene);
    c.parent = root;
    c.position = new BABYLON.Vector3(cx, cy, cz);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  const plane = (name, w, h, cx, cy, cz, rotY, m) => {
    const p = BABYLON.MeshBuilder.CreatePlane(name, { width: w, height: h }, scene);
    p.parent = root;
    p.position = new BABYLON.Vector3(cx, cy, cz);
    p.rotation.y = rotY;
    p.material = m;
    return p;
  };

  // ── 1. Authentic West Entrance Aluminum Double Glass Doorway (X = -17.33, Z = 14.89 -> 17.17, Video 00:00-00:02) ──
  const DOOR_H = 2.42;
  const frameD = 0.06;
  const wallT  = 0.40;
  const doorX  = -BW / 2; // -17.33 (West interior wall line — no duplicate floating frame at -14.58!)
  const frameX = doorX - wallT / 2;
  const zSouth = WEST_DOOR_Z - WEST_DOOR_W / 2; // 14.89
  const zNorth = WEST_DOOR_Z + WEST_DOOR_W / 2; // 17.17
  const spanW  = WEST_DOOR_W;                   // 2.28 m
  const midZ   = WEST_DOOR_Z;                   // 16.03
  const fw     = 0.07;

  box('entry_jamb_north', wallT, DOOR_H, frameD, frameX, DOOR_H / 2, zNorth + frameD / 2, alumMat, true);
  box('entry_jamb_south', wallT, DOOR_H, frameD, frameX, DOOR_H / 2, zSouth - frameD / 2, alumMat, true);
  box('entry_top_bar',    wallT, frameD, spanW + frameD * 2, frameX, DOOR_H + frameD / 2, midZ, alumMat, true);

  // Dark-grey entrance floor mat across the West entrance threshold (Video 00:00-00:01)
  box('entry_threshold_doormat', 1.65, 0.012, 2.24, doorX + 0.65, 0.008, midZ, matGreyFloor, false);

  // Central Vertical Aluminum & Glass Mullion Column at Z = 16.03 (splitting EXIT left & ENTRANCE right in Video 00:00-00:02!)
  const mullW = 0.24;
  box('pf_center_mull_n', fw, DOOR_H, 0.05, doorX, DOOR_H / 2, midZ + mullW / 2, alumMat, false);
  box('pf_center_mull_s', fw, DOOR_H, 0.05, doorX, DOOR_H / 2, midZ - mullW / 2, alumMat, false);
  box('pf_center_mull_g', 0.03, DOOR_H, mullW - 0.05, doorX, DOOR_H / 2, midZ, glassMat, false);

  // Pink-bordered Reminder Notice & Clear Acrylic Box on Central Mullion (Video 00:00-00:02)
  const dtMullPink = new BABYLON.DynamicTexture('dt_ed_mull_pink', { width: 180, height: 256 }, scene, false);
  const mpCtx = dtMullPink.getContext();
  mpCtx.fillStyle = '#ffffff';
  mpCtx.fillRect(0, 0, 180, 256);
  mpCtx.strokeStyle = '#f43f5e';
  mpCtx.lineWidth = 14;
  mpCtx.strokeRect(8, 8, 164, 240);
  mpCtx.fillStyle = '#be123c';
  mpCtx.font = 'bold 18px Arial, sans-serif';
  mpCtx.textAlign = 'center';
  mpCtx.fillText('REMINDERS', 90, 48);
  mpCtx.fillStyle = '#334155';
  for (let i = 0; i < 8; i++) {
    mpCtx.fillRect(28, 74 + i * 20, 124, 6);
  }
  dtMullPink.update();
  plane('pf_mull_pink_poster', 0.20, 0.28, doorX - 0.038, 1.52, midZ, Math.PI / 2, makeUnlitSignMat('mull_pink', dtMullPink));
  box('pf_mull_acrylic_box', 0.12, 0.20, 0.20, doorX - 0.07, 1.14, midZ, glassMat, false);

  // (a) Main Header Sign: "LEARNING RESOURCE CENTER / MAIN" (Video 00:00-00:01)
  const dtLrcMain = new BABYLON.DynamicTexture('dt_ed_lrc_main', { width: 512, height: 180 }, scene, false);
  const lmCtx = dtLrcMain.getContext();
  lmCtx.fillStyle = '#ffffff';
  lmCtx.fillRect(0, 0, 512, 180);
  lmCtx.strokeStyle = '#991b1b';
  lmCtx.lineWidth = 8;
  lmCtx.strokeRect(6, 6, 500, 168);
  lmCtx.fillStyle = '#7f1d1d';
  lmCtx.textAlign = 'center';
  lmCtx.font = '900 32px "Arial Narrow", Arial, sans-serif';
  lmCtx.fillText('LEARNING RESOURCE CENTER', 256, 74);
  lmCtx.font = '900 44px "Arial Black", Arial, sans-serif';
  lmCtx.fillText('MAIN', 256, 138);
  dtLrcMain.update();
  box('pf_lrc_main_board', 0.03, 0.26, 0.78, doorX - 0.04, 2.68, midZ, mkMat(scene, C.wall, 'lrc_mb'), false);
  plane('pf_lrc_main_sign', 0.76, 0.24, doorX - 0.058, 2.68, midZ, Math.PI / 2, makeUnlitSignMat('lrc_main', dtLrcMain));

  // (b) Coral/Red "EXIT" Label (Left/North Transom) & "ENTRANCE" Label (Right/South Transom) (Video 00:00-00:01)
  const makeCoralTag = (name, text) => {
    const dt = new BABYLON.DynamicTexture('dt_ed_' + name, { width: 256, height: 80 }, scene, false);
    const ctx = dt.getContext();
    ctx.fillStyle = '#e15b64';
    ctx.fillRect(0, 0, 256, 80);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 72);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 42);
    dt.update();
    return makeUnlitSignMat(name, dt);
  };
  plane('pf_tag_exit',     0.34, 0.10, doorX - 0.04, DOOR_H + 0.03, midZ + 0.62, Math.PI / 2, makeCoralTag('tag_exit', 'EXIT'));
  plane('pf_tag_entrance', 0.38, 0.10, doorX - 0.04, DOOR_H + 0.03, midZ - 0.62, Math.PI / 2, makeCoralTag('tag_ent',  'ENTRANCE'));

  // (c) Illuminated Green & White "EXIT" Box Sign above Left Doorway (Video 00:00)
  const dtGreenExit = new BABYLON.DynamicTexture('dt_ed_green_exit', { width: 256, height: 110 }, scene, false);
  const geCtx = dtGreenExit.getContext();
  geCtx.fillStyle = '#f8fafc';
  geCtx.fillRect(0, 0, 256, 110);
  geCtx.fillStyle = '#15803d';
  geCtx.fillRect(14, 14, 228, 82);
  geCtx.fillStyle = '#ffffff';
  geCtx.font = '900 56px "Arial Black", Arial, sans-serif';
  geCtx.textAlign = 'center';
  geCtx.textBaseline = 'middle';
  geCtx.fillText('EXIT', 128, 56);
  dtGreenExit.update();
  box('pf_green_exit_box', 0.06, 0.15, 0.34, doorX - 0.05, 2.86, midZ + 0.72, alumMat, false);
  plane('pf_green_exit_face', 0.32, 0.13, doorX - 0.082, 2.86, midZ + 0.72, Math.PI / 2, makeUnlitSignMat('green_exit', dtGreenExit));

  // (d) Open Aluminum-Framed Glass Door Leaves (swung inward +X at North & South jambs, completely clear of Depository!)
  const leafLen = 0.82;
  const mkOpenEntryLeaf = (pfx, zHinge) => {
    const lx = doorX + leafLen / 2;
    box(pfx + '_glass',   leafLen - 0.10, DOOR_H - 0.16, 0.03, lx, DOOR_H / 2, zHinge, glassMat, false);
    box(pfx + '_stile_w', 0.055, DOOR_H, 0.055, doorX + 0.03,           DOOR_H / 2, zHinge, alumMat, false);
    box(pfx + '_stile_e', 0.055, DOOR_H, 0.055, doorX + leafLen - 0.03, DOOR_H / 2, zHinge, alumMat, false);
    box(pfx + '_rail_t',  leafLen, 0.06, 0.055, lx, DOOR_H - 0.03, zHinge, alumMat, false);
    box(pfx + '_rail_b',  leafLen, 0.12, 0.055, lx, 0.06,          zHinge, alumMat, false);
    box(pfx + '_pushbar', leafLen - 0.08, 0.035, 0.07, lx, 1.04,   zHinge, chromeMat, false);
  };
  mkOpenEntryLeaf('glass_door_south', zSouth + 0.06);
  mkOpenEntryLeaf('glass_door_north', zNorth - 0.06);

  // (e) Stainless-Steel Turnstile / Crowd-Control Post & U-Rail inside Entrance (Video 00:01-00:03)
  const tsX = doorX + 0.78; // -16.55
  const tsZ = midZ - 0.04;  //  15.99
  cyl('turnstile_base', 0.24, 0.025, tsX, 0.012, tsZ, chromeMat, false);
  cyl('turnstile_post', 0.065, 0.96, tsX, 0.48,  tsZ, chromeMat, false);
  const arm1 = cyl('turnstile_arm1', 0.038, 0.52, tsX - 0.26, 0.88, tsZ, chromeMat, false);
  arm1.rotation.z = Math.PI / 2;
  const arm2 = cyl('turnstile_arm2', 0.038, 0.52, tsX - 0.26, 0.62, tsZ, chromeMat, false);
  arm2.rotation.z = Math.PI / 2;
}

/**
 * Generic interior partition wall builder.
 * @param {Array} partitions — Array of { name, orientation, position:{x,z}, length, doorWidth?, doorHeight?, doorOffset?, height?, material? }
 */
export function buildInteriorWalls(scene, parent, suffix, partitions, wallMat, wallHeight = null) {
  const thick         = 0.40;
  const defaultHeight = wallHeight || (FLOOR_HEIGHT * 0.4);

  if (!wallMat) wallMat = mkMat(scene, C.wall, 'interior_' + suffix);

  const walls = [];

  partitions.forEach((partition) => {
    const {
      name, orientation, position, length,
      doorWidth  = 0,
      doorHeight = 2.6,
      doorOffset = 0,
      height,
      material = wallMat,
    } = partition;

    const h    = height || defaultHeight;
    const posY = h / 2;

    if (doorWidth >= length) {
      console.warn(`Door width too large for partition ${name}`);
      return;
    }

    const wallName = `interior_${name}_${suffix}`;
    const lintHeight = h - doorHeight;

    if (orientation === 'horizontal') {
      if (doorWidth > 0) {
        const leftLength  = length / 2 - doorWidth / 2 + doorOffset;
        const rightLength = length / 2 - doorWidth / 2 - doorOffset;
        walls.push(createWall(scene, parent, `${wallName}_left`,
          leftLength, h, thick,
          new BABYLON.Vector3(position.x - (rightLength + doorWidth) / 2, posY, position.z), wallMat));
        walls.push(createWall(scene, parent, `${wallName}_right`,
          rightLength, h, thick,
          new BABYLON.Vector3(position.x + (leftLength + doorWidth) / 2, posY, position.z), wallMat));
        walls.push(createWall(scene, parent, `${wallName}_lintel`,
          doorWidth, lintHeight, thick,
          new BABYLON.Vector3(position.x + doorOffset, doorHeight + lintHeight / 2, position.z), wallMat));
      } else {
        walls.push(createWall(scene, parent, wallName, length, h, thick,
          new BABYLON.Vector3(position.x, posY, position.z), wallMat));
      }
    } else if (orientation === 'vertical') {
      if (doorWidth > 0) {
        const frontLength = length / 2 - doorWidth / 2 - doorOffset;
        const backLength  = length / 2 - doorWidth / 2 + doorOffset;
        walls.push(createWall(scene, parent, `${wallName}_front`,
          thick, h, frontLength,
          new BABYLON.Vector3(position.x, posY, position.z - (backLength + doorWidth) / 2), wallMat));
        walls.push(createWall(scene, parent, `${wallName}_back`,
          thick, h, backLength,
          new BABYLON.Vector3(position.x, posY, position.z + (frontLength + doorWidth) / 2), wallMat));
        walls.push(createWall(scene, parent, `${wallName}_lintel`,
          thick, lintHeight, doorWidth,
          new BABYLON.Vector3(position.x, doorHeight + lintHeight / 2, position.z + doorOffset), wallMat));
      } else {
        walls.push(createWall(scene, parent, wallName, thick, h, length,
          new BABYLON.Vector3(position.x, posY, position.z), wallMat));
      }
    }
  });

  return walls;
}

/**
 * Authentic 1.62m-high Windowed Mahogany Half-Height Partition along Z = 23.46
 * (media_1794980320206_5e59b256.mp4 00:05–00:12):
 *   1. West Segment (X = -11.33 -> -5.55): Behind the SDG, ASEAN Link & GAD display tables.
 *   2. Center 3-Bay Segment East of Fire Extinguisher Column (X = -5.11 -> -2.20):
 *      3 recessed-panel mahogany wainscot bays + 3 upper framed glass bays + "SCAN ME" QR poster on Bay 3.
 *   3. East 2-Bay Freestanding Mahogany-and-Glass Partition (X = -2.02 -> -0.32):
 *      2 recessed-panel mahogany wainscot bays + 2 upper framed glass bays + wooden ledge box on West post + QR poster on Bay 1.
 *   4. East of X = -0.32: Completely open for the row of wooden Study Carrel cubicles and GRADUATE STUDIES stacks!
 */
export function buildYellowPartition(scene, parent) {
  const woodH  = 0.94;
  const glassH = 0.68;
  const totH   = woodH + glassH; // 1.62 m (authentic eye-level windowed partition height in 00:08-00:12!)
  const z      = 23.46;
  const thick  = 0.09;

  const woodMat = new BABYLON.StandardMaterial('mat_yp_wood', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.46, 0.24, 0.11);
  woodMat.specularColor = new BABYLON.Color3(0.22, 0.14, 0.08);
  woodMat.specularPower = 28;

  const woodDarkMat = new BABYLON.StandardMaterial('mat_yp_wood_dark', scene);
  woodDarkMat.diffuseColor  = new BABYLON.Color3(0.32, 0.15, 0.07);
  woodDarkMat.specularColor = new BABYLON.Color3(0.16, 0.10, 0.06);

  const whiteMat = new BABYLON.StandardMaterial('mat_yp_white', scene);
  whiteMat.diffuseColor = new BABYLON.Color3(0.95, 0.95, 0.96);

  const glassMat = new BABYLON.StandardMaterial('mat_yp_glass', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.88, 0.94, 0.98);
  glassMat.alpha           = 0.18;
  glassMat.backFaceCulling = false;

  const box = (name, w, h, d, cx, cy, cz, m, coll = false) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.parent = parent;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  // Helper to build a multi-bay recessed-wainscot + upper-glass mahogany partition
  const buildWindowedMahoganySegment = (pfx, x1, x2, numBays) => {
    const segW = x2 - x1;
    const midX = (x1 + x2) / 2;
    const bayW = segW / numBays;

    // Lower solid mahogany wainscot base + sill rail + top header rail + dark toe-kick
    box(`${pfx}_wood_base`, segW, woodH, thick, midX, woodH / 2, z, woodMat, true);
    box(`${pfx}_kick`,      segW + 0.01, 0.06, thick + 0.01, midX, 0.03, z, woodDarkMat, false);
    box(`${pfx}_sill_rail`, segW + 0.02, 0.055, thick + 0.02, midX, woodH, z, woodMat, false);
    box(`${pfx}_top_rail`,  segW + 0.02, 0.065, thick + 0.02, midX, totH - 0.032, z, woodMat, false);
    box(`${pfx}_glass`,     segW - 0.08, glassH - 0.08, 0.018, midX, woodH + glassH / 2, z, glassMat, true);

    // Vertical posts & recessed lower wainscot panel frames per bay (visible in 00:09-00:12!)
    for (let i = 0; i <= numBays; i++) {
      const px = x1 + i * bayW;
      box(`${pfx}_post_${i}`, 0.075, totH, thick + 0.018, px, totH / 2, z, woodMat, false);
      if (i < numBays) {
        const bMidX = x1 + (i + 0.5) * bayW;
        box(`${pfx}_rec_${i}`, bayW - 0.14, woodH - 0.18, 0.016, bMidX, woodH / 2 + 0.01, z - thick / 2 - 0.004, woodDarkMat, false);
        box(`${pfx}_in_${i}`,  bayW - 0.20, woodH - 0.24, 0.018, bMidX, woodH / 2 + 0.01, z - thick / 2 - 0.006, woodMat, false);
      }
    }
  };

  // 1. West Segment behind the 3 Display Tables (X = -11.33 -> -5.55, 5 bays)
  buildWindowedMahoganySegment('yp_west', -11.33, -5.55, 5);

  // 2. Center 3-Bay Segment East of the X = -5.33 Fire Extinguisher Column (X = -5.11 -> -2.20, 00:09–00:11!)
  buildWindowedMahoganySegment('yp_mid3', -5.11, -2.20, 3);

  // White & Orange-Header "SCAN ME" QR Poster on Bay 3 of the 3-Bay Partition (00:10-00:11!)
  const dtQrPoster = new BABYLON.DynamicTexture('dt_yp_qr_poster', { width: 256, height: 340 }, scene, false);
  const qpCtx = dtQrPoster.getContext();
  qpCtx.fillStyle = '#ffffff';
  qpCtx.fillRect(0, 0, 256, 340);
  qpCtx.fillStyle = '#f59e0b';
  qpCtx.fillRect(0, 0, 256, 46);
  qpCtx.fillStyle = '#1e293b';
  qpCtx.font = 'bold 20px Arial, sans-serif';
  qpCtx.textAlign = 'center';
  qpCtx.fillText('SCAN ME', 128, 30);
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      if ((r + c) % 2 === 0 || r === 0 || r === 5 || c === 0 || c === 5) {
        qpCtx.fillRect(68 + c * 20, 68 + r * 20, 16, 16);
      }
    }
  }
  for (let ln = 215; ln < 320; ln += 18) {
    qpCtx.fillRect(36, ln, 184, 6);
  }
  dtQrPoster.update();
  const qrPosterMat = new BABYLON.StandardMaterial('mat_yp_qr_poster', scene);
  qrPosterMat.diffuseTexture  = dtQrPoster;
  qrPosterMat.emissiveTexture = dtQrPoster;
  qrPosterMat.emissiveColor   = new BABYLON.Color3(1, 1, 1);
  qrPosterMat.disableLighting = true;
  qrPosterMat.backFaceCulling = false;

  const qr1 = BABYLON.MeshBuilder.CreatePlane('yp_mid3_qr_poster', { width: 0.24, height: 0.32 }, scene);
  qr1.parent = parent;
  qr1.position = new BABYLON.Vector3(-2.68, woodH + glassH * 0.52, z - 0.015);
  qr1.material = qrPosterMat;

  // 3. East 2-Bay Freestanding Mahogany-and-Glass Partition (X = -2.02 -> -0.32, 00:11–00:12!)
  buildWindowedMahoganySegment('yp_east2', -2.02, -0.32, 2);

  // Wooden Side Bracket Shelf & White Card Box on the West Post of the 2-Bay Partition (X = -2.06, 00:11–00:12!)
  box('yp_east2_side_shelf', 0.22, 0.03, 0.34, -2.06, woodH - 0.02, z - 0.14, woodMat, false);
  box('yp_east2_side_wing',  0.03, 0.36, 0.34, -2.15, woodH - 0.18, z - 0.14, woodMat, false);
  box('yp_east2_card_box',   0.16, 0.12, 0.24, -2.05, woodH + 0.05, z - 0.14, whiteMat, false);

  // Yellow-Header "SCAN ME" QR Poster on Left Glass Bay of the 2-Bay Partition (00:11-00:12!)
  const qr2 = BABYLON.MeshBuilder.CreatePlane('yp_east2_qr_poster', { width: 0.24, height: 0.32 }, scene);
  qr2.parent = parent;
  qr2.position = new BABYLON.Vector3(-1.60, woodH + glassH * 0.52, z - 0.015);
  qr2.material = qrPosterMat;
}
