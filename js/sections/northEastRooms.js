/**
 * northEastRooms.js — Two north-east rooms + small SE corner room.
 * Derived from GF WIRE.png: 10.11 m from north, rooms split 5.96 | 4.51,
 * with a 3.44 m deep corner room below the right room.
 *
 * Corridor South of Technical Room (Z = 15.46 -> 18.90, X = 7.57 -> 13.53):
 *   Replicates media_1794997998598_58530689.mp4 (00:00-00:04):
 *     - Cream/beige ceramic tiled corridor floor transitioning East of X = 7.57 pillar
 *     - 3-tier open dark-mahogany low bookcase stocked with books flush against Z_NE_S
 *     - Beige 4-drawer lateral steel filing cabinet + classroom terrestrial globe
 *     - Corridor fluorescent ceiling troffer & circular downlight
 *     - East corridor partition (X = 13.53, Z = 15.46 -> 18.90) with mahogany/glass
 *       storefront bays, white structural corner column at Z = 15.46, and open North doorway
 *     - Brightly lit East alcove interior visible through the open doorway & glass panes
 *
 * ne_w_wall is split at z=24.21:
 *   z=24.21 to 29.01  solid wall
 *   z=18.90 to 24.21  glass with wood frame (1 m mullion spacing)
 */

import { BW, CH, V1X, Z_N_WALL, Z_NWR_S } from '../layout/anchors.js';
import { C, mkMat, hWall, vWall, buildGlassPanel } from '../layout/walls.js';
import { buildTechnicalRoom } from './technicalRoom.js?v=12.52';

const X_E_WALL = BW / 2;            //  17.33
const X_NE_W   = V1X;               //   7.57  west edge of NE zone
const X_NE_DIV = V1X + 5.96;        //  13.53  divider: room 1 | room 2
const Z_NE_S   = Z_N_WALL - 10.11;  //  18.90  south face of NE rooms
const Z_SE_S   = Z_NE_S  - 3.44;    //  15.46  south face of small SE corner room
const Z_SPLIT  = Z_NWR_S;           //  24.21  solid / glass split

