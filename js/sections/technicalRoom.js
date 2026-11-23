/**
 * technicalRoom.js — UB LRC Technical Room (formerly "NE Room 1").
 *
 * Replicates the real Technical Room (user photo media_1791028963275.png):
 *   - Reddish-brown wood storefront: solid kick panels, square posts, large
 *     glass panes, a transom rail at door-head height and glass transoms above.
 *   - Wood door (solid lower panel + glass vision panel, brass lever) shown
 *     swung open into the room, with a white "TECHNICAL ROOM" sign above it.
 *   - White square column at the front-right (south-west) corner with
 *     three beige switch plates.
 *   - White plaster interior, wood cornice/baseboards, recessed fluorescent
 *     troffers, white tile floor.
 *   - Reception desk + return, work table with black/maroon chairs, office
 *     desk with computer/printer, archive shelving full of white files,
 *     bookshelf, wall calendar, inner staff door, umbrella stand, globe.
 *
 * Footprint (matches NE_ROOM_1 in roomDefs.js):
 *   x 7.57 → 13.53   z 18.90 → 29.01
 *   Front storefront  : x = 7.57,  z 18.90 → 24.21  (faces the main hall)
 *   South storefront  : z = 18.90, x 7.57  → 13.53
 *   Solid walls (ne_w_wall_solid, ne_div, north perimeter) built elsewhere.
 */

import { CH, V1X, Z_N_WALL, Z_NWR_S } from '../layout/anchors.js';

// ── Room anchors ─────────────────────────────────────────────────────────────
const X_W     = V1X;              //  7.57  front storefront line
const X_DIV   = V1X + 5.96;       // 13.53  ne_div centre line
const X_E_IN  = X_DIV - 0.11;     // 13.42  interior face of ne_div
const X_W_IN  = X_W + 0.11;       //  7.68  interior face of ne_w_wall_solid
const Z_S     = Z_N_WALL - 10.11; // 18.90  south storefront line
const Z_SPLIT = Z_NWR_S;          // 24.21  front storefront / solid wall split
const Z_N     = Z_N_WALL;         // 29.01  north perimeter (interior face)

// ── Storefront dimensions ────────────────────────────────────────────────────
const KICK_H  = 0.85;   // solid wood kick panel height
const DOOR_H  = 2.30;   // door head / transom rail height
const POST    = 0.09;   // square post size (along the run)
const FRAME_T = 0.10;   // frame depth (across the run)
const GLASS_T = 0.02;
const COL     = 0.36;   // white corner column

// Front door (on the front storefront, near its south end — generous 1.20m walkable opening!)
const DOOR_S  = 19.95;
const DOOR_N  = 21.15;
const DOOR_OPEN_ANGLE = 1.50; // ≈ 86°, swung inward so players can walk in

