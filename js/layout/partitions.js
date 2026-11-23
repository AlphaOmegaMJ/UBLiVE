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
import { registerPushDoor } from '../systems/doorSystem.js?v=12.43';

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
  const yellowCloth = mat('yellow_cloth', 0.96, 0.80, 0.14, { spec: 0.15, power: 20, emi: [0.10, 0.08, 0.01] });
  const maroonSkirt = mat('maroon_skirt', 0.56, 0.08, 0.15, { spec: 0.15, power: 20, emi: [0.07, 0.01, 0.02] });
  const maroonDark  = mat('maroon_dark',  0.40, 0.05, 0.10, { spec: 0.12, power: 16 });
  const cyanSkirt   = mat('cyan_skirt',   0.04, 0.56, 0.84, { spec: 0.15, power: 20, emi: [0.01, 0.07, 0.11] });
  const fireRed     = mat('fire_red_lp',  0.82, 0.12, 0.14, { spec: 0.45, power: 36, emi: [0.10, 0.01, 0.01] });
  const plantGreen  = mat('plant_grn_lp', 0.18, 0.52, 0.22, { spec: 0.25, power: 24 });
  const goldFoil    = mat('gold_foil_lp', 0.88, 0.70, 0.20, { spec: 0.70, power: 48, emi: [0.10, 0.08, 0.02] });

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
    const res = 256;
    const makeLobbyTileTexture = (texName, uScale, vScale) => {
      const tex = new BABYLON.DynamicTexture(texName, { width: res, height: res }, scene, false);
      const tCtx = tex.getContext();
      tCtx.fillStyle = '#f2f3f5';
      tCtx.fillRect(0, 0, res, res);
      tCtx.fillStyle = '#f9fafb';
      tCtx.fillRect(3, 3, res - 6, res - 6);
      tCtx.fillStyle = '#b4b8bf';
      tCtx.fillRect(0, 0, res, 3);
      tCtx.fillRect(0, 0, 3, res);
      tCtx.fillRect(res - 3, 0, 3, res);
      tCtx.fillRect(0, res - 3, res, 3);
      tex.update();
      tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
      tex.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
      tex.uScale = uScale;
      tex.vScale = vScale;
      return tex;
    };

    const addTilePatch = (name, x1, x2, z1, z2, y = 0.003) => {
      const w = Math.abs(x2 - x1);
      const d = Math.abs(z2 - z1);
      const tileTex = makeLobbyTileTexture('dt_lp_white_tile_' + name, w / 0.45, d / 0.45);
      const fMat = new BABYLON.StandardMaterial('mat_lp_floor_' + name, scene);
      fMat.diffuseTexture = tileTex;
      fMat.diffuseColor   = new BABYLON.Color3(0.95, 0.95, 0.96);
      fMat.emissiveColor  = new BABYLON.Color3(0.28, 0.28, 0.27);
      fMat.specularColor  = new BABYLON.Color3(0.16, 0.16, 0.18);
      fMat.specularPower  = 24;
      fMat.maxSimultaneousLights = 4;
      const g = BABYLON.MeshBuilder.CreateGround('lp_floor_' + name, { width: w, height: d }, scene);
      g.parent = root;
      g.position = new BABYLON.Vector3((x1 + x2) / 2, y, (z1 + z2) / 2);
      g.material = fMat;
      g.checkCollisions = false;
      g.receiveShadows  = true;
    };

    // Entire West Wing Lobby, Discussion Room 1, Depository & both Staircase landings
    addTilePatch('foyer_main', -17.33, -11.33, 5.15, 29.01, 0.003);
    // Main Reading Hallway & North-West Display Hall East of the Aluminum Glass Doorway (spans full Z = 15.65 -> 29.01!)
    addTilePatch('hall_promenade', -11.33, 7.50, 15.65, 29.01, 0.003);
    // Chief Librarian / Office Rooms behind the Lounge Couch (X = -5.33 -> 0.47, Z = 10.65 -> 15.65)
    addTilePatch('east_rooms_floor', -5.33, 0.47, 10.65, 15.65, 0.003);
  };
  buildLobbyTileFloor();

  // ── 2. Concrete Walls Beside Both Staircases (X = -11.33) ───────────────────
  // South staircase wall runs Z = 5.15 -> 9.00 (leaving Z = 9.00 -> 13.92 open for the 4-bay OPAC glass partition!)
  vWall(scene, parent, 'stair_concrete_wall_south', px, Z_PART_S, 9.00, stairWall);
  // North-West Reading Room West Wall (Z = 24.65 -> 29.01): Bright White Interior Wall with Mahogany Molding & Breaker Box (Video 2 00:00!)
  vWall(scene, parent, 'stair_concrete_wall_north', px, 24.65,    Z_N_WALL, wallWhite);
  box('nw_west_wall_crown', 0.08, 0.09, 4.36, px + 0.22, CH - 0.045, (24.65 + 29.01) / 2, woodTrim, false);
  box('nw_west_wall_band',  0.05, 0.04, 4.36, px + 0.21, CH - 0.34,  (24.65 + 29.01) / 2, woodTrim, false);
  box('nw_west_wall_base',  0.06, 0.09, 4.36, px + 0.21, 0.045,      (24.65 + 29.01) / 2, woodTrim, false);
  box('nw_west_breaker',    0.05, 0.34, 0.24, px + 0.22, 1.72, 26.55, metalGrey, false);
  box('nw_west_grn_notice', 0.02, 0.22, 0.16, px + 0.21, 1.70, 26.27, plantGreen, false);

  // Continuous ceiling wood cornice molding along Lobby East & West walls
  box('lobby_cornice_e', 0.08, 0.09, 15.20, px - 0.04, CH - 0.045, 16.60, woodTrim, false);

  // ── 3. North 3-Bay Wood-and-Glass Partition & Displays (Z = 17.64 -> 24.65) ─
  // Matches left half of media_1794977029601_349f4ab0.png and Video 1 00:03–00:06
  const nStart = 17.64;
  const nEnd   = 24.65;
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

  for (const mz of [17.66, 19.99, 22.32, 24.65]) {
    box(`gp_north_mull_${mz.toFixed(1)}`, 0.11, CH, 0.09, px, CH / 2, mz, woodDark, false);
  }

  // ── 3B. North-West Display & Information Hall Inside the Aluminum Doorway (Video 1 00:00–00:12 & Video 2 00:00–00:07) ──
  // Helper: smooth sinusoidal pleated fabric texture (replaces blocky slat strips with realistic draped cloth!)
  const makePleatedClothMat = (name, r, g, b, folds = 16, goldValance = false) => {
    const dt = new BABYLON.DynamicTexture('dt_pleat_' + name, { width: 512, height: 256 }, scene, false);
    const ctx = dt.getContext();
    const img = ctx.createImageData(512, 256);
    const d = img.data;
    for (let y = 0; y < 256; y++) {
      const topShade = y < 14 ? 0.78 + (y / 14) * 0.22 : (y > 244 ? 0.85 : 1.0);
      for (let x = 0; x < 512; x++) {
        const wave = Math.sin((x / 512) * folds * Math.PI * 2);
        // Asymmetric fabric fold highlight & deep crease shadow
        const f = 0.82 + wave * 0.16 + Math.cos((x / 512) * folds * Math.PI * 4) * 0.03;
        const weave = ((x + y) & 1) ? 1.0 : 0.985;
        const k = topShade * f * weave;
        const idx = (y * 512 + x) * 4;
        d[idx]     = Math.min(255, Math.max(0, Math.round(r * 255 * k)));
        d[idx + 1] = Math.min(255, Math.max(0, Math.round(g * 255 * k)));
        d[idx + 2] = Math.min(255, Math.max(0, Math.round(b * 255 * k)));
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // Crisp tailored hem & top seam
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(0, 0, 512, 5);
    ctx.fillRect(0, 248, 512, 3);
    if (goldValance) {
      // Draped scallop swag trims along the upper skirt for the UB 80th Yellow/Maroon table
      ctx.fillStyle = 'rgba(130, 18, 34, 0.92)';
      for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        ctx.moveTo(s * 170 + 4, 4);
        ctx.quadraticCurveTo(s * 170 + 85, 86, s * 170 + 168, 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
    dt.update();
    const m = new BABYLON.StandardMaterial('mat_lp_pleat_' + name, scene);
    m.diffuseTexture = dt;
    m.specularColor = new BABYLON.Color3(0.10, 0.10, 0.10);
    m.emissiveColor = new BABYLON.Color3(r * 0.14, g * 0.14, b * 0.14);
    m.backFaceCulling = false;
    return m;
  };

  const maroonPleatMat = makePleatedClothMat('maroon', 0.56, 0.08, 0.15, 14, true);
  const cyanPleatMat   = makePleatedClothMat('cyan',   0.05, 0.58, 0.86, 16, false);
  const pinkPleatMat   = makePleatedClothMat('pink',   0.90, 0.22, 0.54, 18, false);
  const greenPleatMat  = makePleatedClothMat('green',  0.48, 0.76, 0.16, 14, false);

  const wrapPleatedSkirt = (pfx, cx, cz, w, h, d, baseMat, pleatMat, par = root, meta = null) => {
    const sk = box(`${pfx}_skirt`, w, h, d, cx, h / 2, cz, baseMat, true, par);
    // Smooth draped cloth panels slightly proud of South (-Z), West (-X) & East (+X) skirt faces
    const pf = plane(`${pfx}_pl_f`, w, h, cx, h / 2, cz - d / 2 - 0.004, 0, pleatMat, par);
    const pl = plane(`${pfx}_pl_l`, d, h, cx - w / 2 - 0.004, h / 2, cz, Math.PI / 2, pleatMat, par);
    const pr = plane(`${pfx}_pl_r`, d, h, cx + w / 2 + 0.004, h / 2, cz, -Math.PI / 2, pleatMat, par);
    if (meta) {
      sk.metadata = meta;
      pf.metadata = meta;
      pl.metadata = meta;
      pr.metadata = meta;
    }
  };

  // Crisp angled tabletop acrylic placard on each interactive pop-up booth ("PRESS [E] OR CLICK TO READ")
  const placeExhibitCuePlaque = (pfx, cx, cy, cz, rotY, accentHex, par, meta) => {
    const holder = new BABYLON.TransformNode(`lp_${pfx}_cue_node`, scene);
    holder.parent = par;
    holder.position = new BABYLON.Vector3(cx, cy, cz);
    holder.rotation.y = rotY;
    if (meta) holder.metadata = meta;

    const dt = new BABYLON.DynamicTexture(`dt_lp_${pfx}_cue`, { width: 512, height: 112 }, scene, false);
    const c = dt.getContext();
    c.fillStyle = '#140c14';
    c.fillRect(0, 0, 512, 112);
    c.strokeStyle = accentHex;
    c.lineWidth = 7;
    c.strokeRect(5, 5, 502, 102);
    c.fillStyle = accentHex;
    c.fillRect(14, 24, 62, 64);
    c.fillStyle = '#ffffff';
    c.font = '900 40px Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('E', 45, 57);
    c.fillStyle = '#fde68a';
    c.font = '900 26px Arial, sans-serif';
    c.textAlign = 'left';
    c.fillText('PRESS [E] OR CLICK', 94, 42);
    c.fillStyle = '#f8fafc';
    c.font = 'bold 21px Arial, sans-serif';
    c.fillText('TO READ THIS EXHIBIT', 94, 76);
    dt.update();

    const base = box(`${pfx}_cue_base`, 0.44, 0.016, 0.06, 0, 0.008, 0, woodDark, false, holder);
    const back = box(`${pfx}_cue_back`, 0.44, 0.095, 0.014, 0, 0.052, 0.006, woodDark, false, holder);
    back.rotation.x = -0.34;
    const face = plane(`${pfx}_cue_face`, 0.42, 0.088, 0, 0.052, -0.003, 0, makeUnlitSignMat(`${pfx}_cue`, dt), holder);
    face.rotation.x = -0.34;
    if (meta) {
      base.metadata = meta;
      back.metadata = meta;
      face.metadata = meta;
    }
    return holder;
  };

  // Helper: 6 distinct printed book/journal cover textures for authentic display table publications
  const makeDisplayBookMat = (name, bgHex, stripeHex, title, subtitle) => {
    const dt = new BABYLON.DynamicTexture('dt_lp_bk_' + name, { width: 128, height: 180 }, scene, false);
    const ctx = dt.getContext();
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 180);
    ctx.fillStyle = stripeHex;
    ctx.fillRect(0, 0, 14, 180);
    ctx.fillRect(14, 24, 114, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 70, 46);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fillRect(26, 74, 88, 66);
    ctx.fillStyle = bgHex;
    ctx.font = 'bold 10px Arial, sans-serif';
    ctx.fillText(subtitle, 70, 108);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(36, 120, 68, 4);
    dt.update();
    const m = new BABYLON.StandardMaterial('mat_lp_bk_' + name, scene);
    m.diffuseTexture = dt;
    m.emissiveColor = new BABYLON.Color3(0.28, 0.28, 0.28);
    m.specularColor = new BABYLON.Color3(0.18, 0.18, 0.18);
    return m;
  };
  const dispBookMats = [
    makeDisplayBookMat('sdg',   '#0369a1', '#0ea5e9', 'UN SDG',    '2025 REPORT'),
    makeDisplayBookMat('asean', '#991b1b', '#f59e0b', 'ASEAN LINK', 'JOURNAL'),
    makeDisplayBookMat('gad',   '#be185d', '#0284c7', 'GENDER DEV', 'COMPENDIUM'),
    makeDisplayBookMat('ub80',  '#7c2d12', '#eab308', 'UB HERITAGE', '80 YEARS'),
    makeDisplayBookMat('policy','#0f766e', '#14b8a6', 'POLICY BRIEF', 'MONOGRAPH'),
    makeDisplayBookMat('digest','#1e293b', '#38bdf8', 'RESEARCH',   'ANNALS'),
  ];
  const placeDisplayBook = (name, bx, by, bz, bh, matIdx, tilt = -0.18, par = root, meta = null) => {
    const bk = box(name, 0.145, bh, 0.026, bx, by, bz, wallWhite, false, par);
    bk.rotation.x = tilt;
    const cvr = plane(`${name}_cvr`, 0.145, bh, 0, 0, -0.014, 0, dispBookMats[matIdx % dispBookMats.length], bk);
    if (meta) {
      bk.metadata = meta;
      cvr.metadata = meta;
    }
    return bk;
  };

  // (a) Left/West Wall Display Table (X = -10.68, Z = 20.60, parallel to West glass partition — 00:03–00:05):
  //     Golden-Yellow Top Cloth & Deep Maroon Swag-Pleated Skirt + "80th FOUNDING ANNIVERSARY" Backdrop + Plaques & Souvenir Books
  const ymX = px + 0.69; // -10.64
  const ymZ = 20.60;
  const ymW = 0.74;
  const ymL = 1.66;
  const ymH = 0.76;
  const annivMeta = {
    type: 'exhibit_popup',
    exhibitId: 'anniversary',
    name: 'UB 80th Founding Anniversary Exhibit',
    prompt: '[E] Read UB 80th Founding Anniversary Exhibit',
    position: new BABYLON.Vector3(ymX, 1.0, ymZ),
    halfW: ymW / 2,
    halfD: ymL / 2,
  };
  const ymSkirtMesh = box('ym_table_skirt', ymW, ymH - 0.08, ymL, ymX, (ymH - 0.08) / 2, ymZ, maroonSkirt, true);
  ymSkirtMesh.metadata = annivMeta;
  const ymPlE = plane('ym_table_pleat_e', ymL, ymH - 0.08, ymX + ymW / 2 + 0.004, (ymH - 0.08) / 2, ymZ, -Math.PI / 2, maroonPleatMat);
  const ymPlS = plane('ym_table_pleat_s', ymW, ymH - 0.08, ymX, (ymH - 0.08) / 2, ymZ - ymL / 2 - 0.004, 0, maroonPleatMat);
  const ymPlN = plane('ym_table_pleat_n', ymW, ymH - 0.08, ymX, (ymH - 0.08) / 2, ymZ + ymL / 2 + 0.004, Math.PI, maroonPleatMat);
  ymPlE.metadata = annivMeta;
  ymPlS.metadata = annivMeta;
  ymPlN.metadata = annivMeta;
  const ymTopMesh = box('ym_table_top', ymW + 0.05, 0.09, ymL + 0.05, ymX, ymH - 0.04, ymZ, yellowCloth, true);
  ymTopMesh.metadata = annivMeta;
  placeExhibitCuePlaque('anniv', ymX + 0.31, ymH + 0.005, ymZ, -Math.PI / 2, '#d97706', root, annivMeta);

  const plq1 = box('ym_plaque_gold_bg', 0.03, 0.42, 0.30, ymX - 0.04, ymH + 0.21, ymZ - 0.46, woodDark, false);
  plq1.rotation.z = -0.22;
  plq1.metadata = annivMeta;
  const plq1Face = box('ym_plaque_gold_fg', 0.01, 0.36, 0.24, ymX - 0.02, ymH + 0.21, ymZ - 0.46, goldFoil, false);
  plq1Face.rotation.z = -0.22;
  plq1Face.metadata = annivMeta;
  const plq2 = box('ym_plaque_mid_bg', 0.03, 0.32, 0.28, ymX - 0.04, ymH + 0.16, ymZ - 0.06, woodDark, false);
  plq2.rotation.z = -0.24;
  plq2.metadata = annivMeta;
  const plq2Face = box('ym_plaque_mid_fg', 0.01, 0.24, 0.20, ymX - 0.02, ymH + 0.16, ymZ - 0.06, wallWhite, false);
  plq2Face.rotation.z = -0.24;
  plq2Face.metadata = annivMeta;
  const plq3 = box('ym_plaque_rt_bg', 0.025, 0.28, 0.24, ymX - 0.02, ymH + 0.14, ymZ + 0.34, woodMed, false);
  plq3.rotation.z = -0.24;
  plq3.metadata = annivMeta;
  for (let b = 0; b < 4; b++) {
    const fb = box(`ym_flat_bk_${b}`, 0.18, 0.022, 0.24, ymX + 0.14, ymH + 0.015, ymZ - 0.48 + b * 0.32, dispBookMats[(b + 3) % dispBookMats.length], false);
    fb.rotation.y = (b % 2 === 0 ? 0.06 : -0.05);
    fb.metadata = { ...annivMeta, initialTab: 'books', initialBookIdx: b % 2 };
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
  const annivBack = box('anniv_banner_back', 0.025, 0.94, 1.48, px + 0.14, 1.24, ymZ, woodDark, false);
  annivBack.metadata = annivMeta;
  const annivFace = plane('anniv_banner', 1.44, 0.90, px + 0.16, 1.24, ymZ, -Math.PI / 2, makeUnlitSignMat('anniv_sign', dtAnniv));
  annivFace.metadata = annivMeta;
  plane('anniv_banner_lobby', 1.44, 0.90, px - 0.06, 1.42, 22.15, Math.PI / 2, makeUnlitSignMat('anniv_sign_lob', dtAnniv));

  // (a2) Tall Vertical "UB" Photo Collage Standee Board with Yellow Flowers & Green Leaf Garland (00:04–00:05, between Yellow/Maroon & Blue SDG tables!)
  const ubBoardNode = new BABYLON.TransformNode('lp_ub_photo_board_node', scene);
  ubBoardNode.parent = root;
  ubBoardNode.position = new BABYLON.Vector3(-10.62, 0, 22.55);
  ubBoardNode.rotation.y = -0.42;

  const ubW = 0.84;
  const ubH = 1.82;
  box('ub_photo_frame', 0.04, ubH, ubW, 0, ubH / 2, 0, metalGrey, true, ubBoardNode);

  const dtUbGrid = new BABYLON.DynamicTexture('dt_lp_ub_photo_grid', { width: 512, height: 1024 }, scene, false);
  const ugCtx = dtUbGrid.getContext();
  ugCtx.fillStyle = '#cbd5e1';
  ugCtx.fillRect(0, 0, 512, 1024);
  ugCtx.fillStyle = '#991b1b';
  ugCtx.fillRect(156, 16, 200, 96);
  ugCtx.strokeStyle = '#ffffff';
  ugCtx.lineWidth = 6;
  ugCtx.strokeRect(156, 16, 200, 96);
  ugCtx.fillStyle = '#ffffff';
  ugCtx.font = '900 76px "Arial Black", Arial, sans-serif';
  ugCtx.textAlign = 'center';
  ugCtx.fillText('UB', 256, 92);
  ugCtx.fillStyle = '#facc15';
  ugCtx.beginPath(); ugCtx.arc(54, 64, 42, 0, Math.PI * 2); ugCtx.fill();
  ugCtx.beginPath(); ugCtx.arc(458, 64, 42, 0, Math.PI * 2); ugCtx.fill();
  ugCtx.fillStyle = '#22c55e';
  ugCtx.fillRect(456, 120, 48, 880);
  ugCtx.fillRect(16, 948, 488, 64);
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

  // (b) 3 Pleated-Skirt Display Tables along the North Half-Height Partition (Z = 24.16, 0.74m banquet depth before Z = 24.65 partition!)
  const dispZ = 24.16;
  const dispD = 0.74;
  const dispH = 0.76;

  // Table 2 (Left, X = -9.70, Z = 23.88, slightly angled in corner — 00:05–00:06):
  // Bright Sky-Blue Pleated Skirt + White Top + "SUSTAINABLE DEVELOPMENT GOALS" (17 SDGs) Board
  const sdgMeta = {
    type: 'exhibit_popup',
    exhibitId: 'sdg',
    name: 'Sustainable Development Goals (17 SDGs)',
    prompt: '[E] Read Sustainable Development Goals (17 SDGs) Pop-Up',
    position: new BABYLON.Vector3(-9.70, 1.0, 23.88),
    halfW: 0.72,
    halfD: dispD / 2,
  };
  const sdgNode = new BABYLON.TransformNode('lp_sdg_table_node', scene);
  sdgNode.parent = root;
  sdgNode.position = new BABYLON.Vector3(-9.70, 0, 23.88);
  sdgNode.rotation.y = 0.24;
  sdgNode.metadata = sdgMeta;
  const t1W = 1.44;
  wrapPleatedSkirt('sdg', 0, 0, t1W, dispH - 0.06, dispD, cyanSkirt, cyanPleatMat, sdgNode, sdgMeta);
  const sdgTop = box('sdg_table_top', t1W + 0.03, 0.07, dispD + 0.03, 0, dispH - 0.03, 0, wallWhite, true, sdgNode);
  sdgTop.metadata = sdgMeta;
  const sdgRiser = box('sdg_riser', t1W - 0.24, 0.09, 0.19, 0, dispH + 0.045, 0.06, wallWhite, false, sdgNode);
  sdgRiser.metadata = sdgMeta;
  placeExhibitCuePlaque('sdg', 0, dispH + 0.005, -0.31, 0, '#0284c7', sdgNode, sdgMeta);
  for (let b = 0; b < 5; b++) {
    const bx = -0.50 + b * 0.25;
    placeDisplayBook(`sdg_bk_f_${b}`, bx, dispH + 0.09, -0.14, 0.18, b, -0.16, sdgNode, { ...sdgMeta, initialTab: 'books', initialBookIdx: b % 3 });
    if (b < 4) {
      placeDisplayBook(`sdg_bk_b_${b}`, bx + 0.125, dispH + 0.17, 0.06, 0.18, b + 2, -0.16, sdgNode, { ...sdgMeta, initialTab: 'books', initialBookIdx: (b + 1) % 3 });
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
  const sdgBack = box('sdg_board_backing', 1.34, 0.80, 0.035, 0, dispH + 0.42, 0.22, wallWhite, false, sdgNode);
  sdgBack.metadata = sdgMeta;
  const sdgFace = plane('sdg_board_face',  1.30, 0.76, 0, dispH + 0.42, 0.198, 0, makeUnlitSignMat('sdg_sign', dtSdg), sdgNode);
  sdgFace.metadata = sdgMeta;

  // Table 3 (Center, X = -8.06, Z = 24.22 — 00:06–00:07):
  // Smooth Hot-Pink Pleated Skirt + White Top + "36th LIBRARY AND INFORMATION SERVICES MONTH — ASEAN LINK" Banner
  const t2X = -8.06;
  const t2W = 1.62;
  const aseanMeta = {
    type: 'exhibit_popup',
    exhibitId: 'asean',
    name: '36th LIS Month — ASEAN Link',
    prompt: '[E] Read ASEAN Link (36th LIS Month) Pop-Up',
    position: new BABYLON.Vector3(t2X, 1.0, dispZ),
    halfW: t2W / 2,
    halfD: dispD / 2,
  };
  wrapPleatedSkirt('asean', t2X, dispZ, t2W, dispH - 0.06, dispD, pinkSkirt, pinkPleatMat, root, aseanMeta);
  const aseanTop = box('asean_table_top', t2W + 0.03, 0.07, dispD + 0.03, t2X, dispH - 0.03, dispZ, wallWhite, true);
  aseanTop.metadata = aseanMeta;
  placeExhibitCuePlaque('asean', t2X, dispH + 0.005, dispZ - 0.31, 0, '#db2777', root, aseanMeta);
  for (let b = 0; b < 6; b++) {
    const bx = t2X - 0.62 + b * 0.248;
    placeDisplayBook(`asean_bk_${b}`, bx, dispH + 0.095, dispZ - 0.10, 0.19, b + 1, -0.18, root, { ...aseanMeta, initialTab: 'books', initialBookIdx: b % 3 });
  }
  const dtAsean = new BABYLON.DynamicTexture('dt_lp_asean_sign', { width: 512, height: 320 }, scene, false);
  const aCtx = dtAsean.getContext();
  aCtx.fillStyle = '#fffbeb';
  aCtx.fillRect(0, 0, 512, 320);
  aCtx.fillStyle = '#0284c7';
  aCtx.fillRect(0, 0, 512, 46);
  aCtx.fillStyle = '#f59e0b';
  aCtx.fillRect(0, 272, 512, 48);
  aCtx.fillStyle = '#1e3a8a';
  aCtx.font = 'bold 19px Arial, sans-serif';
  aCtx.textAlign = 'center';
  aCtx.fillText('36th LIBRARY AND INFORMATION SERVICES MONTH', 256, 80);
  aCtx.fillStyle = '#dc2626';
  aCtx.font = '900 44px "Arial Black", Arial, sans-serif';
  aCtx.fillText('ASEAN LINK:', 256, 138);
  aCtx.fillStyle = '#0f766e';
  aCtx.font = 'italic bold 24px Georgia, serif';
  aCtx.fillText('Boundless Possibilities', 256, 182);
  aCtx.fillText('for Culture, Learning & Collaboration', 256, 218);
  dtAsean.update();
  const aseanMat = makeUnlitSignMat('asean_sign', dtAsean);
  const aseanBack = box('asean_board_backing', 1.54, 0.84, 0.035, t2X, dispH + 0.44, dispZ + 0.22, wallWhite, false);
  aseanBack.metadata = aseanMeta;
  const aseanFace = plane('asean_board_face',  1.50, 0.80, t2X, dispH + 0.44, dispZ + 0.198, 0, aseanMat);
  aseanFace.metadata = aseanMeta;

  // Table 4 (Right, X = -6.54, Z = 24.22, Sized cleanly clear of the Potted Plant — 00:07–00:08):
  // Lime-Green Pleated Skirt + White Top + "Gender and Development Corner" Banner (zero text occlusion!)
  const t3X = -6.54;
  const t3W = 1.24;
  const gadMeta = {
    type: 'exhibit_popup',
    exhibitId: 'gad',
    name: 'Gender and Development Corner',
    prompt: '[E] Read Gender and Development (GAD) Corner',
    position: new BABYLON.Vector3(t3X, 1.0, dispZ),
    halfW: t3W / 2,
    halfD: dispD / 2,
  };
  wrapPleatedSkirt('gad', t3X, dispZ, t3W, dispH - 0.06, dispD, greenSkirt, greenPleatMat, root, gadMeta);
  const gadTop = box('gad_table_top', t3W + 0.03, 0.07, dispD + 0.03, t3X, dispH - 0.03, dispZ, wallWhite, true);
  gadTop.metadata = gadMeta;
  const gadRiser = box('gad_riser', t3W - 0.20, 0.08, 0.19, t3X, dispH + 0.04, dispZ + 0.06, wallWhite, false);
  gadRiser.metadata = gadMeta;
  placeExhibitCuePlaque('gad', t3X, dispH + 0.005, dispZ - 0.31, 0, '#16a34a', root, gadMeta);
  for (let b = 0; b < 4; b++) {
    const bx = t3X - 0.40 + b * 0.265;
    placeDisplayBook(`gad_book_f_${b}`, bx, dispH + 0.085, dispZ - 0.12, 0.17, b + 2, -0.16, root, { ...gadMeta, initialTab: 'books', initialBookIdx: b % 3 });
    if (b < 3) {
      placeDisplayBook(`gad_book_b_${b}`, bx + 0.13, dispH + 0.155, dispZ + 0.06, 0.17, b + 4, -0.16, root, { ...gadMeta, initialTab: 'books', initialBookIdx: (b + 1) % 3 });
    }
  }
  const dtGad = new BABYLON.DynamicTexture('dt_lp_gad_sign', { width: 512, height: 280 }, scene, false);
  const gCtx = dtGad.getContext();
  const gadGrad = gCtx.createLinearGradient(0, 0, 512, 280);
  gadGrad.addColorStop(0, '#e0f2fe');
  gadGrad.addColorStop(0.6, '#ffffff');
  gadGrad.addColorStop(1, '#bae6fd');
  gCtx.fillStyle = gadGrad;
  gCtx.fillRect(0, 0, 512, 280);
  gCtx.strokeStyle = '#ec4899';
  gCtx.lineWidth = 9;
  gCtx.beginPath(); gCtx.arc(88, 128, 36, 0, Math.PI * 2); gCtx.stroke();
  gCtx.strokeStyle = '#0284c7';
  gCtx.beginPath(); gCtx.arc(128, 104, 36, 0, Math.PI * 2); gCtx.stroke();
  gCtx.fillStyle = '#0284c7';
  gCtx.font = 'bold 36px Arial, sans-serif';
  gCtx.textAlign = 'center';
  gCtx.fillText('Gender', 326, 72);
  gCtx.fillStyle = '#ec4899';
  gCtx.font = 'italic bold 24px Arial, sans-serif';
  gCtx.fillText('and', 326, 104);
  gCtx.fillStyle = '#4f46e5';
  gCtx.font = 'bold 34px Arial, sans-serif';
  gCtx.fillText('Development', 326, 142);
  gCtx.fillStyle = '#0284c7';
  gCtx.fillText('Corner', 326, 180);
  gCtx.fillStyle = '#64748b';
  gCtx.font = '14px Arial, sans-serif';
  gCtx.fillText('Equality • Inclusion • Empowerment', 256, 224);
  dtGad.update();
  const gadBack = box('gad_board_backing', 1.20, 0.76, 0.035, t3X, dispH + 0.42, dispZ + 0.22, wallWhite, false);
  gadBack.metadata = gadMeta;
  const gadSign = plane('gad_header_sign', 1.16, 0.72, t3X, dispH + 0.42, dispZ + 0.198, 0, makeUnlitSignMat('gad_sign', dtGad));
  gadSign.metadata = gadMeta;

  // (c) North-Central White Structural Column (X = -5.33, Z = 24.60, aligned with Z = 24.65 Windowed Partition!)
  //     3D Red Fire Extinguisher with Pressure Gauge, Squeeze Valve, Inspection Label, Hose + "FIRE" Sign & Uncovered Potted Plant (00:08–00:09)
  const ncPilX = -5.33;
  const ncPilZ = 24.60;
  box('nc_hall_pillar',       0.40, CH, 0.40, ncPilX, CH / 2, ncPilZ, wallWhite, true);
  box('nc_hall_pillar_crown', 0.46, 0.10, 0.46, ncPilX, CH - 0.05, ncPilZ, woodTrim, false);
  box('nc_hall_pillar_base',  0.44, 0.09, 0.44, ncPilX, 0.045, ncPilZ, woodTrim, false);

  const feSouthZ = ncPilZ - 0.20;
  const feZ = feSouthZ - 0.08;
  cyl('nc_pil_fe_tank',    0.135, 0.135, 0.40, ncPilX, 1.04, feZ, fireRed, false);
  const feTop = BABYLON.MeshBuilder.CreateSphere('lp_nc_fe_dome', { diameter: 0.135 }, scene);
  feTop.parent = root;
  feTop.position = new BABYLON.Vector3(ncPilX, 1.24, feZ);
  feTop.material = fireRed;
  cyl('nc_pil_fe_bracket', 0.04, 0.04, 0.12, ncPilX, 1.12, feSouthZ - 0.015, blackMat, false);
  cyl('nc_pil_fe_valve',   0.036, 0.045, 0.075, ncPilX, 1.30, feZ, chromeMat, false);
  box('nc_pil_fe_handle',  0.09, 0.018, 0.025, ncPilX + 0.02, 1.33, feZ, blackMat, false);
  const feGauge = cyl('nc_pil_fe_gauge', 0.036, 0.036, 0.016, ncPilX + 0.01, 1.31, feZ - 0.026, wallWhite, false);
  feGauge.rotation.x = Math.PI / 2;

  // Printed Dry-Chemical Fire Extinguisher Label Band on Front (-Z) Face
  const dtFeLbl = new BABYLON.DynamicTexture('dt_lp_fe_label', { width: 128, height: 128 }, scene, false);
  const flCtx = dtFeLbl.getContext();
  flCtx.fillStyle = '#ffffff';
  flCtx.fillRect(0, 0, 128, 128);
  flCtx.fillStyle = '#dc2626';
  flCtx.fillRect(0, 0, 128, 28);
  flCtx.fillStyle = '#ffffff';
  flCtx.font = 'bold 14px Arial, sans-serif';
  flCtx.textAlign = 'center';
  flCtx.fillText('DRY CHEMICAL', 64, 20);
  flCtx.fillStyle = '#111827';
  flCtx.font = 'bold 12px Arial, sans-serif';
  flCtx.fillText('P.A.S.S.', 64, 52);
  flCtx.font = '10px Arial, sans-serif';
  flCtx.fillText('PULL • AIM', 64, 72);
  flCtx.fillText('SQUEEZE • SWEEP', 64, 88);
  flCtx.fillStyle = '#15803d';
  flCtx.fillRect(18, 102, 92, 14);
  dtFeLbl.update();
  box('nc_pil_fe_lbl_plate', 0.11, 0.16, 0.016, ncPilX, 1.04, feZ - 0.064, wallWhite, false);
  plane('nc_pil_fe_lbl_face', 0.105, 0.15, ncPilX, 1.04, feZ - 0.073, 0, makeUnlitSignMat('fe_lbl_lp', dtFeLbl));
  box('nc_pil_fe_tag', 0.055, 0.10, 0.006, ncPilX + 0.048, 1.20, feZ - 0.055, wallWhite, false);

  // Curved multi-segment black discharge hose & tapered nozzle horn along left side
  const feHoseTop = box('nc_pil_fe_hose_top', 0.055, 0.022, 0.022, ncPilX - 0.045, 1.29, feZ, blackMat, false);
  feHoseTop.rotation.z = 0.25;
  cyl('nc_pil_fe_hose', 0.020, 0.022, 0.34, ncPilX - 0.078, 1.11, feZ - 0.01, blackMat, false);
  cyl('nc_pil_fe_nozzle', 0.018, 0.032, 0.09, ncPilX - 0.078, 0.91, feZ - 0.01, blackMat, false);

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

  // Terracotta Potted Plant fully clear of the GAD table at West-South base of Column (00:08–00:09!)
  const potX = ncPilX - 0.34; // -5.67 (clear between GAD right edge -5.92 and pillar -5.53)
  const potZ = ncPilZ - 0.34; // 24.26
  const plantGold = mat('plant_variegated_lp', 0.54, 0.72, 0.20, { spec: 0.22, power: 24 });
  cyl('nc_pil_plant_pot', 0.28, 0.20, 0.26, potX, 0.13, potZ, woodMed, false);
  cyl('nc_pil_plant_rim', 0.31, 0.28, 0.04, potX, 0.26, potZ, woodMed, false);
  cyl('nc_pil_plant_soil', 0.26, 0.26, 0.02, potX, 0.265, potZ, blackMat, false);
  for (let lf = 0; lf < 12; lf++) {
    const ang = (lf * Math.PI * 2) / 12;
    const isOuter = lf % 2 === 0;
    const rOff = isOuter ? 0.13 : 0.07;
    const hLen = isOuter ? 0.38 : 0.30;
    const leaf = box(`nc_pil_leaf_${lf}`, 0.075, hLen, 0.008, potX + Math.cos(ang) * rOff, isOuter ? 0.36 : 0.42, potZ + Math.sin(ang) * rOff, (lf % 3 === 0) ? plantGold : plantGreen, false);
    leaf.rotation.y = -ang + Math.PI / 2;
    leaf.rotation.x = isOuter ? 0.56 : 0.28;
  }

  // (d) Authentic North-West Reading Room, Roller Blinds, Wooden Bookcases, Study Tables, Staff Desks & "EXIT" Door
  //     Behind the Z = 24.65 Windowed Partition (matching Video 2 media_1794990027263_3f866e15.mp4 00:00–00:07 & Video 1 00:05–00:12!)
  const nwBackWallZ = 28.80;
  const rollerGrey  = mat('roller_blind_grey', 0.80, 0.81, 0.82, { spec: 0.10, power: 16 });
  const oakTableMat = mat('nw_oak_table', 0.68, 0.44, 0.22, { spec: 0.25, power: 32 });
  const blueEdgeMat = mat('nw_blue_edge', 0.16, 0.46, 0.78, { spec: 0.30, power: 32 });
  const greenGlass  = mat('nw_grn_glass', 0.64, 0.86, 0.76, { spec: 0.90, power: 64, alpha: 0.55 });

  // Continuous bright white North interior wall liner + dark mahogany crown molding + secondary trim band + baseboard (Z = 28.80, X = -11.33 -> +7.50)
  const nwSpanW = 7.50 - (-11.33); // 18.83 m (extends past Graduate Studies stacks to Technical Room wall!)
  const nwMidX  = (-11.33 + 7.50) / 2; // -1.915 m
  box('nw_staff_back_wall',  nwSpanW, CH, 0.12, nwMidX, CH / 2, nwBackWallZ, wallWhite, true);
  box('nw_staff_back_crown', nwSpanW, 0.09, 0.16, nwMidX, CH - 0.045, nwBackWallZ, woodTrim, false);
  box('nw_staff_back_band',  nwSpanW, 0.04, 0.14, nwMidX, CH - 0.34,  nwBackWallZ, woodTrim, false);
  box('nw_staff_back_base',  nwSpanW, 0.09, 0.14, nwMidX, 0.045,      nwBackWallZ, woodTrim, false);

  // 4 Grey Pull-Down Window Roller Blinds on North Wall (Video 2 00:01–00:04: 2 on Left at X = -9.35 & -7.75; 2 on Right under Clock at X = -5.10 & -3.50)
  for (const bx of [-9.35, -7.75, -5.10, -3.50]) {
    box(`nw_roller_valance_${bx}`, 1.54, 0.07, 0.08, bx, 2.30, nwBackWallZ - 0.09, alumMat, false);
    box(`nw_roller_sheet_${bx}`,   1.50, 1.16, 0.02, bx, 1.70, nwBackWallZ - 0.08, rollerGrey, false);
    box(`nw_roller_botbar_${bx}`,  1.52, 0.03, 0.03, bx, 1.12, nwBackWallZ - 0.08, alumMat, false);
  }
  box('nw_roller_cord_r', 0.015, 1.18, 0.015, -4.30, 1.70, nwBackWallZ - 0.065, blackMat, false);

  // White Split-Type Air Conditioner on North Wall between the Left & Right Roller Blinds (Video 2 00:02 & Video 1 00:08!)
  box('nw_hall_split_ac', 1.16, 0.32, 0.26, -6.42, 2.66, nwBackWallZ - 0.18, wallWhite, false);
  box('nw_hall_ac_louv',  1.04, 0.055, 0.02, -6.42, 2.55, nwBackWallZ - 0.31, blackMat, false);

  // Round White-and-Silver Wall Clock with Numeric Dial Face centered above the Right Roller Blinds (Video 2 00:03 & Video 1 00:09!)
  const dtClock = new BABYLON.DynamicTexture('dt_lp_nw_clock', { width: 256, height: 256 }, scene, false);
  const ckCtx = dtClock.getContext();
  ckCtx.clearRect(0, 0, 256, 256);
  ckCtx.fillStyle = '#f8fafc';
  ckCtx.beginPath(); ckCtx.arc(128, 128, 122, 0, Math.PI * 2); ckCtx.fill();
  ckCtx.strokeStyle = '#94a3b8';
  ckCtx.lineWidth = 12;
  ckCtx.stroke();
  ckCtx.fillStyle = '#0f172a';
  ckCtx.font = 'bold 24px Arial, sans-serif';
  ckCtx.textAlign = 'center';
  ckCtx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ckCtx.fillText(String(n), 128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90);
  }
  ckCtx.strokeStyle = '#0f172a'; ckCtx.lineWidth = 6; ckCtx.lineCap = 'round';
  ckCtx.beginPath(); ckCtx.moveTo(128, 128); ckCtx.lineTo(158, 78); ckCtx.stroke();
  ckCtx.strokeStyle = '#0f172a'; ckCtx.lineWidth = 4;
  ckCtx.beginPath(); ckCtx.moveTo(128, 128); ckCtx.lineTo(192, 148); ckCtx.stroke();
  ckCtx.fillStyle = '#dc2626';
  ckCtx.beginPath(); ckCtx.arc(128, 128, 7, 0, Math.PI * 2); ckCtx.fill();
  dtClock.update();
  dtClock.hasAlpha = true;
  const clkRim = cyl('nw_staff_clock_rim', 0.35, 0.35, 0.045, -4.30, 2.56, nwBackWallZ - 0.08, chromeMat, false);
  clkRim.rotation.x = Math.PI / 2;
  plane('nw_staff_clock_dial', 0.34, 0.34, -4.30, 2.56, nwBackWallZ - 0.106, 0, makeUnlitSignMat('nw_clock_face', dtClock));

  // 5-Tier Wooden Bookcases Along the North Wall Under the Left Roller Blinds & Split AC (Video 2 00:00–00:03!)
  const bkPalette = [bagBlue, fireRed, goldFoil, plantGreen, wallWhite, cyanSkirt, maroonSkirt, woodDark];
  for (const shX of [-10.45, -8.95, -7.65, -6.35, -5.05]) {
    const shW = 1.22;
    const shH = 1.68;
    const shD = 0.34;
    const shZ = nwBackWallZ - 0.24;
    box(`nw_n_bc_back_${shX}`, shW, shH, 0.02, shX, shH / 2, shZ + shD / 2 - 0.01, woodDark, false);
    box(`nw_n_bc_sideL_${shX}`, 0.03, shH, shD, shX - shW / 2 + 0.015, shH / 2, shZ, woodMed, true);
    box(`nw_n_bc_sideR_${shX}`, 0.03, shH, shD, shX + shW / 2 - 0.015, shH / 2, shZ, woodMed, true);
    [0.14, 0.48, 0.82, 1.16, 1.50, shH - 0.015].forEach((sy, tIdx) => {
      box(`nw_n_bc_sh_${shX}_${tIdx}`, shW - 0.04, 0.025, shD, shX, sy, shZ, woodMed, false);
      if (tIdx < 5) {
        for (let b = 0; b < 11; b++) {
          const bx = shX - shW / 2 + 0.09 + b * 0.098;
          const bH = 0.22 + ((b * 7 + tIdx * 3) % 5) * 0.015;
          const bCol = (shX === -5.05 && tIdx === 2 && b >= 6) ? wallWhite : bkPalette[(b + tIdx * 3 + Math.abs(Math.round(shX))) % bkPalette.length];
          box(`nw_n_bc_bk_${shX}_${tIdx}_${b}`, 0.080, bH, 0.21, bx, sy + bH / 2 + 0.012, shZ - 0.02, bCol, false);
        }
      }
    });
  }
  // Crisp Printed "CREATE / Dewey Decimal" Classification Box Sign on top of rightmost bookcase (Video 2 00:02–00:03 at X = -5.05!)
  const dtDewey = new BABYLON.DynamicTexture('dt_lp_nw_dewey', { width: 256, height: 180 }, scene, false);
  const dwCtx = dtDewey.getContext();
  dwCtx.fillStyle = '#ffffff';
  dwCtx.fillRect(0, 0, 256, 180);
  dwCtx.strokeStyle = '#475569';
  dwCtx.lineWidth = 6;
  dwCtx.strokeRect(6, 6, 244, 168);
  dwCtx.fillStyle = '#0f766e';
  dwCtx.fillRect(16, 16, 224, 46);
  dwCtx.fillStyle = '#ffffff';
  dwCtx.font = '900 28px "Arial Black", Arial, sans-serif';
  dwCtx.textAlign = 'center';
  dwCtx.fillText('CREATE', 128, 49);
  dwCtx.fillStyle = '#1e293b';
  dwCtx.font = 'bold 22px Georgia, serif';
  dwCtx.fillText('Dewey Decimal', 128, 96);
  dwCtx.fillStyle = '#64748b';
  dwCtx.font = 'bold 14px Arial, sans-serif';
  dwCtx.fillText('000 – 999 CLASSIFICATION', 128, 134);
  dtDewey.update();
  box('nw_dewey_sign_box', 0.42, 0.28, 0.05, -5.05, 1.84, nwBackWallZ - 0.24, woodDark, false);
  plane('nw_dewey_sign_face', 0.39, 0.25, -5.05, 1.84, nwBackWallZ - 0.27, 0, makeUnlitSignMat('nw_dewey_s', dtDewey));
  box('nw_dewey_sign_top', 0.46, 0.05, 0.07, -5.05, 1.69, nwBackWallZ - 0.24, woodDark, false);

  // 2 Full-Size North-South Warm-Oak 6-Seat Library Reading Tables (1.24m x 2.46m) with Maroon Monobloc Chairs (Video 2 00:00–00:02!)
  for (const tx of [-9.35, -6.70]) {
    const tz = 26.42;
    const rtW = 1.24;
    const rtL = 2.46;
    const rtH = 0.76;
    box(`nw_rd_tbl_top_${tx}`,    rtW, 0.042, rtL, tx, rtH - 0.021, tz, oakTableMat, true);
    box(`nw_rd_tbl_pan_n_${tx}`,  rtW - 0.08, rtH - 0.042, 0.045, tx, (rtH - 0.042) / 2, tz + rtL / 2 - 0.07, woodMed, true);
    box(`nw_rd_tbl_pan_s_${tx}`,  rtW - 0.08, rtH - 0.042, 0.045, tx, (rtH - 0.042) / 2, tz - rtL / 2 + 0.07, woodMed, true);
    box(`nw_rd_tbl_mod_${tx}`,    0.032, 0.44, rtL - 0.18, tx, rtH - 0.26, tz, woodMed, false);
    for (const czOff of [-0.80, 0, 0.80]) {
      for (const side of [-1, 1]) {
        const chX = tx + side * (rtW / 2 + 0.14);
        const bkX = tx + side * (rtW / 2 + 0.32);
        const cz  = tz + czOff;
        box(`nw_rd_ch_s_${tx}_${czOff}_${side}`, 0.38, 0.035, 0.40, chX, 0.44, cz, maroonSkirt, false);
        box(`nw_rd_ch_b_${tx}_${czOff}_${side}`, 0.03, 0.36, 0.40,  bkX, 0.63, cz, maroonSkirt, false);
        for (const [lx, lz] of [[-0.15, -0.16], [0.15, -0.16], [-0.15, 0.16], [0.15, 0.16]]) {
          box(`nw_rd_ch_lg_${tx}_${czOff}_${side}_${lx}_${lz}`, 0.03, 0.43, 0.03, chX + lx, 0.215, cz + lz, maroonDark, false);
        }
      }
    }
  }

  // Staff Barcode-Scanner Green-Glass Desk (X = -4.42, Z = 27.15) & Blue-Edged Grey PC Desk (X = -3.35, Z = 27.15)
  // Directly in front of the Right Roller Blinds & beneath the Round Wall Clock (Video 2 00:03–00:04 & Video 1 00:09–00:10!)
  box('nw_scanner_desk_body',  0.62, 0.73, 0.96, -4.42, 0.365, 27.15, metalGrey, true);
  box('nw_scanner_desk_glass', 0.66, 0.018, 1.00, -4.42, 0.74, 27.15, greenGlass, false);
  box('nw_scanner_logbook',    0.26, 0.03, 0.34, -4.32, 0.765, 27.05, wallWhite, false);
  box('nw_scanner_base',       0.14, 0.02, 0.14, -4.36, 0.76,  27.38, blackMat, false);
  cyl('nw_scanner_neck',       0.025, 0.025, 0.26, -4.36, 0.89, 27.38, blackMat, false);
  box('nw_scanner_head',       0.10, 0.07, 0.14, -4.32, 1.02,  27.38, blackMat, false);

  const circMeta = {
    type: 'circulation_desk',
    name: 'Circulation & Periodicals Counter',
    prompt: '[E] Borrow Book / Consult Circulation Staff',
    position: new BABYLON.Vector3(-3.35, 1.0, 27.15),
    halfW: 0.66,
    halfD: 0.34,
  };
  const nwPcDesk = box('nw_pc_desk_body', 1.32, 0.73, 0.68, -3.35, 0.365, 27.15, metalGrey, true);
  nwPcDesk.metadata = circMeta;
  const nwPcTop  = box('nw_pc_desk_top',  1.38, 0.035, 0.74, -3.35, 0.745, 27.15, blueEdgeMat, true);
  nwPcTop.metadata = circMeta;
  box('nw_pc_atx_tower', 0.19, 0.42, 0.40, -3.82, 0.97, 27.12, blackMat, false);
  box('nw_pc_atx_bezel', 0.17, 0.39, 0.015, -3.82, 0.97, 26.915, chromeMat, false);
  box('nw_pc_mon_base',  0.20, 0.015, 0.16, -3.18, 0.77, 27.12, blackMat, false);
  box('nw_pc_mon_neck',  0.04, 0.14, 0.03,  -3.18, 0.84, 27.15, blackMat, false);
  box('nw_pc_mon_scr',   0.48, 0.30, 0.03,  -3.18, 0.99, 27.12, blackMat, false);
  const dtPcScr = new BABYLON.DynamicTexture('dt_lp_nw_pc_scr', { width: 256, height: 160 }, scene, false);
  const pcCtx = dtPcScr.getContext();
  pcCtx.fillStyle = '#0f172a';
  pcCtx.fillRect(0, 0, 256, 160);
  pcCtx.fillStyle = '#1d4ed8';
  pcCtx.fillRect(8, 8, 240, 24);
  pcCtx.fillStyle = '#ffffff';
  pcCtx.font = 'bold 12px Arial, sans-serif';
  pcCtx.fillText('UBLiVE OPAC / CIRCULATION', 16, 24);
  pcCtx.fillStyle = '#1e293b';
  pcCtx.fillRect(8, 38, 240, 108);
  pcCtx.fillStyle = '#38bdf8';
  pcCtx.fillRect(18, 50, 220, 14);
  pcCtx.fillStyle = '#cbd5e1';
  pcCtx.fillRect(18, 72, 160, 10);
  pcCtx.fillRect(18, 90, 195, 10);
  pcCtx.fillRect(18, 108, 140, 10);
  dtPcScr.update();
  plane('nw_pc_mon_disp', 0.44, 0.26, -3.18, 0.99, 27.102, 0, makeUnlitSignMat('nw_pc_scr', dtPcScr));
  box('nw_pc_kb',        0.38, 0.015, 0.14, -3.18, 0.77, 26.92, blackMat, false);
  // Draped power/data cable drops & black cylindrical wastebasket under PC desk (Video 2 00:03–00:04!)
  cyl('nw_pc_cable_l',   0.012, 0.012, 0.68, -3.72, 0.38, 27.42, blackMat, false);
  cyl('nw_pc_cable_r',   0.010, 0.010, 0.65, -3.28, 0.36, 27.42, blackMat, false);
  cyl('nw_pc_trash_bin', 0.24, 0.19, 0.32, -2.92, 0.16, 27.15, blackMat, false);
  box('nw_pc_staff_seat', 0.44, 0.045, 0.42, -3.35, 0.46, 27.72, blackMat, false);
  box('nw_pc_staff_back', 0.42, 0.42, 0.04, -3.35, 0.70, 27.91, blackMat, false);
  cyl('nw_pc_staff_stem', 0.05, 0.05, 0.44, -3.35, 0.22, 27.72, chromeMat, false);

  // Wooden Service Table (1.90m x 0.72m), Open Red-Brown Ledger & Maroon Chair directly behind the 3-Bay Mahogany Partition (Z = 25.10, behind Z = 24.65!)
  box('nw_front_counter', 1.90, 0.75, 0.72, -3.75, 0.375, 25.10, woodMed, true);
  box('nw_front_ledger',  0.42, 0.05, 0.32, -4.15, 0.775, 25.04, maroonSkirt, false);
  box('nw_front_l_page',  0.38, 0.01, 0.28, -4.15, 0.805, 25.04, wallWhite, false);
  box('nw_front_chair_s', 0.40, 0.035, 0.38, -3.75, 0.44, 25.66, maroonSkirt, false);
  box('nw_front_chair_b', 0.40, 0.36, 0.03, -3.75, 0.63, 25.83, maroonSkirt, false);

  // Solid Brown Wooden "EXIT" Door with Square Vision Window, Silver Doorknob, Green "EXIT" Sign & Twin Switch Plates (Video 2 00:04 & Video 1 00:10!)
  const exitDoorX = -2.05;
  box('nw_staff_exit_frame', 0.98, 2.18, 0.08, exitDoorX, 1.09, nwBackWallZ - 0.05, woodDark, false);
  box('nw_staff_exit_door',  0.88, 2.12, 0.05, exitDoorX, 1.06, nwBackWallZ - 0.06, woodMed, false);
  box('nw_staff_exit_win',   0.26, 0.32, 0.06, exitDoorX, 1.46, nwBackWallZ - 0.06, glassMat, false);
  const knob = BABYLON.MeshBuilder.CreateSphere('lp_nw_exit_knob', { diameter: 0.055 }, scene);
  knob.parent = root;
  knob.position = new BABYLON.Vector3(exitDoorX - 0.36, 1.02, nwBackWallZ - 0.10);
  knob.material = chromeMat;

  const dtExitDoor = new BABYLON.DynamicTexture('dt_lp_nw_exit_door', { width: 256, height: 110 }, scene, false);
  const edCtx = dtExitDoor.getContext();
  edCtx.fillStyle = '#f8fafc';
  edCtx.fillRect(0, 0, 256, 110);
  edCtx.fillStyle = '#15803d';
  edCtx.fillRect(12, 12, 232, 86);
  edCtx.fillStyle = '#ffffff';
  edCtx.font = '900 54px "Arial Black", Arial, sans-serif';
  edCtx.textAlign = 'center';
  edCtx.textBaseline = 'middle';
  edCtx.fillText('EXIT', 128, 56);
  dtExitDoor.update();
  plane('nw_staff_exit_sign', 0.32, 0.14, exitDoorX, 1.94, nwBackWallZ - 0.09, 0, makeUnlitSignMat('nw_exit_d', dtExitDoor));

  // Two side-by-side beige light switch boxes on the white North wall to the left of the EXIT door (Video 2 00:04!)
  box('nw_exit_sw_1', 0.075, 0.12, 0.025, exitDoorX - 0.68, 1.42, nwBackWallZ - 0.07, wallWhite, false);
  box('nw_exit_sw_2', 0.075, 0.12, 0.025, exitDoorX - 0.56, 1.42, nwBackWallZ - 0.07, wallWhite, false);

  // Ceiling Orbit Fans & Ceiling Dome CCTV Camera inside the North-West Reading Room (Video 2 00:00–00:06!)
  for (const [fx, fz] of [[-7.95, 22.00], [-7.95, 26.20], [-3.85, 26.20]]) {
    cyl(`nw_hall_fan_rod_${fx}_${fz}`,  0.025, 0.025, 0.26, fx, CH - 0.13, fz, wallWhite, false);
    cyl(`nw_hall_fan_cage_${fx}_${fz}`, 0.44, 0.40, 0.14, fx, CH - 0.30, fz, chromeMat, false);
  }
  cyl('nw_cctv_mount', 0.16, 0.18, 0.06, -5.50, CH - 0.03, 25.80, wallWhite, false);
  const nwCctvDome = BABYLON.MeshBuilder.CreateSphere('lp_nw_cctv_lens', { diameter: 0.12 }, scene);
  nwCctvDome.parent = root;
  nwCctvDome.position = new BABYLON.Vector3(-5.50, CH - 0.08, 25.80);
  nwCctvDome.material = blackMat;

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

  // Right (North) Push-Open Aluminum Glass Door Leaf (hinged at North jamb Z = 17.14, swings smoothly when pushed!)
  const leafW = (dSpan - 0.12) / 2; // 0.97 m
  const nHingeZ = dNorthZ - 0.06;   // 17.14
  const nDoorPivot = new BABYLON.TransformNode('push_door_lobby_n', scene);
  nDoorPivot.parent = root;
  nDoorPivot.position = new BABYLON.Vector3(px, 0, nHingeZ);
  const nLeafLocalZ = -leafW / 2;
  box('hall_leaf_n_glass',   0.03, dH - 0.16, leafW - 0.10, 0, dH / 2 + 0.02, nLeafLocalZ, glassMat, false, nDoorPivot);
  box('hall_leaf_n_stile_l', 0.06, dH, 0.055, 0, dH / 2, -0.03,            alumMat, false, nDoorPivot);
  box('hall_leaf_n_stile_r', 0.06, dH, 0.055, 0, dH / 2, -leafW + 0.03,    alumMat, false, nDoorPivot);
  box('hall_leaf_n_rail_t',  0.06, 0.06, leafW, 0, dH - 0.03, nLeafLocalZ, alumMat, false, nDoorPivot);
  box('hall_leaf_n_rail_b',  0.06, 0.11, leafW, 0, 0.055,     nLeafLocalZ, alumMat, false, nDoorPivot);

  // Curved semicircular stainless-steel C-pull handle on North leaf
  const hTorus = BABYLON.MeshBuilder.CreateTorus('lp_hall_door_handle', {
    diameter: 0.22, thickness: 0.018, tessellation: 24,
  }, scene);
  hTorus.parent = nDoorPivot;
  hTorus.position = new BABYLON.Vector3(0, 1.08, -leafW + 0.09);
  hTorus.rotation.z = Math.PI / 2;
  hTorus.material = chromeMat;

  // "SCAN ME" QR Code Poster on the North Aluminum Glass Door Leaf (moves cleanly with door!)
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
  plane('hall_door_scan_poster', 0.24, 0.32, -0.022, 1.38, nLeafLocalZ, Math.PI / 2, makeUnlitSignMat('scan_door', dtScanDoor), nDoorPivot);
  box('hall_door_scan_back', 0.004, 0.32, 0.24, 0.018, 1.38, nLeafLocalZ, wallWhite, false, nDoorPivot);

  registerPushDoor(scene, {
    id: 'lobby_hall_north_leaf',
    pivot: nDoorPivot,
    floor: 0,
    centerX: px,
    centerZ: nHingeZ - leafW / 2,
    normalX: 1,
    normalZ: 0,
    halfSpan: leafW / 2,
    closedAngle: 0,
    pushPositiveAngle: -1.42, // pushing East (+X) swings local -Z leaf East (+X)
    pushNegativeAngle:  1.42, // pushing West (-X) swings local -Z leaf West (-X)
  });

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
  idNode.position = new BABYLON.Vector3(-10.08, 0, 18.30);
  idNode.rotation.y = -0.18; // Slightly angled facing the entrance & study hall as in 00:02-00:04!

  const idD = 0.80; // depth along X
  const idL = 1.48; // main rectangular length along Z (1.88m total sweep with curved overhang)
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

  // (b) White Structural Column & Slanted-Top Dictionary Stand (X = -3.45, Z = 18.85)
  // Aligned cleanly on Z = 18.85 with Column 2 & Technical Room SW corner (media_1794980106290_21286063.png & groundfloor.png!)
  // Leaves the entire Southern & Western promenade (Z = 15.65 -> 18.50) completely spacious and unobstructed!
  const cPilX = -3.45;
  const cPilZ = 18.85;
  box('in_hall_pillar',       0.38, CH, 0.38, cPilX, CH / 2, cPilZ, wallWhite, true);
  box('in_hall_pillar_crown', 0.44, 0.10, 0.44, cPilX, CH - 0.05, cPilZ, woodTrim, false);
  box('in_hall_pillar_base',  0.42, 0.08, 0.42, cPilX, 0.04, cPilZ, woodTrim, false);

  // Slanted-Top Dictionary / Reference Stand against West face of column (X = -3.83, Z = 18.85)
  const lbcX = cPilX - 0.38; // -3.83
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

  // (c) Main Study Hall Structural White Columns (matching media_1794980106290_21286063.png & Video 1 00:12!)
  // Column 2 (South-Center, X = +1.45, Z = 18.85) with red/white "OBSERVE SILENCE" plaque
  const sCol2X = 1.45;
  box('in_hall_pillar_2',       0.38, CH, 0.38, sCol2X, CH / 2, cPilZ, wallWhite, true);
  box('in_hall_pillar_2_crown', 0.44, 0.10, 0.44, sCol2X, CH - 0.05, cPilZ, woodTrim, false);
  box('in_hall_pillar_2_base',  0.42, 0.08, 0.42, sCol2X, 0.04, cPilZ, woodTrim, false);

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
  plane('in_hall_pil2_plaque', 0.26, 0.16, sCol2X - 0.195, 1.62, cPilZ, Math.PI / 2, makeUnlitSignMat('hall_obs', dtHallObs));

  // Column 3 (North-Center, X = +1.45, Z = 24.55 — rising cleanly between Study Carrel 1 & Carrels 2–4 in Video 1 00:12!)
  const nColX = 1.45;
  const nColZ = 24.55;
  box('in_hall_pillar_3',       0.38, CH, 0.38, nColX, CH / 2, nColZ, wallWhite, true);
  box('in_hall_pillar_3_crown', 0.44, 0.10, 0.44, nColX, CH - 0.05, nColZ, woodTrim, false);
  box('in_hall_pillar_3_base',  0.42, 0.08, 0.42, nColX, 0.04, nColZ, woodTrim, false);
  const dtCol3Notice = new BABYLON.DynamicTexture('dt_lp_col3_notice', { width: 256, height: 160 }, scene, false);
  const c3Ctx = dtCol3Notice.getContext();
  c3Ctx.fillStyle = '#ffffff'; c3Ctx.fillRect(0, 0, 256, 160);
  c3Ctx.strokeStyle = '#1d4ed8'; c3Ctx.lineWidth = 8; c3Ctx.strokeRect(6, 6, 244, 148);
  c3Ctx.fillStyle = '#1d4ed8'; c3Ctx.fillRect(14, 14, 228, 42);
  c3Ctx.fillStyle = '#ffffff'; c3Ctx.font = 'bold 24px Arial, sans-serif'; c3Ctx.textAlign = 'center';
  c3Ctx.fillText('SILENCE ZONE', 128, 43);
  c3Ctx.fillStyle = '#1e293b'; c3Ctx.font = 'bold 17px Arial, sans-serif';
  c3Ctx.fillText('Keep Voices Low in the', 128, 92);
  c3Ctx.fillText('Study Carrels & Stacks', 128, 122);
  dtCol3Notice.update();
  plane('in_hall_pil3_notice', 0.26, 0.16, nColX, 1.58, nColZ - 0.195, 0, makeUnlitSignMat('col3_notice', dtCol3Notice));

  // (d) Row of Contoured Warm-Brown Wooden Study Carrels (Cubicles) along Z = 24.15 (Video 1 00:12 & media_1794980106290_21286063.png!)
  const buildStudyCarrel = (idx, cx, cz, cW = 0.84) => {
    const cD = 0.72;
    const lowH = 0.74;
    const upH  = 0.58;
    const upD  = 0.48;
    const upZ  = cz + (cD - upD) / 2;
    // Stepped contoured mahogany side partitions (full depth below desk, recessed privacy wings above!)
    box(`carrel_side_wl_${idx}`, 0.032, lowH, cD,  cx - cW / 2, lowH / 2, cz, woodMed, true);
    box(`carrel_side_el_${idx}`, 0.032, lowH, cD,  cx + cW / 2, lowH / 2, cz, woodMed, true);
    box(`carrel_side_wu_${idx}`, 0.032, upH,  upD, cx - cW / 2, lowH + upH / 2, upZ, woodMed, true);
    box(`carrel_side_eu_${idx}`, 0.032, upH,  upD, cx + cW / 2, lowH + upH / 2, upZ, woodMed, true);
    box(`carrel_back_${idx}`,   cW, lowH + upH, 0.032, cx, (lowH + upH) / 2, cz + cD / 2, woodMed, true);
    box(`carrel_desk_${idx}`,   cW - 0.03, 0.035, cD - 0.06, cx, 0.74, cz + 0.01, woodDark, false);
    box(`carrel_shelf_${idx}`,  cW - 0.03, 0.025, 0.24, cx, 1.08, cz + cD / 2 - 0.13, woodMed, false);
    // Dark tubular-frame cushioned study chair tucked neatly at the carrel
    const chZ = cz - 0.22;
    box(`carrel_ch_seat_${idx}`, 0.42, 0.04, 0.40, cx, 0.45, chZ, blackMat, false);
    box(`carrel_ch_back_${idx}`, 0.40, 0.30, 0.04, cx, 0.66, chZ - 0.18, blackMat, false);
    for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
      cyl(`carrel_ch_leg_${idx}_${lx}_${lz}`, 0.022, 0.022, 0.44, cx + lx, 0.22, chZ + lz, chromeMat, false);
    }
  };
  // Carrel 0 sits cleanly in front (South) of yp_east2 Bay 2 & West of Column 3 (X = +1.26); Carrels 1-3 sit East of Column 3 in front of yp_east_long
  [
    { x: 0.80, w: 0.82 },
    { x: 2.08, w: 0.84 },
    { x: 2.94, w: 0.84 },
    { x: 3.80, w: 0.84 },
  ].forEach((c, idx) => {
    buildStudyCarrel(idx, c.x, 24.15, c.w);
  });

  // (e) Floor-Standing White Tower Air Conditioner outside Technical Room NW Corner (X = 7.15, Z = 24.22 — cleanly South of Z = 24.65 partition!)
  box('tr_tower_ac_body',   0.54, 1.92, 0.42, 7.15, 0.96, 24.22, wallWhite, true);
  box('tr_tower_ac_grille', 0.46, 0.28, 0.02, 7.15 - 0.275, 1.62, 24.22, blackMat, false);
  box('tr_tower_ac_vent',   0.46, 0.12, 0.02, 7.15 - 0.275, 0.24, 24.22, darkGreyMat, false);

  // (f) Hanging "GRADUATE STUDIES" Ceiling Sign Centered Directly Over the Open Aisle (X = -1.225, Z = 24.65, Y = 2.66m!)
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
  const gsX = -1.225;
  const gsZ = 24.65;
  box('grad_hang_board', 0.56, 0.15, 0.02, gsX, 2.66, gsZ, wallWhite, false);
  plane('grad_hang_face_s', 0.54, 0.13, gsX, 2.66, gsZ - 0.012, 0, gradSignMat);
  plane('grad_hang_face_n', 0.54, 0.13, gsX, 2.66, gsZ + 0.012, Math.PI, gradSignMat);
  const gWire1 = cyl('grad_wire_1', 0.005, 0.005, 0.52, gsX - 0.18, 2.92, gsZ, chromeMat, false);
  gWire1.rotation.z = 0.22;
  const gWire2 = cyl('grad_wire_2', 0.005, 0.005, 0.52, gsX + 0.18, 2.92, gsZ, chromeMat, false);
  gWire2.rotation.z = -0.22;

  // (g) Grey Slotted-Steel Book Stacks inside Graduate Studies Area with Individual Multi-Spine Textured Volumes (Video 2 00:05–00:07 & Video 1 00:10–00:12!)
  const makeStackSpinesMat = (seed) => {
    const dt = new BABYLON.DynamicTexture(`dt_lp_grad_sp_${seed}`, { width: 512, height: 128 }, scene, false);
    const ctx = dt.getContext();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 128);
    const spinePal = ['#f1f5f9', '#e2e8f0', '#7f1d1d', '#1e3a8a', '#334155', '#065f46', '#78350f', '#cbd5e1', '#991b1b', '#0f172a', '#d6d3d1', '#3f6212'];
    let x = 2;
    let i = 0;
    while (x < 508) {
      const bw = 16 + ((seed * 7 + i * 11) % 14);
      const bh = 98 + ((seed * 5 + i * 13) % 28);
      const col = spinePal[(seed * 3 + i * 5) % spinePal.length];
      ctx.fillStyle = col;
      ctx.fillRect(x, 128 - bh, Math.min(bw - 2, 510 - x), bh);
      // Spine shadow & crisp white library call-number sticker near base
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + bw - 3, 128 - bh, 2, bh);
      if (bw >= 18) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 3, 102, bw - 8, 16);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x + 5, 108, Math.max(4, bw - 12), 2);
      }
      x += bw;
      i++;
    }
    dt.update();
    const m = new BABYLON.StandardMaterial(`mat_lp_grad_sp_${seed}`, scene);
    m.diffuseTexture = dt;
    m.emissiveColor = new BABYLON.Color3(0.22, 0.22, 0.22);
    m.specularColor = new BABYLON.Color3(0.15, 0.15, 0.15);
    return m;
  };
  const gradSpineMats = [0, 1, 2, 3, 4].map(makeStackSpinesMat);

  const dtGradTag = new BABYLON.DynamicTexture('dt_lp_grad_tag', { width: 256, height: 64 }, scene, false);
  const gtCtx = dtGradTag.getContext();
  gtCtx.fillStyle = '#ffffff'; gtCtx.fillRect(0, 0, 256, 64);
  gtCtx.strokeStyle = '#991b1b'; gtCtx.lineWidth = 5; gtCtx.strokeRect(4, 4, 248, 56);
  gtCtx.fillStyle = '#991b1b'; gtCtx.font = '900 22px Arial, sans-serif'; gtCtx.textAlign = 'center';
  gtCtx.fillText('GRADUATE STUDIES', 128, 40);
  dtGradTag.update();
  const gradTagMat = makeUnlitSignMat('grad_tag_top', dtGradTag);

  for (let rIdx = 0; rIdx < 4; rIdx++) {
    const gx = [-0.55, 0.95, 2.45, 3.95][rIdx];
    const stLen = 2.56;
    const stZ   = 26.95;
    const stH   = 2.18;
    const stD   = 0.50;
    // 6 Slotted-angle vertical uprights (2 South, 2 Mid, 2 North) + top structural tie channel
    for (const pz of [stZ - stLen / 2, stZ, stZ + stLen / 2]) {
      box(`grad_stack_pl_${rIdx}_${pz}`, 0.04, stH, 0.04, gx - stD / 2, stH / 2, pz, metalGrey, true);
      box(`grad_stack_pr_${rIdx}_${pz}`, 0.04, stH, 0.04, gx + stD / 2, stH / 2, pz, metalGrey, true);
    }
    box(`grad_stack_top_bar_${rIdx}`, 0.05, 0.045, stLen + 0.04, gx, stH + 0.01, stZ, metalGrey, false);
    // White Category Placard on top of South end of slotted-steel stack (Video 2 00:05–00:06)
    box(`grad_stack_card_${rIdx}`, 0.34, 0.09, 0.02, gx, stH + 0.05, stZ - stLen / 2 + 0.02, wallWhite, false);
    plane(`grad_stack_card_f_${rIdx}`, 0.32, 0.08, gx, stH + 0.05, stZ - stLen / 2 + 0.008, 0, gradTagMat);

    [0.18, 0.58, 0.98, 1.38, 1.78, 2.14].forEach((sy, sIdx) => {
      box(`grad_stack_sh_${rIdx}_${sIdx}`, stD, 0.024, stLen, gx, sy, stZ, metalGrey, false);
      if (sIdx < 5) {
        // 4 Distinct varied-height book clusters per tier (leaving small real air gaps & call-number spines!)
        for (let cl = 0; cl < 4; cl++) {
          const clZ = stZ - 0.94 + cl * 0.62;
          const clH = 0.25 + ((rIdx + sIdx + cl) % 3) * 0.022;
          const clL = 0.52 + ((cl + sIdx) % 2) * 0.05;
          const clD = stD - 0.08;
          const sMat = gradSpineMats[(rIdx + sIdx + cl) % gradSpineMats.length];
          box(`grad_bk_core_${rIdx}_${sIdx}_${cl}`, clD, clH, clL, gx, sy + clH / 2 + 0.012, clZ, darkGreyMat, false);
          plane(`grad_bk_w_${rIdx}_${sIdx}_${cl}`, clL, clH, gx - clD / 2 - 0.002, sy + clH / 2 + 0.012, clZ, Math.PI / 2, sMat);
          plane(`grad_bk_e_${rIdx}_${sIdx}_${cl}`, clL, clH, gx + clD / 2 + 0.002, sy + clH / 2 + 0.012, clZ, -Math.PI / 2, sMat);
        }
      }
    });
  }

  // Graduate Studies North Wall Whiteboard (Video 2 00:05) + Small East Wooden Book Stand (Video 2 00:07) + East Wall Dome CCTV
  box('nw_grad_wb_frame', 1.66, 1.04, 0.035, 1.15, 1.56, nwBackWallZ - 0.075, alumMat, false);
  box('nw_grad_wb_surf',  1.58, 0.96, 0.015, 1.15, 1.56, nwBackWallZ - 0.09,  wallWhite, false);
  box('nw_grad_wb_tray',  0.64, 0.025, 0.06, 1.15, 1.06, nwBackWallZ - 0.11,  alumMat, false);
  box('gs_east_stand_top', 0.48, 0.03, 0.62, 6.95, 0.88, 27.15, woodMed, true);
  box('gs_east_stand_bdy', 0.44, 0.86, 0.56, 6.95, 0.43, 27.15, woodDark, false);
  box('gs_east_stand_bk',  0.26, 0.05, 0.36, 6.95, 0.91, 27.15, maroonSkirt, false);
  cyl('tr_corner_cctv_m', 0.16, 0.18, 0.06, 7.20, CH - 0.03, 24.55, wallWhite, false);
  const trCctvDome = BABYLON.MeshBuilder.CreateSphere('lp_tr_cctv_lens', { diameter: 0.12 }, scene);
  trCctvDome.parent = root;
  trCctvDome.position = new BABYLON.Vector3(7.20, CH - 0.08, 24.55);
  trCctvDome.material = blackMat;

  // (h) Main Study Hall Ceiling Grid of Wood-Framed Fluorescent Troffers & Orbit Fans (media_1794980106290_21286063.png top!)
  const hallTrofferGlow = mat('hall_trof_glow', 0.98, 0.99, 1.0, { emi: [0.90, 0.92, 0.96] });
  for (const hx of [-5.20, -2.10, 1.00, 4.10]) {
    for (const hz of [17.20, 20.50, 23.80]) {
      box(`hall_trof_fr_${hx}_${hz}`, 1.24, 0.04, 0.36, hx, CH - 0.02, hz, woodTrim, false);
      box(`hall_trof_lt_${hx}_${hz}`, 1.16, 0.02, 0.28, hx, CH - 0.035, hz, hallTrofferGlow, false);
    }
  }
  for (const [fx, fz] of [[-2.10, 18.85], [-2.10, 22.15], [1.00, 18.85], [1.00, 22.15], [4.10, 18.85], [4.10, 22.15]]) {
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
    position: new BABYLON.Vector3(ocX, 1.0, ocMidZ),
    halfW: ocD / 2,
    halfD: ocLen / 2,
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
    const stationMeta = {
      ...opacMeta,
      position: new BABYLON.Vector3(ocX, 1.0, bayZ),
      halfW: ocD / 2,
      halfD: 0.34,
    };
    // Monitor stand & bezel on countertop
    box(`opac_mon_base_${idx}`, 0.16, 0.015, 0.20, ocX + 0.04, ocH + 0.008, bayZ, blackMat, false);
    box(`opac_mon_neck_${idx}`, 0.03, 0.12, 0.05,  ocX + 0.06, ocH + 0.06,  bayZ, blackMat, false);
    const mon = box(`opac_mon_panel_${idx}`, 0.035, 0.30, 0.46, ocX + 0.02, ocH + 0.24, bayZ, blackMat, true);
    mon.metadata = stationMeta;
    mon.isPickable = true;

    if (isScreenOn) {
      const scr = plane(`opac_mon_scr_${idx}`, 0.42, 0.26, ocX + 0.001, ocH + 0.24, bayZ, Math.PI / 2, opacScreen1Mat);
      scr.metadata = stationMeta;
      scr.isPickable = true;
    } else {
      const scrOff = plane(`opac_mon_scr_${idx}`, 0.42, 0.26, ocX + 0.001, ocH + 0.24, bayZ, Math.PI / 2, darkGreyMat);
      scrOff.metadata = stationMeta;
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
 * Authentic 1.62m-high Windowed Mahogany Half-Height Partition along Z = 24.65
 * (Video 1 00:05–00:12 & Video 2 00:00–00:07):
 *   1. West Segment (X = -11.33 -> -5.55): Behind the SDG, ASEAN Link & GAD display tables.
 *   2. Center 3-Bay Segment East of Fire Extinguisher Column (X = -5.11 -> -1.75):
 *      3 wide recessed-panel mahogany wainscot bays + 3 upper framed glass bays + "SCAN ME" QR poster on Bay 3.
 *   3. Genuine 1.05m Open Walkable Aisle (X = -1.75 -> -0.70) under "GRADUATE STUDIES" hanging sign.
 *   4. East 2-Bay Mahogany-and-Glass Partition (X = -0.70 -> +1.26, flush to Column 3 West face):
 *      2 recessed-panel mahogany wainscot bays + 2 upper framed glass bays + two-tier wooden drop-box shelf on West post + QR poster on Bay 1.
 *   5. Far-East 6-Bay Mahogany-and-Glass Continuation (X = +1.64 -> +7.48, Column 3 East face to Technical Room solid wall):
 *      Continues the 1.62m windowed mahogany wall behind Study Carrels 1-3 all the way past X = 7.08 to X = 7.48.
 */
export function buildYellowPartition(scene, parent) {
  const woodH  = 0.94;
  const glassH = 0.68;
  const totH   = woodH + glassH; // 1.62 m (authentic eye-level windowed partition height in Video 1 00:08–00:12!)
  const z      = 24.65;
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

    // Vertical posts & recessed lower wainscot panel frames per bay (visible in Video 1 00:09–00:12!)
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

  // 2. Center 3-Bay Segment East of the X = -5.33 Fire Extinguisher Column (X = -5.11 -> -1.75, extending toward -2,26 & EXIT door in Video 1 00:09–00:11!)
  buildWindowedMahoganySegment('yp_mid3', -5.11, -1.75, 3);

  // White & Orange-Header "SCAN ME" QR Poster on Bay 3 of the 3-Bay Partition (Video 1 00:10–00:11!)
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
  qr1.position = new BABYLON.Vector3(-2.31, woodH + glassH * 0.52, z - 0.015);
  qr1.material = qrPosterMat;

  // 3. East 2-Bay Mahogany-and-Glass Partition East of the 1.05m Open Aisle (X = -0.70 -> +1.26, flush to Column 3 West face!)
  buildWindowedMahoganySegment('yp_east2', -0.70, 1.26, 2);

  // Two-Tier Warm-Wood Side Return Shelf & White Slotted Drop/Card Box on West Post of 2-Bay Partition (X = -0.82, Video 1 00:11–00:12!)
  box('yp_east2_side_top',   0.22, 0.03, 0.36, -0.82, woodH - 0.02, z - 0.14, woodMat, true);
  box('yp_east2_side_low',   0.20, 0.025, 0.32, -0.82, woodH * 0.52, z - 0.14, woodMat, false);
  box('yp_east2_side_wing',  0.03, woodH * 0.62, 0.36, -0.92, woodH * 0.68, z - 0.14, woodMat, false);
  box('yp_east2_card_box',   0.16, 0.13, 0.24, -0.82, woodH + 0.06, z - 0.14, whiteMat, false);

  // Yellow-Header "SCAN ME" QR Poster on Left Glass Bay of the 2-Bay Partition (Bay 1: -0.70 -> +0.28, clear of Carrel 0!)
  const qr2 = BABYLON.MeshBuilder.CreatePlane('yp_east2_qr_poster', { width: 0.24, height: 0.32 }, scene);
  qr2.parent = parent;
  qr2.position = new BABYLON.Vector3(-0.21, woodH + glassH * 0.52, z - 0.015);
  qr2.material = qrPosterMat;

  // 4. Far-East 6-Bay Mahogany-and-Glass Continuation from Column 3 East face (X = +1.64) all the way to Technical Room Wall (X = +7.48, covering X = 7.08!)
  buildWindowedMahoganySegment('yp_east_long', 1.64, 7.48, 6);
}
