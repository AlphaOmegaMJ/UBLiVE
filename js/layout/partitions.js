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

    // Entire West Wing Lobby & Discussion Room 1 floor
    addTilePatch('foyer_main', -17.33, -11.33, 5.15, 24.21, 0.003);
    // Main Reading Hallway East of the Aluminum Glass Doorway
    addTilePatch('hall_promenade', -11.33, -4.20, 15.65, 22.50, 0.003);
  };
  buildLobbyTileFloor();

  // ── 2. Concrete Walls Beside Both Staircases (X = -11.33) ───────────────────
  // South staircase wall runs Z = 5.15 -> 9.00 (leaving Z = 9.00 -> 13.92 open for the 4-bay OPAC glass partition!)
  vWall(scene, parent, 'stair_concrete_wall_south', px, Z_PART_S, 9.00, stairWall);
  vWall(scene, parent, 'stair_concrete_wall_north', px, Z_NWR_S,  Z_N_WALL, mkMat(scene, C.wall, 'stair_concrete_wall_north'));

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

  // Displays right behind the North Glass Partition (visible from the Lobby in media_1794977029601_349f4ab0.png):
  // (a) Bay 1 (Z = 18.60): "Gender and Development Corner" Display Table with Pink & Lime-Green Pleated Skirt
  const gadZ = 18.62;
  const gadX = px + 0.42; // -10.91
  const gadW = 0.56;
  const gadL = 1.48;
  const gadH = 0.78;
  box('gad_table_top', gadW, 0.04, gadL, gadX, gadH - 0.02, gadZ, woodMed, true);
  // Pink left half + Lime-Green right half pleated table skirt facing West (-X)
  box('gad_skirt_pink',  gadW - 0.02, gadH - 0.04, gadL * 0.48, gadX, (gadH - 0.04) / 2, gadZ + gadL * 0.25, pinkSkirt, false);
  box('gad_skirt_green', gadW - 0.02, gadH - 0.04, gadL * 0.52, gadX, (gadH - 0.04) / 2, gadZ - gadL * 0.24, greenSkirt, false);
  // Display books on top of GAD table
  for (let b = 0; b < 6; b++) {
    const bz = gadZ - 0.55 + b * 0.22;
    const bMat = (b % 2 === 0) ? wallWhite : ((b % 3 === 0) ? pinkSkirt : bagBlue);
    const bk = box(`gad_book_${b}`, 0.04, 0.22, 0.16, gadX - 0.08, gadH + 0.11, bz, bMat, false);
    bk.rotation.z = -0.18;
  }
  // "Gender and Development Corner" Header Board
  const dtGad = new BABYLON.DynamicTexture('dt_lp_gad_sign', { width: 512, height: 220 }, scene, false);
  const gCtx = dtGad.getContext();
  gCtx.fillStyle = '#ffffff';
  gCtx.fillRect(0, 0, 512, 220);
  gCtx.strokeStyle = '#38bdf8';
  gCtx.lineWidth = 10;
  gCtx.strokeRect(8, 8, 496, 204);
  // Gender symbol circles on left
  gCtx.strokeStyle = '#ec4899';
  gCtx.lineWidth = 8;
  gCtx.beginPath(); gCtx.arc(88, 110, 34, 0, Math.PI * 2); gCtx.stroke();
  gCtx.strokeStyle = '#0284c7';
  gCtx.beginPath(); gCtx.arc(124, 92, 34, 0, Math.PI * 2); gCtx.stroke();
  gCtx.fillStyle = '#0284c7';
  gCtx.font = 'bold 34px Arial, sans-serif';
  gCtx.textAlign = 'center';
  gCtx.fillText('Gender', 320, 72);
  gCtx.fillStyle = '#ec4899';
  gCtx.font = 'italic bold 24px Arial, sans-serif';
  gCtx.fillText('and', 320, 106);
  gCtx.fillStyle = '#0369a1';
  gCtx.font = 'bold 32px Arial, sans-serif';
  gCtx.fillText('Development', 320, 142);
  gCtx.fillText('Corner', 320, 180);
  dtGad.update();
  plane('gad_header_sign', 0.86, 0.38, gadX - 0.16, 1.24, gadZ - 0.10, Math.PI / 2, makeUnlitSignMat('gad_sign', dtGad));

  // Black backpack resting on floor against wainscot in front of GAD bay (media_1794977029601_349f4ab0.png)
  box('lobby_floor_backpack', 0.24, 0.36, 0.32, px - 0.20, 0.18, 17.92, blackMat, false);

  // (b) Bay 2 (Z = 20.65): "36th LIBRARY AND INFORMATION SERVICES MONTH — ASEAN LINK" Board & Cabinet
  const aseanZ = 20.68;
  box('asean_cabinet', 0.46, 0.86, 1.55, px + 0.42, 0.43, aseanZ, woodDark, true);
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
  plane('asean_board', 1.15, 0.68, px + 0.24, 1.24, aseanZ, Math.PI / 2, makeUnlitSignMat('asean_sign', dtAsean));

  // (c) Bay 3 (Z = 22.65): "80th FOUNDING ANNIVERSARY — UNIVERSITY OF BATANGAS" Banner
  const annivZ = 22.65;
  const dtAnniv = new BABYLON.DynamicTexture('dt_lp_anniv_sign', { width: 512, height: 384 }, scene, false);
  const anCtx = dtAnniv.getContext();
  anCtx.fillStyle = '#5c4033';
  anCtx.fillRect(0, 0, 512, 384);
  anCtx.strokeStyle = '#fbbf24';
  anCtx.lineWidth = 8;
  anCtx.strokeRect(12, 12, 488, 360);
  anCtx.fillStyle = '#fde68a';
  anCtx.font = 'bold 22px Arial, sans-serif';
  anCtx.textAlign = 'center';
  anCtx.fillText('UNIVERSITY OF BATANGAS', 256, 64);
  anCtx.fillStyle = '#fbbf24';
  anCtx.font = '900 110px Georgia, serif';
  anCtx.fillText('80th', 256, 178);
  anCtx.fillStyle = '#ffffff';
  anCtx.font = 'bold 34px Georgia, serif';
  anCtx.fillText('FOUNDING', 256, 248);
  anCtx.fillText('ANNIVERSARY', 256, 294);
  dtAnniv.update();
  plane('anniv_banner', 1.28, 0.92, px + 0.14, 1.48, annivZ, Math.PI / 2, makeUnlitSignMat('anniv_sign', dtAnniv));

  // ── 4. North White Structural Pillar (X = -11.33, Z = 17.42) ────────────────
  // Separates the North 3-Bay Glass Wall from the Aluminum Double Glass Doorway (media_1794977029601_349f4ab0.png)
  const nPilZ = 17.42;
  const pilW  = 0.44;
  box('north_white_pillar',       pilW, CH, pilW, px, CH / 2, nPilZ, wallWhite, true);
  box('north_white_pillar_crown', pilW + 0.08, 0.10, pilW + 0.08, px, CH - 0.05, nPilZ, woodTrim, false);
  box('north_white_pillar_base',  pilW + 0.04, 0.10, pilW + 0.04, px, 0.05, nPilZ, woodTrim, false);

  // ── 5. Central Aluminum-Framed Double Glass Doorway into Main Hall (Z = 15.14 -> 17.20) ──
  // Matches right half of media_1794977029601_349f4ab0.png
  const dNorthZ = 17.20;
  const dSouthZ = 15.14;
  const dMidZ   = (dNorthZ + dSouthZ) / 2; // 16.17
  const dSpan   = dNorthZ - dSouthZ;       // 2.06 m
  const dH      = 2.38;

  // Dark-brown wooden outer header & transom above aluminum doorway
  box('hall_door_wood_hdr',   0.14, 0.09, dSpan + 0.10, px, dH + 0.045, dMidZ, woodDark, false);
  box('hall_door_trans_mull', 0.12, CH - dH, 0.08, px, dH + (CH - dH) / 2, dMidZ, woodDark, false);
  box('hall_door_trans_gls',  0.05, CH - dH - 0.12, dSpan, px, dH + (CH - dH) / 2, dMidZ, glassMat, true);

  // Hanging "INFORMATION" sign & beige air-curtain box visible inside transom (media_1794977029601_349f4ab0.png)
  box('hall_trans_airbox', 0.24, 0.24, 0.96, px + 0.22, 2.66, 15.65, stairWall, false);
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
  plane('hall_info_sign', 0.42, 0.15, px + 0.35, 2.68, 16.65, Math.PI / 2, makeUnlitSignMat('info_sign', dtInfo));

  // Silver anodized aluminum outer jambs & header bar
  box('hall_alum_jamb_n', 0.09, dH, 0.06, px, dH / 2, dNorthZ - 0.03, alumMat, true);
  box('hall_alum_jamb_s', 0.09, dH, 0.06, px, dH / 2, dSouthZ + 0.03, alumMat, true);
  box('hall_alum_hdr',    0.09, 0.06, dSpan, px, dH - 0.03, dMidZ, alumMat, false);

  // Left (North) Aluminum Glass Door Leaf (non-colliding so players can pass cleanly, shown in position with SCAN ME QR poster & curved D-handles!)
  const leafW = (dSpan - 0.12) / 2; // 0.97 m
  const nLeafZ = dNorthZ - 0.06 - leafW / 2; // 16.655
  box('hall_leaf_n_glass',   0.03, dH - 0.16, leafW - 0.10, px, dH / 2 + 0.02, nLeafZ, glassMat, false);
  box('hall_leaf_n_stile_l', 0.06, dH, 0.055, px, dH / 2, dNorthZ - 0.09, alumMat, false);
  box('hall_leaf_n_stile_r', 0.06, dH, 0.055, px, dH / 2, dMidZ + 0.03,   alumMat, false);
  box('hall_leaf_n_rail_t',  0.06, 0.06, leafW, px, dH - 0.03, nLeafZ,    alumMat, false);
  box('hall_leaf_n_rail_b',  0.06, 0.11, leafW, px, 0.055,     nLeafZ,    alumMat, false);

  // Curved semicircular stainless-steel D-pull handle on North leaf (media_1794977029601_349f4ab0.png)
  const hTorus = BABYLON.MeshBuilder.CreateTorus('lp_hall_door_handle', {
    diameter: 0.26, thickness: 0.022, tessellation: 24,
  }, scene);
  hTorus.parent = root;
  hTorus.position = new BABYLON.Vector3(px - 0.035, 1.08, dMidZ + 0.10);
  hTorus.rotation.z = Math.PI / 2;
  hTorus.material = chromeMat;

  // "SCAN ME" QR Code Poster on the North Aluminum Glass Door Leaf (media_1794977029601_349f4ab0.png)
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
  plane('hall_door_scan_poster', 0.26, 0.34, px - 0.022, 1.48, nLeafZ, Math.PI / 2, makeUnlitSignMat('scan_door', dtScanDoor));

  // Right (South) Aluminum Glass Door Leaf swung open 90° inward (+X) at Z = 15.20
  const sLeafX = px + 0.06 + leafW / 2;
  const sLeafZ = dSouthZ + 0.08;
  box('hall_leaf_s_glass',   leafW - 0.10, dH - 0.16, 0.03, sLeafX, dH / 2 + 0.02, sLeafZ, glassMat, false);
  box('hall_leaf_s_stile_w', 0.055, dH, 0.06, px + 0.09,     dH / 2, sLeafZ, alumMat, false);
  box('hall_leaf_s_stile_e', 0.055, dH, 0.06, px + leafW,    dH / 2, sLeafZ, alumMat, false);
  box('hall_leaf_s_rail_t',  leafW, 0.06, 0.06, sLeafX, dH - 0.03, sLeafZ,   alumMat, false);
  box('hall_leaf_s_rail_b',  leafW, 0.11, 0.06, sLeafX, 0.055,     sLeafZ,   alumMat, false);

  // ── Inside the Aluminum Glass Doorway (media_1794977029601_349f4ab0.png background view):
  // (a) Wooden Control / Attendance Desk & PC just inside on the left (X = -9.95, Z = 17.05)
  box('in_ctrl_desk_body', 0.62, 0.74, 1.15, -9.95, 0.37, 17.05, woodMed, true);
  box('in_ctrl_desk_top',  0.66, 0.04, 1.20, -9.95, 0.75, 17.05, woodMed, false);
  box('in_ctrl_pc_mon',    0.04, 0.32, 0.44, -10.05, 0.96, 16.82, blackMat, false);
  box('in_ctrl_pc_cpu',    0.38, 0.42, 0.18, -10.05, 0.21, 16.58, blackMat, false);

  // (b) Interior White Structural Column & Low Wooden Bookcase with Colorful Books (X = -8.05, Z = 16.52)
  // Clearly visible through the middle of the aluminum doorway in media_1794977029601_349f4ab0.png!
  box('in_hall_pillar',       0.44, CH, 0.44, -7.75, CH / 2, 16.55, wallWhite, true);
  box('in_hall_pillar_crown', 0.50, 0.10, 0.50, -7.75, CH - 0.05, 16.55, woodTrim, false);
  box('in_hall_low_bc',       0.36, 0.96, 0.88, -8.18, 0.48, 16.45, woodMed, true);
  box('in_hall_low_bc_top',   0.40, 0.04, 0.92, -8.18, 0.98, 16.45, woodMed, false);
  for (let b = 0; b < 9; b++) {
    const bz = 16.08 + b * 0.085;
    const bMat = (b % 3 === 0) ? bagBlue : ((b % 3 === 1) ? wallWhite : pinkSkirt);
    box(`in_hall_bc_bk_${b}`, 0.26, 0.24, 0.065, -8.20, 0.72, bz, bMat, false);
  }

  // (c) Second Interior White Column further East (X = -4.85, Z = 16.55) with red sign plaque
  box('in_hall_pillar_2',       0.42, CH, 0.42, -4.85, CH / 2, 16.55, wallWhite, true);
  box('in_hall_pillar_2_crown', 0.48, 0.10, 0.48, -4.85, CH - 0.05, 16.55, woodTrim, false);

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

  // Blue backpack resting on right (South) half of Bag Deposit Desk (media_1794977025028_dcfc40d4.jpg)
  box('bag_desk_blue_pack', 0.28, 0.16, 0.36, bdX + 0.04, bdH + 0.08, bdZ - 0.24, bagBlue, false);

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

  // ── 1. Exterior Wall Opening Jambs (X = -17.33, Z = 16.03) ──────────────────
  const DOOR_H = 2.42;
  const frameD = 0.06;
  const wallT  = 0.40;
  const hingeX = -BW / 2;
  const frameX = hingeX - wallT / 2;
  const dStart = WEST_DOOR_Z - WEST_DOOR_W / 2;
  const dEnd   = WEST_DOOR_Z + WEST_DOOR_W / 2;

  box('entry_jamb_north', wallT, DOOR_H, frameD, frameX, DOOR_H / 2, dEnd + frameD / 2, alumMat, true);
  box('entry_jamb_south', wallT, DOOR_H, frameD, frameX, DOOR_H / 2, dStart - frameD / 2, alumMat, true);
  box('entry_top_bar',    wallT, frameD, WEST_DOOR_W + frameD * 2, frameX, DOOR_H + frameD / 2, WEST_DOOR_Z, alumMat, true);

  // Continuous dark-grey entrance floor mat across threshold (Video 00:00-00:01)
  box('entry_threshold_doormat', 2.85, 0.012, 2.75, -15.85, 0.008, WEST_DOOR_Z, matGreyFloor, false);

  // ── 2. Authentic Inner Vestibule Aluminum Double Entrance (X = -14.58, Z = 14.35 -> 17.65, Video 00:00-00:02) ──
  const doorX  = X_E_ENTRY; // -14.58 (flush with East wall of Discussion Room 1 & North Entry Room!)
  const zSouth = 14.35;
  const zNorth = 17.65;
  const spanW  = zNorth - zSouth; // 3.30 m
  const midZ   = (zSouth + zNorth) / 2; // 16.00
  const fw     = 0.07;

  // Outer aluminum jambs & horizontal transom bar at Y = 2.40m
  box('pf_jamb_s', fw, DOOR_H, fw, doorX, DOOR_H / 2, zSouth + fw / 2, alumMat, true);
  box('pf_jamb_n', fw, DOOR_H, fw, doorX, DOOR_H / 2, zNorth - fw / 2, alumMat, true);
  box('pf_header', fw, 0.08, spanW, doorX, DOOR_H, midZ, alumMat, false);

  // Central Vertical Aluminum & Glass Mullion Column at Z = 16.00 (splitting EXIT left & ENTRANCE right in Video 00:00-00:02!)
  const mullW = 0.28;
  box('pf_center_mull_n', fw, DOOR_H, 0.055, doorX, DOOR_H / 2, midZ + mullW / 2, alumMat, false);
  box('pf_center_mull_s', fw, DOOR_H, 0.055, doorX, DOOR_H / 2, midZ - mullW / 2, alumMat, false);
  box('pf_center_mull_g', 0.03, DOOR_H, mullW - 0.06, doorX, DOOR_H / 2, midZ, glassMat, false);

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
  plane('pf_mull_pink_poster', 0.22, 0.31, doorX - 0.038, 1.52, midZ, Math.PI / 2, makeUnlitSignMat('mull_pink', dtMullPink));
  box('pf_mull_acrylic_box', 0.14, 0.22, 0.22, doorX - 0.08, 1.14, midZ, glassMat, false);

  // Upper Transom Frame & Header Beam above Doorway (Y = 2.42 -> 3.20m)
  const lintH = CH - DOOR_H;
  box('pf_lint_beam', 0.16, lintH, spanW, doorX, DOOR_H + lintH / 2, midZ, mkMat(scene, C.wall, 'pf_lint_wall'), true);
  box('pf_lint_trim', 0.18, 0.08, spanW, doorX, CH - 0.04, midZ, woodMat, false);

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
  box('pf_lrc_main_board', 0.03, 0.28, 0.82, doorX - 0.09, 2.66, midZ, mkMat(scene, C.wall, 'lrc_mb'), false);
  plane('pf_lrc_main_sign', 0.80, 0.26, doorX - 0.108, 2.66, midZ, Math.PI / 2, makeUnlitSignMat('lrc_main', dtLrcMain));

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
  plane('pf_tag_exit',     0.38, 0.11, doorX - 0.042, DOOR_H + 0.02, midZ + 0.78, Math.PI / 2, makeCoralTag('tag_exit', 'EXIT'));
  plane('pf_tag_entrance', 0.44, 0.11, doorX - 0.042, DOOR_H + 0.02, midZ - 0.78, Math.PI / 2, makeCoralTag('tag_ent',  'ENTRANCE'));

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
  box('pf_green_exit_box', 0.06, 0.16, 0.36, doorX - 0.11, 2.84, midZ + 0.88, alumMat, false);
  plane('pf_green_exit_face', 0.34, 0.14, doorX - 0.142, 2.84, midZ + 0.88, Math.PI / 2, makeUnlitSignMat('green_exit', dtGreenExit));

  // (d) Open Aluminum-Framed Glass Door Leaves (swung open at North & South jambs with push bars, Video 00:00-00:01)
  const leafLen = 0.96;
  const mkOpenEntryLeaf = (pfx, zHinge) => {
    const lx = doorX - leafLen / 2;
    box(pfx + '_glass',   leafLen - 0.10, DOOR_H - 0.16, 0.03, lx, DOOR_H / 2, zHinge, glassMat, false);
    box(pfx + '_stile_e', 0.055, DOOR_H, 0.055, doorX - 0.03,          DOOR_H / 2, zHinge, alumMat, false);
    box(pfx + '_stile_w', 0.055, DOOR_H, 0.055, doorX - leafLen + 0.03, DOOR_H / 2, zHinge, alumMat, false);
    box(pfx + '_rail_t',  leafLen, 0.06, 0.055, lx, DOOR_H - 0.03, zHinge, alumMat, false);
    box(pfx + '_rail_b',  leafLen, 0.12, 0.055, lx, 0.06,          zHinge, alumMat, false);
    box(pfx + '_pushbar', leafLen - 0.08, 0.035, 0.07, lx, 1.04,   zHinge, chromeMat, false);
  };
  mkOpenEntryLeaf('glass_door_south', zSouth + 0.12);
  mkOpenEntryLeaf('glass_door_north', zNorth - 0.12);

  // (e) Stainless-Steel Turnstile / Crowd-Control Post & U-Rail inside Entrance (Video 00:01-00:03 & Photo bottom-left)
  const tsX = doorX + 0.62; // -13.96
  const tsZ = midZ - 0.08;  //  15.92
  cyl('turnstile_base', 0.24, 0.025, tsX, 0.012, tsZ, chromeMat, false);
  cyl('turnstile_post', 0.065, 0.96, tsX, 0.48,  tsZ, chromeMat, false);
  // Horizontal stainless-steel U-rail arm extending toward central mullion
  const arm1 = cyl('turnstile_arm1', 0.038, 0.56, tsX - 0.28, 0.88, tsZ, chromeMat, false);
  arm1.rotation.z = Math.PI / 2;
  const arm2 = cyl('turnstile_arm2', 0.038, 0.56, tsX - 0.28, 0.62, tsZ, chromeMat, false);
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
 * Half-height wood partition with 1ft glass panel above, running the full
 * width of the middle section (X_W_MID to V1X) at Z = 24.21.
 * Matches the yellow line in GF WIRE.png.
 */