export function buildTechnicalRoom(scene, parent) {
  const root = new BABYLON.TransformNode('technical_room', scene);
  root.parent = parent;

  // ── Materials ──────────────────────────────────────────────────────────────
  const mat = (name, r, g, b, { spec = 0.05, power = 16, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_tr_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  const woodMat     = mat('wood',      0.50, 0.27, 0.16, { spec: 0.22, power: 40 });  // storefront frame
  const woodTrimMat = mat('wood_trim', 0.36, 0.18, 0.09, { spec: 0.15, power: 32 });
  const deskWoodMat = mat('desk_wood', 0.48, 0.25, 0.13, { spec: 0.35, power: 48 });  // glossy office wood
  const darkWoodMat = mat('dark_wood', 0.32, 0.17, 0.09, { spec: 0.12, power: 24 });
  const glassMat    = mat('glass',     0.88, 0.93, 0.97, { spec: 0.9,  power: 96, alpha: 0.14 });
  const plasterMat  = mat('plaster',   0.95, 0.95, 0.93, { emi: [0.20, 0.20, 0.19] });
  const brassMat    = mat('brass',     0.80, 0.64, 0.30, { spec: 0.9,  power: 64 });
  const blackMat    = mat('black',     0.06, 0.06, 0.07, { spec: 0.25, power: 32 });
  const maroonMat   = mat('maroon',    0.45, 0.08, 0.10, { spec: 0.20, power: 32 });
  const metalMat    = mat('metal',     0.55, 0.57, 0.60, { spec: 0.5,  power: 48 });
  const beigeMat    = mat('beige',     0.82, 0.79, 0.72, { spec: 0.15 });
  const greyMat     = mat('grey',      0.72, 0.73, 0.74, { spec: 0.2 });
  const darkGreyMat = mat('dark_grey', 0.20, 0.21, 0.23, { spec: 0.2 });
  const screenMat   = mat('screen',    0.05, 0.08, 0.12, { spec: 0.6, power: 64, emi: [0.06, 0.12, 0.20] });
  const lightMat    = mat('light',     1.00, 1.00, 0.97, { emi: [1.0, 1.0, 0.96] });
  const windowMat   = mat('window',    0.78, 0.86, 0.92, { emi: [0.55, 0.62, 0.68] });
  const paperMat    = mat('paper',     0.96, 0.96, 0.94, { emi: [0.10, 0.10, 0.10] });
  const binderWhite = mat('binder_w',  0.93, 0.93, 0.91, { emi: [0.08, 0.08, 0.08] });
  const binderBlue  = mat('binder_b',  0.16, 0.30, 0.62);
  const binderRed   = mat('binder_r',  0.62, 0.14, 0.12);
  const binderYel   = mat('binder_y',  0.88, 0.72, 0.18);
  const purpleMat   = mat('purple',    0.42, 0.22, 0.62);
  const cardboard   = mat('cardboard', 0.66, 0.50, 0.32);
  const umbBlue     = mat('umb_blue',  0.18, 0.42, 0.78);
  const umbGreen    = mat('umb_green', 0.20, 0.55, 0.38);
  const umbTeal     = mat('umb_teal',  0.15, 0.58, 0.62);

  // ── Primitive helpers ──────────────────────────────────────────────────────
  const box = (name, w, h, d, x, y, z, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox('tr_' + name, { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(x, y, z);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };
  const cyl = (name, dTop, dBot, h, x, y, z, m, par = root, tess = 16) => {
    const c = BABYLON.MeshBuilder.CreateCylinder('tr_' + name,
      { diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(x, y, z);
    c.material = m;
    c.checkCollisions = false;
    return c;
  };
  const node = (name, x, z, rotY = 0, par = root) => {
    const n = new BABYLON.TransformNode('tr_' + name, scene);
    n.parent = par;
    n.position = new BABYLON.Vector3(x, 0, z);
    n.rotation.y = rotY;
    return n;
  };

  // Small binders / files are merged per material at the end for performance.
  const mergeBuckets = new Map();
  const mergeable = (mesh) => {
    const key = mesh.material.name;
    if (!mergeBuckets.has(key)) mergeBuckets.set(key, []);
    mergeBuckets.get(key).push(mesh);
    return mesh;
  };

  // Canvas-texture plane. Default plane faces -Z; rotY = π/2 makes it face -X.
  const texPlane = (name, w, h, x, y, z, rotY, texW, texH, draw, emi = 0.55) => {
    const dt = new BABYLON.DynamicTexture('dt_tr_' + name, { width: texW, height: texH }, scene, true);
    draw(dt.getContext(), texW, texH);
    dt.update();
    const m = new BABYLON.StandardMaterial('mat_tr_' + name, scene);
    m.diffuseTexture = dt;
    m.emissiveColor  = new BABYLON.Color3(emi, emi, emi);
    m.specularColor  = BABYLON.Color3.Black();
    const p = BABYLON.MeshBuilder.CreatePlane('tr_' + name, { width: w, height: h }, scene);
    p.parent = root;
    p.position = new BABYLON.Vector3(x, y, z);
    p.rotation.y = rotY;
    p.material = m;
    p.isPickable = false;
    return p;
  };

  // ════════════════════════════════════════════════════════════════════════════
  // 1. STOREFRONT (wood kick panels, square posts, glass, transom rail)
  // ════════════════════════════════════════════════════════════════════════════
  /**
   * storefront — axis 'z': runs along Z at x = fixed; axis 'x': runs along X at z = fixed.
   * bays: array of [a0, a1] glass bays along the run.
   */
  function storefront(prefix, axis, fixed, bays) {
    const seg = (name, a0, a1, y0, y1, t, m, coll = false) => {
      const len = Math.abs(a1 - a0), mid = (a0 + a1) / 2, h = y1 - y0;
      return axis === 'z'
        ? box(name, t, h, len, fixed, y0 + h / 2, mid, m, coll)
        : box(name, len, h, t, mid, y0 + h / 2, fixed, m, coll);
    };
    const post = (name, a) => (axis === 'z'
      ? box(name, FRAME_T + 0.02, CH, POST, fixed, CH / 2, a, woodMat, true)
      : box(name, POST, CH, FRAME_T + 0.02, a, CH / 2, fixed, woodMat, true));

    const stops = new Set();
    bays.forEach(([a0, a1], i) => {
      const n = `${prefix}_bay${i}`;
      seg(n + '_kick',  a0, a1, 0,             KICK_H,        FRAME_T,        woodMat, true);
      seg(n + '_base',  a0, a1, 0,             0.10,          FRAME_T + 0.03, woodTrimMat);
      seg(n + '_krail', a0, a1, KICK_H - 0.03, KICK_H + 0.03, FRAME_T + 0.03, woodTrimMat);
      seg(n + '_glass', a0, a1, KICK_H,        CH,            GLASS_T,        glassMat, true);
      seg(n + '_trail', a0, a1, DOOR_H - 0.04, DOOR_H + 0.04, FRAME_T,        woodMat);
      stops.add(a0.toFixed(3));
      stops.add(a1.toFixed(3));
    });
    [...stops].forEach((a, i) => post(`${prefix}_post${i}`, parseFloat(a)));

    const aMin = Math.min(...bays.map(b => b[0]));
    const aMax = Math.max(...bays.map(b => b[1]));
    seg(prefix + '_top', aMin, aMax, CH - 0.10, CH, FRAME_T + 0.02, woodMat);
    return seg;
  }

  // White corner column at the front-right corner (as in the photo)
  box('corner_column', COL, CH, COL, X_W, CH / 2, Z_S, plasterMat, true);
  // Three beige switch plates on the column's hall-facing (west) side
  [-0.09, 0, 0.09].forEach((dz, i) => {
    box(`switch_plate_${i}`, 0.012, 0.12, 0.075, X_W - COL / 2 - 0.006, 1.40, Z_S + 0.02 + dz, beigeMat);
  });

  // Front storefront (x = 7.57): one bay south of the door, door, three bays north
  const frontBayW = (Z_SPLIT - DOOR_N) / 3;
  const frontSeg = storefront('front', 'z', X_W, [
    [Z_S + COL / 2, DOOR_S],
    [DOOR_N,                 DOOR_N + frontBayW],
    [DOOR_N + frontBayW,     DOOR_N + frontBayW * 2],
    [DOOR_N + frontBayW * 2, Z_SPLIT],
  ]);

  // South storefront (z = 18.90): five equal bays from the column to ne_div
  const sStart = X_W + COL / 2;
  const sBayW  = (X_DIV - sStart) / 5;
  storefront('south', 'x', Z_S,
    Array.from({ length: 5 }, (_, i) => [sStart + i * sBayW, sStart + (i + 1) * sBayW]));

  // ── Door frame: header, transom glass and threshold ─────────────────────────
  frontSeg('door_header',  DOOR_S, DOOR_N, DOOR_H - 0.05, DOOR_H + 0.05, FRAME_T + 0.02, woodMat);
  frontSeg('door_transom', DOOR_S, DOOR_N, DOOR_H + 0.05, CH,            GLASS_T,        glassMat, true);
  frontSeg('door_trail',   DOOR_S, DOOR_N, DOOR_H - 0.04, DOOR_H + 0.04, FRAME_T,        woodMat);
  frontSeg('door_threshold', DOOR_S, DOOR_N, 0, 0.012, FRAME_T + 0.04, woodTrimMat);

  // ── Door leaf (hinged on the south jamb, swung inward) ──────────────────────
  // Leaf local axes: width along +Z from the hinge, thickness along X.
  const LW = DOOR_N - DOOR_S - POST;  // 0.86
  const LH = DOOR_H - 0.06;           // 2.24
  const LT = 0.045;
  const hinge = node('door_hinge', X_W, DOOR_S + POST / 2, DOOR_OPEN_ANGLE);
  const lp = (name, zw, h, z0, y0, t, m, coll = false) =>
    box('door_' + name, t, h, zw, 0, y0 + h / 2, z0 + zw / 2, m, coll, hinge);

  lp('stile_hinge', 0.11, LH, 0,         0,         LT, woodMat, false);
  lp('stile_lock',  0.11, LH, LW - 0.11, 0,         LT, woodMat, false);
  lp('panel_low',   LW - 0.22, 1.00, 0.11, 0,       LT, woodMat, false);
  lp('rail_mid',    LW - 0.22, 0.10, 0.11, 1.00,    LT, woodMat);
  lp('rail_top',    LW - 0.22, 0.14, 0.11, LH - 0.14, LT, woodMat);
  lp('vision_glass', LW - 0.22, LH - 1.24, 0.11, 1.10, 0.012, glassMat, false);
  // Raised-panel detail on both faces of the lower panel
  [-1, 1].forEach((s, i) => {
    box(`door_raised_${i}`, 0.008, 0.70, LW - 0.36, s * (LT / 2 + 0.004), 0.50, 0.18 + (LW - 0.36) / 2,
      woodTrimMat, false, hinge);
  });
  // Brass lever handles (both faces) + key cylinder, on the lock stile
  [-1, 1].forEach((s, i) => {
    cyl(`door_rose_${i}`, 0.055, 0.055, 0.012, s * (LT / 2 + 0.006), 1.02, LW - 0.07, brassMat, hinge)
      .rotation.z = Math.PI / 2;
    box(`door_lever_${i}`, 0.022, 0.022, 0.13, s * (LT / 2 + 0.03), 1.02, LW - 0.12, brassMat, false, hinge);
    cyl(`door_lock_${i}`, 0.03, 0.03, 0.012, s * (LT / 2 + 0.006), 1.18, LW - 0.07, brassMat, hinge)
      .rotation.z = Math.PI / 2;
  });
  // Hinge knuckles
  [0.25, 1.10, 1.95].forEach((y, i) => cyl(`door_knuckle_${i}`, 0.022, 0.022, 0.10, 0, y, 0, brassMat, hinge, 8));

  // ── "TECHNICAL ROOM" sign above the door (faces the main hall) ──────────────
  const signZ = (DOOR_S + DOOR_N) / 2;
  const signX = X_W - FRAME_T / 2 - 0.02;
  box('sign_back', 0.012, 0.19, 0.96, signX + 0.008, DOOR_H + 0.19, signZ, darkWoodMat);
  texPlane('sign_technical_room', 0.92, 0.16, signX, DOOR_H + 0.19, signZ, Math.PI / 2, 512, 96, (ctx, w, h) => {
    ctx.fillStyle = '#FAFAF6';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7A1E1A';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#B3201B';
    ctx.font = 'bold 58px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TECHNICAL ROOM', w / 2, h / 2 + 3);
  }, 0.75);

  // ════════════════════════════════════════════════════════════════════════════
  // 2. INTERIOR SHELL (white plaster, cornice, baseboards, tile floor, lights)
  // ════════════════════════════════════════════════════════════════════════════
  const zInS = Z_S + FRAME_T / 2;  // inside face of south storefront
  const xInW = X_W + FRAME_T / 2;  // inside face of front storefront

  // White plaster veneers over the solid walls
  box('plaster_east',  0.012, CH, Z_N - zInS, X_E_IN - 0.006, CH / 2, (zInS + Z_N) / 2, plasterMat);
  box('plaster_north', X_E_IN - X_W_IN, CH, 0.012, (X_W_IN + X_E_IN) / 2, CH / 2, Z_N - 0.006, plasterMat);
  box('plaster_west',  0.012, CH, Z_N - Z_SPLIT, X_W_IN + 0.006, CH / 2, (Z_SPLIT + Z_N) / 2, plasterMat);

  // Wood baseboards + cornice along the solid walls
  [
    ['east',  0.03, Z_N - zInS, X_E_IN - 0.02, (zInS + Z_N) / 2],
    ['north', X_E_IN - X_W_IN, 0.03, (X_W_IN + X_E_IN) / 2, Z_N - 0.02],
    ['west',  0.03, Z_N - Z_SPLIT, X_W_IN + 0.02, (Z_SPLIT + Z_N) / 2],
  ].forEach(([n, w, d, x, z]) => {
    box(`baseboard_${n}`, w, 0.10, d, x, 0.05, z, darkWoodMat);
    box(`cornice_${n}`,   w, 0.08, d, x, CH - 0.04, z, woodTrimMat);
  });

  // White ceramic tile floor overlay
  const floorW = X_E_IN - xInW;
  const floorD = Z_N - zInS;
  const tileDT = new BABYLON.DynamicTexture('dt_tr_tile', { width: 128, height: 128 }, scene, true);
  {
    const ctx = tileDT.getContext();
    ctx.fillStyle = '#ECEBE6';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#E2E1DB';
    ctx.fillRect(10, 10, 50, 50);
    ctx.fillRect(70, 70, 46, 46);
    ctx.fillStyle = '#B9B7AF';
    ctx.fillRect(0, 0, 128, 3);
    ctx.fillRect(0, 0, 3, 128);
    tileDT.update();
  }
  tileDT.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
  tileDT.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
  tileDT.uScale = floorW / 0.40;
  tileDT.vScale = floorD / 0.40;
  const tileMat = new BABYLON.StandardMaterial('mat_tr_tile', scene);
  tileMat.diffuseTexture = tileDT;
  tileMat.diffuseColor   = new BABYLON.Color3(0.95, 0.95, 0.94);
  tileMat.specularColor  = new BABYLON.Color3(0.16, 0.16, 0.16);
  tileMat.specularPower  = 24;
  tileMat.emissiveColor  = new BABYLON.Color3(0.26, 0.26, 0.25);
  tileMat.maxSimultaneousLights = 4;
  const tileFloor = BABYLON.MeshBuilder.CreateGround('tr_tile_floor', { width: floorW, height: floorD }, scene);
  tileFloor.parent   = root;
  tileFloor.position = new BABYLON.Vector3((xInW + X_E_IN) / 2, 0.004, (zInS + Z_N) / 2);
  tileFloor.material = tileMat;
  tileFloor.isPickable = false;

  // Recessed fluorescent troffers (wood-trimmed, as in the photo)
  [20.5, 23.3, 26.3].forEach((z, r) => {
    [9.30, 11.80].forEach((x, c) => {
      box(`troffer_trim_${r}_${c}`, 0.42, 0.025, 1.32, x, CH - 0.0125, z, woodTrimMat);
      box(`troffer_lens_${r}_${c}`, 0.32, 0.02,  1.20, x, CH - 0.03,   z, lightMat);
    });
  });

  // Daylight window panels (east wall behind the archive shelf, north wall)
  const windowPanel = (name, axis, fixed, a0, a1, y0, y1) => {
    const len = a1 - a0, h = y1 - y0, mid = (a0 + a1) / 2, yc = y0 + h / 2;
    const inset = axis === 'x' ? -0.02 : 0.02; // stand proud of plaster, into room
    const pane = (n, l, hh, a, y, m, t) => (axis === 'z'
      ? box(n, t, hh, l, fixed - inset, y, a, m)
      : box(n, l, hh, t, a, y, fixed + inset, m));
    pane(name + '_glass', len, h, mid, yc, windowMat, 0.01);
    pane(name + '_frame_t', len + 0.10, 0.06, mid, y1, darkWoodMat, 0.04);
    pane(name + '_frame_b', len + 0.10, 0.08, mid, y0, darkWoodMat, 0.06);
    pane(name + '_frame_l', 0.06, h, a0, yc, darkWoodMat, 0.04);
    pane(name + '_frame_r', 0.06, h, a1, yc, darkWoodMat, 0.04);
    const nMull = Math.max(1, Math.round(len / 0.7) - 1);
    for (let i = 1; i <= nMull; i++) {
      pane(`${name}_mull_${i}`, 0.04, h, a0 + (len * i) / (nMull + 1), yc, darkWoodMat, 0.03);
    }
  };
  windowPanel('win_east',    'z', X_E_IN, 19.45, 21.45, 1.30, 2.45);
  windowPanel('win_north_1', 'x', Z_N - 0.012, 8.60, 10.20, 1.10, 2.35);
  windowPanel('win_north_2', 'x', Z_N - 0.012, 10.80, 12.40, 1.10, 2.35);

  // ════════════════════════════════════════════════════════════════════════════
  // 3. FURNITURE HELPERS
  // ════════════════════════════════════════════════════════════════════════════
  const DESK_H = 0.76;

  /**
   * Office desk in its own local frame: length along local X, depth along local Z.
   * The user sits on the local -Z side; the modesty panel is on the local +Z edge.
   */
  function buildDesk(name, cx, cz, len, dep, rotY, { pedestal = 'right' } = {}) {
    const d = node(name, cx, cz, rotY);
    const top = 0.035;
    box(name + '_top', len, top, dep, 0, DESK_H - top / 2, 0, deskWoodMat, true, d);
    box(name + '_end_l', 0.03, DESK_H - top, dep - 0.02, -len / 2 + 0.015, (DESK_H - top) / 2, 0, deskWoodMat, true, d);
    box(name + '_end_r', 0.03, DESK_H - top, dep - 0.02,  len / 2 - 0.015, (DESK_H - top) / 2, 0, deskWoodMat, true, d);
    box(name + '_modesty', len - 0.06, DESK_H - top - 0.04, 0.025, 0, (DESK_H - top) / 2 + 0.02, dep / 2 - 0.03,
      deskWoodMat, true, d);
    if (pedestal) {
      const pw = 0.42;
      const px = pedestal === 'right' ? len / 2 - 0.03 - pw / 2 : -len / 2 + 0.03 + pw / 2;
      box(name + '_ped', pw, DESK_H - top - 0.02, dep - 0.08, px, (DESK_H - top) / 2, 0, deskWoodMat, true, d);
      [0.16, 0.38, 0.60].forEach((y, i) => {
        box(`${name}_drawer_${i}`, pw - 0.04, 0.19, 0.012, px, y, -dep / 2 + 0.035, darkWoodMat, false, d);
        box(`${name}_pull_${i}`, 0.10, 0.015, 0.015, px, y + 0.05, -dep / 2 + 0.025, brassMat, false, d);
      });
    }
    return d;
  }

  // Flat-panel monitor facing local -Z (towards the seated user)
  function monitor(name, par, x, z, y = DESK_H) {
    box(name + '_base',   0.20, 0.015, 0.15, x, y + 0.008, z, blackMat, false, par);
    box(name + '_neck',   0.04, 0.20,  0.03, x, y + 0.11,  z + 0.03, blackMat, false, par);
    box(name + '_panel',  0.50, 0.31,  0.035, x, y + 0.34, z + 0.01, blackMat, false, par);
    box(name + '_screen', 0.47, 0.28,  0.004, x, y + 0.34, z - 0.009, screenMat, false, par);
  }
  function keyboard(name, par, x, z, y = DESK_H) {
    box(name, 0.44, 0.022, 0.15, x, y + 0.011, z, darkGreyMat, false, par);
    box(name + '_mouse', 0.06, 0.03, 0.10, x + 0.32, y + 0.015, z, darkGreyMat, false, par);
  }
  function pcTower(name, par, x, z) {
    box(name, 0.19, 0.42, 0.44, x, 0.21, z, beigeMat, false, par);
    box(name + '_bezel', 0.17, 0.12, 0.004, x, 0.34, z - 0.222, darkGreyMat, false, par);
  }
  function printer(name, par, x, z, y) {
    box(name + '_body', 0.44, 0.20, 0.36, x, y + 0.10, z, greyMat, false, par);
    box(name + '_lid',  0.40, 0.02, 0.30, x, y + 0.21, z + 0.01, darkGreyMat, false, par);
    box(name + '_tray', 0.30, 0.012, 0.16, x, y + 0.07, z - 0.24, greyMat, false, par);
    box(name + '_paper', 0.21, 0.01, 0.14, x, y + 0.082, z - 0.23, paperMat, false, par);
  }
  function paperTray(name, par, x, z, y = DESK_H) {
    [0, 1].forEach(i => {
      box(`${name}_${i}`, 0.27, 0.06, 0.34, x, y + 0.03 + i * 0.075, z, blackMat, false, par);
      box(`${name}_p${i}`, 0.21, 0.02, 0.29, x, y + 0.045 + i * 0.075, z, paperMat, false, par);
    });
  }

  // Simple side chair facing local +Z (backrest on local -Z)
  function sideChair(name, x, z, rotY, seatMat) {
    const c = node(name, x, z, rotY);
    box(name + '_seat', 0.44, 0.05, 0.42, 0, 0.46, 0, seatMat, false, c);
    const back = box(name + '_back', 0.42, 0.38, 0.035, 0, 0.78, -0.20, seatMat, false, c);
    back.rotation.x = -0.10;
    [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([lx, lz], i) =>
      cyl(`${name}_leg_${i}`, 0.022, 0.022, 0.45, lx, 0.225, lz, blackMat, c, 8));
    return c;
  }

  // Swivel office chair facing local +Z
  function swivelChair(name, x, z, rotY) {
    const c = node(name, x, z, rotY);
    box(name + '_seat', 0.48, 0.07, 0.46, 0, 0.48, 0, blackMat, false, c);
    const back = box(name + '_back', 0.44, 0.50, 0.06, 0, 0.92, -0.23, blackMat, false, c);
    back.rotation.x = -0.12;
    [-1, 1].forEach((s, i) => box(`${name}_arm_${i}`, 0.05, 0.03, 0.30, s * 0.25, 0.68, 0, blackMat, false, c));
    cyl(name + '_gas', 0.05, 0.05, 0.34, 0, 0.27, 0, metalMat, c, 10);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leg = box(`${name}_star_${i}`, 0.04, 0.035, 0.30, Math.sin(a) * 0.15, 0.08, Math.cos(a) * 0.15,
        blackMat, false, c);
      leg.rotation.y = a;
      const caster = BABYLON.MeshBuilder.CreateSphere(`tr_${name}_caster_${i}`, { diameter: 0.05, segments: 6 }, scene);
      caster.parent = c;
      caster.position = new BABYLON.Vector3(Math.sin(a) * 0.29, 0.03, Math.cos(a) * 0.29);
      caster.material = blackMat;
    }
    return c;
  }

  // Row of standing binders between a0 → a1 along the given axis
  function binderRow(prefix, axis, a0, a1, fixed, y, height, depth, palette) {
    const w = 0.065;
    let a = a0 + 0.02, i = 0;
    while (a + w <= a1 - 0.02) {
      const m = palette[(i * 7 + Math.floor(a * 13)) % palette.length];
      const h = height * (0.90 + ((i * 37) % 10) / 100);
      const b = axis === 'z'
        ? box(`${prefix}_${i}`, depth, h, w - 0.006, fixed, y + h / 2, a + w / 2, m)
        : box(`${prefix}_${i}`, w - 0.006, h, depth, a + w / 2, y + h / 2, fixed, m);
      mergeable(b);
      a += w;
      i++;
      if (i % 11 === 10) a += 0.04; // small gaps like a real shelf
    }
  }
  // Horizontal stack of white document folders
  function paperStack(prefix, x, y, z, w, d, count) {
    for (let i = 0; i < count; i++) {
      const b = box(`${prefix}_${i}`, w, 0.03, d, x + ((i * 13) % 5 - 2) * 0.006, y + 0.015 + i * 0.032,
        z + ((i * 7) % 5 - 2) * 0.006, i % 4 === 3 ? paperMat : binderWhite);
      mergeable(b);
    }
  }

  // ════════════════════════════════════════════════════════════════════════════
  // 4. FRONT HALF — visible through the storefront
  // ════════════════════════════════════════════════════════════════════════════

  // ── Reception desk just inside the glass, left of the door ─────────────────
  // Long axis along world Z, user on the east side, modesty panel facing the glass.
  const rec = buildDesk('reception', 8.33, 22.55, 2.30, 0.72, -Math.PI / 2, { pedestal: 'right' });
  monitor('rec_monitor', rec, 0.25, 0.10);
  keyboard('rec_keyboard', rec, 0.25, -0.17);
  paperTray('rec_tray', rec, -0.60, 0.12);
  box('rec_purple_box', 0.30, 0.22, 0.26, -0.98, DESK_H + 0.11, 0.14, purpleMat, false, rec);
  box('rec_phone', 0.18, 0.06, 0.20, 0.78, DESK_H + 0.03, 0.05, beigeMat, false, rec);
  paperStack('rec_docs', 8.45, DESK_H, 22.30, 0.24, 0.31, 5);
  swivelChair('rec_chair', 9.10, 22.65, -Math.PI / 2);

  // L-return wing (north end), with PC tower and printer
  const recWing = buildDesk('reception_wing', 9.25, 23.40, 1.10, 0.60, 0, { pedestal: null });
  pcTower('rec_pc', recWing, -0.30, 0.02);
  printer('rec_printer', recWing, 0.20, 0.04, DESK_H);

  // ── Work table straight through the door ───────────────────────────────────
  {
    const tx = 10.90, tz = 20.50, tw = 0.80, tl = 1.60, th = 0.75;
    box('worktable_top', tw, 0.035, tl, tx, th - 0.0175, tz, deskWoodMat, true);
    box('worktable_apron', tw - 0.08, 0.06, tl - 0.08, tx, th - 0.065, tz, darkWoodMat);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) =>
      box(`worktable_leg_${i}`, 0.05, th - 0.035, 0.05, tx + sx * (tw / 2 - 0.05), (th - 0.035) / 2,
        tz + sz * (tl / 2 - 0.05), darkWoodMat, true));
    // Open folders and documents on the table
    box('worktable_folder_1', 0.30, 0.008, 0.44, tx - 0.12, th + 0.004, tz - 0.35, paperMat);
    box('worktable_folder_2', 0.30, 0.008, 0.44, tx + 0.10, th + 0.004, tz + 0.30, paperMat).rotation.y = 0.15;
    paperStack('worktable_docs', tx + 0.18, th, tz - 0.42, 0.22, 0.30, 4);

    sideChair('wt_chair_w1', 10.12, 20.15,  Math.PI / 2, blackMat);
    sideChair('wt_chair_w2', 10.12, 20.85,  Math.PI / 2, blackMat);
    sideChair('wt_chair_e1', 11.68, 20.50, -Math.PI / 2, blackMat);
    sideChair('wt_chair_n1', 10.90, 21.72,  Math.PI,     maroonMat);
  }

  // ── Office desk along the south glass (right side of the photo) ────────────
  const off = buildDesk('office_desk', 9.60, 19.33, 1.30, 0.62, Math.PI, { pedestal: 'left' });
  monitor('off_monitor', off, 0.15, 0.08);
  keyboard('off_keyboard', off, 0.15, -0.16);
  pcTower('off_pc', off, 0.40, 0.04);
  paperTray('off_tray', off, -0.38, 0.10);
  swivelChair('off_chair', 9.60, 20.02, Math.PI); // faces south, towards the desk

  // Printer cabinet in the south-east corner
  {
    const cx = 13.07, cz = 19.30, ch = 0.75;
    box('printer_cab', 0.62, ch, 0.55, cx, ch / 2, cz, deskWoodMat, true);
    [-0.15, 0.15].forEach((dz, i) => {
      box(`printer_cab_door_${i}`, 0.012, ch - 0.10, 0.25, cx - 0.316, ch / 2, cz + dz, darkWoodMat);
      box(`printer_cab_knob_${i}`, 0.02, 0.06, 0.015, cx - 0.33, ch / 2 + 0.1, cz + dz * 0.2, brassMat);
    });
    printer('cab_printer', root, cx, cz, ch);
  }

  // ── Archive shelf of white files (behind the work table) ───────────────────
  {
    const x0 = 12.15, x1 = 12.57, z0 = 19.30, z1 = 21.70, sh = 1.20;
    const xc = (x0 + x1) / 2, dep = x1 - x0, len = z1 - z0, zc = (z0 + z1) / 2;
    box('archive_side_s', dep, sh, 0.03, xc, sh / 2, z0, darkWoodMat, true);
    box('archive_side_n', dep, sh, 0.03, xc, sh / 2, z1, darkWoodMat, true);
    box('archive_back',   0.02, sh, len, xc, sh / 2, zc, darkWoodMat, true);
    [0.04, 0.42, 0.80, 1.18].forEach((y, i) =>
      box(`archive_shelf_${i}`, dep, 0.025, len, xc, y, zc, darkWoodMat, true));
    // Standing binders (both faces) on the lower two levels
    [0.055, 0.435].forEach((y, lvl) => {
      binderRow(`archive_w${lvl}`, 'z', z0, z1, xc - dep / 4, y, 0.32, dep / 2 - 0.03,
        [binderWhite, binderWhite, binderWhite, paperMat, binderBlue]);
      binderRow(`archive_e${lvl}`, 'z', z0, z1, xc + dep / 4, y, 0.32, dep / 2 - 0.03,
        [binderWhite, binderWhite, paperMat, binderWhite]);
    });
    // Piles of white documents on the upper level and the top
    for (let i = 0; i < 6; i++) {
      paperStack(`archive_pile_mid_${i}`, xc, 0.815, z0 + 0.22 + i * 0.39, 0.30, 0.34, 8 + (i % 3) * 2);
      paperStack(`archive_pile_top_${i}`, xc, 1.195, z0 + 0.25 + i * 0.39, 0.30, 0.34, 3 + (i % 2) * 2);
    }
  }

  // ── Bookshelf on the east wall + globe ─────────────────────────────────────
  {
    const x0 = 13.07, x1 = X_E_IN - 0.015, z0 = 21.85, z1 = 22.85, bh = 1.85;
    const xc = (x0 + x1) / 2, dep = x1 - x0, zc = (z0 + z1) / 2, len = z1 - z0;
    box('bookshelf_side_s', dep, bh, 0.03, xc, bh / 2, z0, deskWoodMat, true);
    box('bookshelf_side_n', dep, bh, 0.03, xc, bh / 2, z1, deskWoodMat, true);
    box('bookshelf_back',   0.015, bh, len, x1 - 0.008, bh / 2, zc, darkWoodMat, true);
    box('bookshelf_top',    dep + 0.02, 0.03, len + 0.02, xc, bh, zc, deskWoodMat, true);
    [0.05, 0.47, 0.89, 1.31].forEach((y, i) => {
      box(`bookshelf_shelf_${i}`, dep, 0.025, len, xc, y, zc, deskWoodMat, true);
      if (i === 2) {
        box('bookshelf_box_1', dep - 0.06, 0.26, 0.32, xc, y + 0.14, z0 + 0.22, cardboard);
        binderRow(`bookshelf_row_${i}`, 'z', z0 + 0.40, z1, xc, y + 0.013, 0.30, dep - 0.06,
          [binderBlue, binderRed, binderWhite, binderYel]);
      } else {
        binderRow(`bookshelf_row_${i}`, 'z', z0, z1, xc, y + 0.013, 0.30, dep - 0.06,
          [binderBlue, binderWhite, binderRed, binderWhite, binderYel]);
      }
    });
    // Globe on top of the bookshelf
    cyl('globe_stand', 0.12, 0.16, 0.03, xc, bh + 0.03, zc, brassMat);
    cyl('globe_post', 0.015, 0.015, 0.12, xc, bh + 0.10, zc, brassMat, root, 8);
    const globe = BABYLON.MeshBuilder.CreateSphere('tr_globe', { diameter: 0.26, segments: 16 }, scene);
    globe.parent = root;
    globe.position = new BABYLON.Vector3(xc, bh + 0.28, zc);
    globe.material = mat('globe', 0.22, 0.45, 0.72, { spec: 0.5, power: 48 });
  }

  // ── Wall calendar on the east wall ─────────────────────────────────────────
  texPlane('calendar', 0.44, 0.66, X_E_IN - 0.016, 1.62, 21.47, Math.PI / 2, 256, 384, (ctx, w, h) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, 150);
    grad.addColorStop(0, '#2C5DA8');
    grad.addColorStop(1, '#6FA8DC');
    ctx.fillStyle = grad;
    ctx.fillRect(12, 12, w - 24, 140);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('UNIVERSITY OF BATANGAS', w / 2, 90);
    ctx.fillStyle = '#B3201B';
    ctx.font = 'bold 26px Arial';
    ctx.fillText('OCTOBER 2026', w / 2, 186);
    ctx.fillStyle = '#333333';
    ctx.font = '15px Arial';
    const cw = (w - 24) / 7;
    ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((d, i) => ctx.fillText(d, 12 + cw * i + cw / 2, 214));
    let day = 1;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        if (r === 0 && c < 4) continue;   // Oct 1, 2026 is a Thursday
        if (day > 31) break;
        ctx.fillStyle = c === 0 ? '#B3201B' : '#333333';
        ctx.fillText(String(day++), 12 + cw * c + cw / 2, 244 + r * 30);
      }
    }
    ctx.strokeStyle = '#CCCCCC';
    ctx.strokeRect(1, 1, w - 2, h - 2);
  });

  // ── Inner staff door on the east wall (closed) ─────────────────────────────
  {
    const dz = 23.45, dw = 0.90, dh = 2.10, x = X_E_IN - 0.02;
    box('inner_door_leaf', 0.04, dh, dw, x, dh / 2, dz, deskWoodMat);
    box('inner_door_window', 0.006, 0.40, 0.30, x - 0.022, 1.55, dz, paperMat);
    box('inner_door_casing_s', 0.05, dh + 0.06, 0.07, x, (dh + 0.06) / 2, dz - dw / 2 - 0.035, darkWoodMat);
    box('inner_door_casing_n', 0.05, dh + 0.06, 0.07, x, (dh + 0.06) / 2, dz + dw / 2 + 0.035, darkWoodMat);
    box('inner_door_casing_t', 0.05, 0.07, dw + 0.14, x, dh + 0.035, dz, darkWoodMat);
    cyl('inner_door_knob', 0.06, 0.06, 0.06, x - 0.045, 1.0, dz - dw / 2 + 0.09, brassMat).rotation.z = Math.PI / 2;
    texPlane('inner_door_sign', 0.36, 0.09, x - 0.03, dh + 0.17, dz, Math.PI / 2, 256, 64, (ctx, w, h) => {
      ctx.fillStyle = '#B3201B';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 30px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('STAFF ONLY', w / 2, h / 2 + 2);
    }, 0.7);
  }

  // ── Umbrella stand by the corner column (inside) ───────────────────────────
  {
    const ux = xInW + 0.22, uz = Z_S + 0.45;
    cyl('umbrella_bin', 0.26, 0.24, 0.50, ux, 0.25, uz, darkGreyMat);
    [[umbBlue, -0.05, -0.04, 0.10], [umbGreen, 0.05, 0.03, -0.12], [umbTeal, -0.02, 0.06, 0.06],
     [umbBlue, 0.06, -0.05, -0.05]].forEach(([m, ox, oz, tilt], i) => {
      const u = cyl(`umbrella_${i}`, 0.025, 0.075, 0.82, ux + ox, 0.55, uz + oz, m, root, 10);
      u.rotation.z = tilt;
      u.rotation.x = -tilt * 0.6;
      cyl(`umbrella_tip_${i}`, 0.012, 0.012, 0.10, ux + ox + Math.sin(-tilt) * 0.46, 1.0, uz + oz, blackMat, root, 6);
    });
  }

  // ════════════════════════════════════════════════════════════════════════════
  // 5. BACK HALF — archive stacks, workstation, filing cabinets
  // ════════════════════════════════════════════════════════════════════════════

  // Tall metal archive shelving rows (run along X)
  [25.50, 27.10].forEach((zc, r) => {
    const x0 = 9.40, x1 = 12.60, dep = 0.45, sh = 2.00, len = x1 - x0, xc = (x0 + x1) / 2;
    [x0, x1].forEach((x, i) => box(`stack_${r}_upright_${i}`, 0.04, sh, dep, x, sh / 2, zc, metalMat, true));
    box(`stack_${r}_back`, len, sh, 0.01, xc, sh / 2, zc, metalMat, true);
    [0.06, 0.46, 0.86, 1.26, 1.66, 1.98].forEach((y, i) => {
      box(`stack_${r}_shelf_${i}`, len, 0.02, dep, xc, y, zc, metalMat, true);
      if (i >= 5) return;
      [-1, 1].forEach(side => {
        const fz = zc + side * dep / 4;
        if ((i + r + (side > 0 ? 1 : 0)) % 3 === 0) {
          // Archive boxes
          for (let k = 0; k < 9; k++) {
            mergeable(box(`stack_${r}_${i}_${side}_box_${k}`, 0.32, 0.27, dep / 2 - 0.03,
              x0 + 0.20 + k * 0.355, y + 0.145, fz, cardboard));
          }
        } else {
          binderRow(`stack_${r}_${i}_${side}`, 'x', x0, x1, fz, y + 0.01, 0.31, dep / 2 - 0.03,
            [binderWhite, binderWhite, binderBlue, binderWhite, paperMat]);
        }
      });
    });
  });

  // Computer workstation along the west solid wall
  const ws = buildDesk('workstation', 8.02, 26.60, 1.40, 0.65, -Math.PI / 2, { pedestal: 'left' });
  monitor('ws_monitor', ws, 0.10, 0.10);
  keyboard('ws_keyboard', ws, 0.10, -0.17);
  pcTower('ws_pc', ws, 0.45, 0.04);
  swivelChair('ws_chair', 8.75, 26.50, -Math.PI / 2);

  // Beige 4-drawer filing cabinets against the north wall
  [12.40, 12.95].forEach((x, i) => {
    const ch = 1.32, cw = 0.47, cd = 0.62, cz = Z_N - 0.02 - cd / 2;
    box(`filing_cab_${i}`, cw, ch, cd, x, ch / 2, cz, beigeMat, true);
    for (let k = 0; k < 4; k++) {
      const y = 0.17 + k * 0.32;
      box(`filing_cab_${i}_drawer_${k}`, cw - 0.04, 0.28, 0.01, x, y, cz - cd / 2 - 0.004, greyMat);
      box(`filing_cab_${i}_pull_${k}`, 0.12, 0.02, 0.02, x, y + 0.06, cz - cd / 2 - 0.015, metalMat);
    }
  });

  // ── Merge all small binders / files per material ───────────────────────────
  mergeBuckets.forEach((meshes, key) => {
    if (meshes.length < 2) return;
    const merged = BABYLON.Mesh.MergeMeshes(meshes, true, true);
    if (merged) {
      merged.name = 'tr_merged_' + key;
      merged.parent = root;
      merged.isPickable = false;
      merged.checkCollisions = false;
    }
  });

  return root;
}