export function buildNorthEastRooms(scene, parent) {
  const wallMat = mkMat(scene, C.wall, 'ne_rooms');

  // Solid wall from north wall down to split point
  vWall(scene, parent, 'ne_w_wall_solid', X_NE_W, Z_SPLIT, Z_N_WALL, wallMat);

  // Technical Room (formerly NE Room 1): storefront, door with sign, interior & furniture
  buildTechnicalRoom(scene, parent);

  // Remaining perimeter walls for Room 2 (Batangas Heritage Center: open 1.35m center glass doorway at X = 14.80..16.15!)
  buildGlassPanel(scene, parent, 'ne_s_wall_w', X_NE_DIV, Z_NE_S, 14.80, Z_NE_S);
  buildGlassPanel(scene, parent, 'ne_s_wall_e', 16.15,    Z_NE_S, X_E_WALL, Z_NE_S);
  vWall(scene, parent, 'ne_div',    X_NE_DIV, Z_NE_S,   Z_N_WALL, wallMat);

  // ── Corridor & East Storefront Details (media_1794997998598_58530689.mp4 00:00-00:04) ──
  const corrRoot = new BABYLON.TransformNode('ne_corridor_root', scene);
  corrRoot.parent = parent;

  const mkPMat = (name, r, g, b, { spec = 0.08, power = 20, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_necorr_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  const cBox = (name, w, h, d, x, y, z, mat, coll = false, par = corrRoot) => {
    const m = BABYLON.MeshBuilder.CreateBox('nec_' + name, { width: w, height: h, depth: d }, scene);
    m.parent = par;
    m.position = new BABYLON.Vector3(x, y, z);
    m.material = mat;
    m.checkCollisions = coll;
    m.receiveShadows = true;
    return m;
  };

  const woodMat     = mkPMat('wood',      0.48, 0.24, 0.13, { spec: 0.24, power: 40 });
  const woodDarkMat = mkPMat('wood_dark', 0.34, 0.16, 0.08, { spec: 0.18, power: 32 });
  const glassMat    = mkPMat('glass',     0.88, 0.93, 0.97, { spec: 0.90, power: 96, alpha: 0.15 });
  const plasterMat  = mkPMat('plaster',   0.95, 0.95, 0.93, { emi: [0.18, 0.18, 0.17] });
  const creamCabMat = mkPMat('cream_cab', 0.85, 0.81, 0.72, { spec: 0.26, power: 32, emi: [0.06, 0.06, 0.05] });
  const metalPull   = mkPMat('pull',      0.46, 0.48, 0.50, { spec: 0.55, power: 40 });
  const silverMat   = mkPMat('silver',    0.80, 0.82, 0.86, { spec: 0.85, power: 64 });
  const lightMat    = mkPMat('light',     1.00, 0.99, 0.95, { emi: [0.96, 0.96, 0.92] });
  const deskWoodMat = mkPMat('desk_wood', 0.54, 0.28, 0.14, { spec: 0.28, power: 36 });
  const darkSeatMat = mkPMat('seat',      0.14, 0.15, 0.17, { spec: 0.22, power: 24 });

  // 1. Cream/Beige Ceramic Tiled Corridor Floor (transitions cleanly at X = 7.50)
  const tileW = 9.74, tileD = 3.38; // X = 7.50 -> 17.24, Z = 15.48 -> 18.86
  const dtTile = new BABYLON.DynamicTexture('dt_nec_cream_tile', { width: 512, height: 256 }, scene, true);
  const tCtx = dtTile.getContext();
  tCtx.fillStyle = '#e7ddc9';
  tCtx.fillRect(0, 0, 512, 256);
  const cols = 16, rows = 8;
  const cw = 512 / cols, ch = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = ((r * 7 + c * 13) % 5) * 3 - 6;
      tCtx.fillStyle = `rgb(${232 + shade}, ${222 + shade}, ${201 + shade})`;
      tCtx.fillRect(c * cw + 1, r * ch + 1, cw - 2, ch - 2);
    }
  }
  tCtx.strokeStyle = '#bfb199';
  tCtx.lineWidth = 2;
  for (let c = 0; c <= cols; c++) {
    tCtx.beginPath(); tCtx.moveTo(c * cw, 0); tCtx.lineTo(c * cw, 256); tCtx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    tCtx.beginPath(); tCtx.moveTo(0, r * ch); tCtx.lineTo(512, r * ch); tCtx.stroke();
  }
  dtTile.update();

  const tileMat = new BABYLON.StandardMaterial('mat_nec_cream_tile', scene);
  tileMat.diffuseTexture = dtTile;
  tileMat.diffuseColor   = new BABYLON.Color3(0.95, 0.94, 0.92);
  tileMat.emissiveColor  = new BABYLON.Color3(0.26, 0.25, 0.23);
  tileMat.specularColor  = new BABYLON.Color3(0.16, 0.15, 0.14);
  tileMat.specularPower  = 24;
  tileMat.maxSimultaneousLights = 4;

  const tileRunner = BABYLON.MeshBuilder.CreateBox('nec_cream_floor', {
    width: tileW, height: 0.004, depth: tileD,
  }, scene);
  tileRunner.parent = corrRoot;
  tileRunner.position = new BABYLON.Vector3(7.50 + tileW / 2, 0.002, 15.48 + tileD / 2);
  tileRunner.material = tileMat;
  tileRunner.checkCollisions = false;
  tileRunner.receiveShadows = true;

  // 2. 3-Tier Open Dark-Mahogany Low Bookcase against Technical Room South Wall (X = 7.86 -> 9.81, Z = 18.63)
  const bcX = 8.835, bcZ = 18.63, bcW = 1.95, bcH = 1.02, bcD = 0.36;
  const bcNode = new BABYLON.TransformNode('nec_south_bookcase', scene);
  bcNode.parent = corrRoot;
  bcNode.position.set(bcX, 0, bcZ);

  // Invisible collision proxy for crisp hull without per-book collision overhead
  cBox('bc_coll', bcW, bcH, bcD, 0, bcH / 2, 0, woodMat, true, bcNode).isVisible = false;
  // Carcase: sides, back, top, bottom deck, toe-kick, and 2 internal vertical bay dividers
  cBox('bc_back', bcW - 0.04, bcH - 0.04, 0.02, 0, bcH / 2, bcD / 2 - 0.01, woodDarkMat, false, bcNode);
  cBox('bc_top',  bcW + 0.02, 0.03, bcD + 0.02, 0, bcH - 0.015, 0, woodMat, false, bcNode);
  cBox('bc_bot',  bcW - 0.02, 0.028, bcD, 0, 0.09, 0, woodMat, false, bcNode);
  cBox('bc_kick', bcW - 0.06, 0.075, bcD - 0.04, 0, 0.0375, 0.01, woodDarkMat, false, bcNode);
  [-bcW / 2 + 0.015, -bcW / 6, bcW / 6, bcW / 2 - 0.015].forEach((sx, i) => {
    cBox('bc_upright_' + i, 0.03, bcH - 0.03, bcD, sx, bcH / 2 - 0.01, 0, woodMat, false, bcNode);
  });
  [0.39, 0.695].forEach((sy, i) => {
    cBox('bc_shelf_' + i, bcW - 0.04, 0.024, bcD - 0.02, 0, sy, -0.005, woodMat, false, bcNode);
  });

  // Colorful stocked books across the 3 compartments x 3 shelf levels
  const bookPalette = [
    mkPMat('bk_navy',  0.14, 0.24, 0.44),
    mkPMat('bk_red',   0.64, 0.14, 0.14),
    mkPMat('bk_green', 0.15, 0.36, 0.22),
    mkPMat('bk_cream', 0.88, 0.84, 0.74),
    mkPMat('bk_ochre', 0.78, 0.56, 0.18),
    mkPMat('bk_mar',   0.46, 0.10, 0.15),
    mkPMat('bk_blk',   0.12, 0.12, 0.14),
    mkPMat('bk_blue',  0.22, 0.44, 0.70),
  ];
  const bayCenters = [-bcW / 3, 0, bcW / 3];
  const shelfTopYs = [0.104, 0.402, 0.707];
  const bayFills = [
    [5, 8, 9],   // Bottom shelf: lighter volumes
    [10, 3, 7],  // Middle shelf: left stack + open center + right cluster
    [8, 9, 10],  // Top shelf: densely stocked
  ];
  shelfTopYs.forEach((sy, sIdx) => {
    bayCenters.forEach((cx, cIdx) => {
      const nBooks = bayFills[sIdx][cIdx];
      let curX = cx - 0.26;
      for (let b = 0; b < nBooks; b++) {
        const bt = 0.032 + ((b * 3 + cIdx) % 3) * 0.009;
        const bh = 0.21 + ((b * 5 + sIdx * 2) % 4) * 0.016;
        const bd = 0.21 + ((b + cIdx) % 2) * 0.03;
        const bMat = bookPalette[(b * 3 + sIdx * 2 + cIdx) % bookPalette.length];
        cBox(`bk_${sIdx}_${cIdx}_${b}`, bt, bh, bd, curX + bt / 2, sy + bh / 2, 0.02, bMat, false, bcNode);
        curX += bt + 0.004;
      }
    });
  });

  // Small red/white label badge centered on bookcase upper front lip (00:00)
  const labelRedMat = mkPMat('bc_red_lbl', 0.72, 0.14, 0.16);
  cBox('bc_front_badge', 0.34, 0.036, 0.012, 0, bcH - 0.015, -bcD / 2 - 0.012, labelRedMat, false, bcNode);
  cBox('bc_front_txt',   0.28, 0.018, 0.014, 0, bcH - 0.015, -bcD / 2 - 0.013, plasterMat, false, bcNode);

  // 3. Pair of Beige/Cream 4-Drawer Vertical Steel Filing Cabinets Side-by-Side (X = 9.95..10.97, Z = 18.54)
  const fcUnitW = 0.49, fcGap = 0.04, fcH = 1.33, fcD = 0.52;
  const fcW = fcUnitW * 2 + fcGap; // 1.02
  const fcNode = new BABYLON.TransformNode('nec_filing_cabinet', scene);
  fcNode.parent = corrRoot;
  fcNode.position.set(10.37, 0, 18.54);

  cBox('fc_coll', fcW, fcH, fcD, 0, fcH / 2, 0, creamCabMat, true, fcNode).isVisible = false;
  [-0.255, 0.255].forEach((ux, uIdx) => {
    cBox(`fc_unit_${uIdx}`, fcUnitW, fcH, fcD, ux, fcH / 2, 0, creamCabMat, false, fcNode);
    cBox(`fc_kick_${uIdx}`, fcUnitW - 0.03, 0.06, fcD - 0.02, ux, 0.03, 0.005, metalPull, false, fcNode);
    [0.21, 0.52, 0.83, 1.14].forEach((dy, dIdx) => {
      cBox(`fc_drawer_${uIdx}_${dIdx}`, fcUnitW - 0.05, 0.285, 0.025, ux, dy, -fcD / 2 - 0.008, creamCabMat, false, fcNode);
      cBox(`fc_handle_${uIdx}_${dIdx}`, 0.14, 0.024, 0.016, ux, dy + 0.055, -fcD / 2 - 0.022, metalPull, false, fcNode);
      cBox(`fc_card_${uIdx}_${dIdx}`,   0.08, 0.04, 0.012, ux - 0.11, dy + 0.055, -fcD / 2 - 0.020, plasterMat, false, fcNode);
    });
  });

  // Two Terrestrial Classroom Globes (Blue on left cabinet, Green/Antique on right cabinet — 00:01-00:02)
  const makeGlobe = (tag, gxOffset, seaHex, landHex, tilt) => {
    const globeNode = new BABYLON.TransformNode('nec_' + tag, scene);
    globeNode.parent = fcNode;
    globeNode.position.set(gxOffset, fcH, -0.02);

    const gBase = BABYLON.MeshBuilder.CreateCylinder(`nec_${tag}_base`, {
      diameterTop: 0.14, diameterBottom: 0.20, height: 0.025, tessellation: 18,
    }, scene);
    gBase.parent = globeNode;
    gBase.position.y = 0.0125;
    gBase.material = metalPull;

    const gStem = BABYLON.MeshBuilder.CreateCylinder(`nec_${tag}_stem`, {
      diameter: 0.022, height: 0.14, tessellation: 12,
    }, scene);
    gStem.parent = globeNode;
    gStem.position.y = 0.09;
    gStem.material = silverMat;

    const dtG = new BABYLON.DynamicTexture(`dt_nec_${tag}`, { width: 256, height: 128 }, scene, true);
    const gCtx = dtG.getContext();
    gCtx.fillStyle = seaHex;
    gCtx.fillRect(0, 0, 256, 128);
    gCtx.fillStyle = landHex;
    [
      [40, 32, 42, 26], [62, 68, 24, 34], [122, 28, 52, 28],
      [130, 56, 28, 36], [178, 34, 48, 28], [198, 76, 26, 22],
    ].forEach(([gx, gy, gw, gh]) => {
      gCtx.beginPath();
      gCtx.ellipse(gx, gy, gw / 2, gh / 2, 0.3, 0, Math.PI * 2);
      gCtx.fill();
    });
    dtG.update();

    const gMat = new BABYLON.StandardMaterial(`mat_nec_${tag}`, scene);
    gMat.diffuseTexture = dtG;
    gMat.specularColor  = new BABYLON.Color3(0.35, 0.35, 0.35);
    gMat.emissiveColor  = new BABYLON.Color3(0.06, 0.12, 0.16);

    const gSphere = BABYLON.MeshBuilder.CreateSphere(`nec_${tag}_sphere`, { diameter: 0.27, segments: 18 }, scene);
    gSphere.parent = globeNode;
    gSphere.position.y = 0.22;
    gSphere.rotation.z = tilt;
    gSphere.material = gMat;

    const gRing = BABYLON.MeshBuilder.CreateTorus(`nec_${tag}_arc`, {
      diameter: 0.31, thickness: 0.012, tessellation: 24,
    }, scene);
    gRing.parent = globeNode;
    gRing.position.y = 0.22;
    gRing.rotation.z = tilt;
    gRing.material = silverMat;
  };
  makeGlobe('globe',   -0.255, '#1e6bb8', '#6db36b', 0.38);
  makeGlobe('globe_2',  0.255, '#89a894', '#c5aa73', -0.32);

  // 4. Corridor Overhead Linear Troffer + Circular Downlight (Z = 17.18)
  cBox('corr_troffer_frame', 1.32, 0.025, 0.34, 10.35, CH - 0.015, 17.18, woodDarkMat);
  cBox('corr_troffer_lens',  1.22, 0.022, 0.24, 10.35, CH - 0.018, 17.18, lightMat);
  const downlight = BABYLON.MeshBuilder.CreateCylinder('nec_corr_downlight', {
    diameter: 0.26, height: 0.04, tessellation: 18,
  }, scene);
  downlight.parent = corrRoot;
  downlight.position = new BABYLON.Vector3(12.55, CH - 0.02, 17.18);
  downlight.material = lightMat;

  // 5. East Corridor Mahogany & Glass Partition (se_rm_w replaced at X = 13.53, Z = 15.46 -> 18.90)
  const KICK_H  = 0.85;
  const DOOR_H  = 2.30;
  const TRANS_H = 2.90; // top of transom glass; soffit header fills 2.90 -> CH
  const FRAME_T = 0.10;
  const COL     = 0.36;

  // White structural corner column at south end (X = 13.53, Z = 15.46) with wood base & crown trim
  cBox('se_corner_col',       COL, CH, COL, X_NE_DIV, CH / 2, Z_SE_S, plasterMat, true);
  cBox('se_corner_col_base',  COL + 0.03, 0.10, COL + 0.03, X_NE_DIV, 0.05, Z_SE_S, woodDarkMat);
  cBox('se_corner_col_crown', COL + 0.03, 0.12, COL + 0.03, X_NE_DIV, CH - 0.06, Z_SE_S, woodDarkMat);

  // Upper white plaster soffit header + mahogany cornice molding spanning all bays
  const sfStartZ = Z_SE_S + COL / 2; // 15.64
  const sfEndZ   = Z_NE_S - 0.05;    // 18.85
  const sfLen    = sfEndZ - sfStartZ;
  const sfMidZ   = (sfStartZ + sfEndZ) / 2;
  cBox('ew_soffit_header', 0.16, CH - TRANS_H, sfLen, X_NE_DIV, TRANS_H + (CH - TRANS_H) / 2, sfMidZ, plasterMat, true);
  cBox('ew_crown_trim',    0.20, 0.07, sfLen + 0.04, X_NE_DIV, CH - 0.035, sfMidZ, woodDarkMat);
  cBox('ew_soffit_trim',   0.18, 0.04, sfLen + 0.02, X_NE_DIV, TRANS_H - 0.01, sfMidZ, woodMat);

  // Two mahogany & clear glass storefront bays (Z = 15.64 -> 17.55), leaving a generous 1.30m open doorway (Z = 17.55 -> 18.85)
  const ewDoorS = 17.55;
  const ewBays = [
    [sfStartZ, (sfStartZ + ewDoorS) / 2],
    [(sfStartZ + ewDoorS) / 2, ewDoorS],
  ];
  ewBays.forEach(([z0, z1], idx) => {
    const len = z1 - z0, midZ = (z0 + z1) / 2;
    cBox(`ew_bay${idx}_kick`,  FRAME_T, KICK_H, len, X_NE_DIV, KICK_H / 2, midZ, woodMat, true);
    cBox(`ew_bay${idx}_base`,  FRAME_T + 0.03, 0.10, len, X_NE_DIV, 0.05, midZ, woodDarkMat);
    cBox(`ew_bay${idx}_krail`, FRAME_T + 0.03, 0.06, len, X_NE_DIV, KICK_H, midZ, woodDarkMat);
    cBox(`ew_bay${idx}_glass`, 0.02, DOOR_H - KICK_H, len, X_NE_DIV, (KICK_H + DOOR_H) / 2, midZ, glassMat, true);
    cBox(`ew_bay${idx}_trail`, FRAME_T, 0.08, len, X_NE_DIV, DOOR_H, midZ, woodMat);
    cBox(`ew_bay${idx}_tglas`, 0.02, TRANS_H - DOOR_H, len, X_NE_DIV, (DOOR_H + TRANS_H) / 2, midZ, glassMat, true);
  });

  // Open North Doorway (Z = 18.00 -> 18.85): clear walkable opening + transom glass + open door leaf
  const dLen = sfEndZ - ewDoorS;
  const dMidZ = (ewDoorS + sfEndZ) / 2;
  cBox('ew_door_head',   FRAME_T, 0.08, dLen, X_NE_DIV, DOOR_H, dMidZ, woodMat, true);
  cBox('ew_door_tglass', 0.02, TRANS_H - DOOR_H, dLen, X_NE_DIV, (DOOR_H + TRANS_H) / 2, dMidZ, glassMat, true);

  [sfStartZ, (sfStartZ + ewDoorS) / 2, ewDoorS, sfEndZ].forEach((pz, i) => {
    cBox('ew_post_' + i, FRAME_T + 0.02, TRANS_H, 0.09, X_NE_DIV, TRANS_H / 2, pz, woodMat, true);
  });

  // Wooden stile-and-rail glass door leaf swung 82 deg inward (+X) at North jamb (00:02-00:03)
  const doorPivot = new BABYLON.TransformNode('nec_ew_door_pivot', scene);
  doorPivot.parent = corrRoot;
  doorPivot.position.set(X_NE_DIV + 0.03, 0, sfEndZ - 0.04);
  doorPivot.rotation.y = -1.43; // swings open inward (+X)
  const leafW = dLen - 0.09;
  const leafH = DOOR_H - 0.04;
  cBox('ew_door_leaf',    0.045, KICK_H, leafW, 0, KICK_H / 2, -leafW / 2, woodMat, false, doorPivot); // solid lower panel
  cBox('ew_door_stile_n', 0.045, leafH, 0.11, 0, leafH / 2, -0.055, woodMat, false, doorPivot);
  cBox('ew_door_stile_s', 0.045, leafH, 0.11, 0, leafH / 2, -leafW + 0.055, woodMat, false, doorPivot);
  cBox('ew_door_toprail', 0.045, 0.12, leafW, 0, leafH - 0.06, -leafW / 2, woodMat, false, doorPivot);
  cBox('ew_door_midrail', 0.048, 0.06, leafW, 0, KICK_H, -leafW / 2, woodDarkMat, false, doorPivot);
  cBox('ew_door_glass',   0.016, leafH - KICK_H - 0.12, leafW - 0.22, 0, KICK_H + (leafH - KICK_H - 0.12) / 2, -leafW / 2, glassMat, false, doorPivot);
  cBox('ew_door_lever',   0.09, 0.03, 0.11, 0, 1.02, -leafW + 0.10, silverMat, false, doorPivot);

  // 6. East Alcove South Mahogany & Glass Partition (Z = 15.46, X = 13.71 -> 17.33, replaces stark blank se_rm_s wall)
  const seStartX = X_NE_DIV + COL / 2; // 13.71
  const seEndX   = X_E_WALL;           // 17.33
  const seLen    = seEndX - seStartX;
  const seMidX   = (seStartX + seEndX) / 2;
  const mkSX     = (name, w, h, d, x, y, mat, coll = false) => cBox(name, w, h, d, x, y, Z_SE_S, mat, coll);
  mkSX('se_s_soffit', seLen, CH - TRANS_H, 0.16, seMidX, TRANS_H + (CH - TRANS_H) / 2, plasterMat, true);
  mkSX('se_s_crown',  seLen + 0.04, 0.07, 0.20, seMidX, CH - 0.035, woodDarkMat);
  mkSX('se_s_strim',  seLen + 0.02, 0.04, 0.18, seMidX, TRANS_H - 0.01, woodMat);
  const seBayW = seLen / 3;
  for (let b = 0; b < 3; b++) {
    const bx = seStartX + (b + 0.5) * seBayW;
    if (b === 1) {
      // Center bay (X = 14.92 -> 16.12, 1.21m wide): Open walkable archway straight into East Wing stacks (shelf_3_4/8/12)!
      mkSX(`se_s_bay${b}_trail`, seBayW, 0.08,   FRAME_T, bx, DOOR_H, woodMat);
      mkSX(`se_s_bay${b}_tglas`, seBayW, TRANS_H - DOOR_H, 0.02, bx, (DOOR_H + TRANS_H) / 2, glassMat, true);
      mkSX(`se_s_post${b}`,      0.09,   TRANS_H, FRAME_T + 0.02, seStartX + b * seBayW, TRANS_H / 2, woodMat, true);
      continue;
    }
    mkSX(`se_s_bay${b}_kick`,  seBayW, KICK_H, FRAME_T, bx, KICK_H / 2, woodMat, true);
    mkSX(`se_s_bay${b}_base`,  seBayW, 0.10,   FRAME_T + 0.03, bx, 0.05, woodDarkMat);
    mkSX(`se_s_bay${b}_krail`, seBayW, 0.06,   FRAME_T + 0.03, bx, KICK_H, woodDarkMat);
    mkSX(`se_s_bay${b}_glass`, seBayW, DOOR_H - KICK_H, 0.02, bx, (KICK_H + DOOR_H) / 2, glassMat, true);
    mkSX(`se_s_bay${b}_trail`, seBayW, 0.08,   FRAME_T, bx, DOOR_H, woodMat);
    mkSX(`se_s_bay${b}_tglas`, seBayW, TRANS_H - DOOR_H, 0.02, bx, (DOOR_H + TRANS_H) / 2, glassMat, true);
    mkSX(`se_s_post${b}`,      0.09,   TRANS_H, FRAME_T + 0.02, seStartX + b * seBayW, TRANS_H / 2, woodMat, true);
  }

  // 7. Brightly Lit East Alcove Interior (X = 13.53 -> 17.33, Z = 15.46 -> 18.90 — keeping X = 14.2 -> 15.8 clear!)
  cBox('se_alcove_troffer', 1.30, 0.025, 0.36, 15.40, CH - 0.015, 17.20, lightMat);
  cBox('se_alcove_cred',    0.96, 0.84, 0.42, 16.68, 0.42, 15.82, deskWoodMat, true);
  cBox('se_alcove_desk',    1.04, 0.74, 0.62, 16.58, 0.37, 17.55, deskWoodMat, true);
  cBox('se_alcove_chair',   0.46, 0.44, 0.44, 15.92, 0.22, 17.55, darkSeatMat, false);
  cBox('se_alcove_chair_b', 0.06, 0.44, 0.42, 15.72, 0.64, 17.55, darkSeatMat, false);
}