export function buildYellowPartition(scene, parent) {
  const woodH  = 1.20;
  const glassH = 0.30;
  const z      = BD_MAX - 4.8;         // 24.21  (4.8 m from north wall)
  const xStart = X_W_MID;             // -11.33
  const xEnd   = V1X;                 //   7.57
  const midX   = (xStart + xEnd) / 2; //  -1.88
  const thick  = 0.10;

  const doorW  = 1.0;                 // 1 m gap at centre
  const gapX1  = midX - doorW / 2;   //  -2.38
  const gapX2  = midX + doorW / 2;   //  -1.38

  const leftLen   = gapX1 - xStart;  //   8.95 m
  const rightLen  = xEnd  - gapX2;   //   8.95 m
  const leftMidX  = xStart + leftLen  / 2;
  const rightMidX = gapX2  + rightLen / 2;

  const woodMat = new BABYLON.StandardMaterial('mat_yp_wood', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  woodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  woodMat.specularPower = 16;

  const glassMat = new BABYLON.StandardMaterial('mat_yp_glass', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.alpha           = 0.25;
  glassMat.backFaceCulling = false;

  const mkWood = (name, w, cx) => {
    const m = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: woodH, depth: thick }, scene);
    m.parent = parent;
    m.position = new BABYLON.Vector3(cx, woodH / 2, z);
    m.material = woodMat;
    m.checkCollisions = true;
  };
  const mkGlass = (name, w, cx) => {
    const m = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: glassH, depth: thick }, scene);
    m.parent = parent;
    m.position = new BABYLON.Vector3(cx, woodH + glassH / 2, z);
    m.material = glassMat;
    m.checkCollisions = true;
  };

  mkWood ('yp_wood_l',  leftLen,  leftMidX);
  mkWood ('yp_wood_r',  rightLen, rightMidX);
  mkGlass('yp_glass_l', leftLen,  leftMidX);
  mkGlass('yp_glass_r', rightLen, rightMidX);
}
