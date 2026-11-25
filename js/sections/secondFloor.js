/**
 * secondFloor.js — University of Batangas LRC Second Floor Digital Twin
 *
 * Faithfully reproduces the Second Floor interior from:
 * - Walkthrough Video 1 (media_1794996522845_2ed5f2e8.mp4 00:00–00:17):
 *     Aluminum Glass ENTRANCE doors (EBSCO poster) -> Long North Promenade ->
 *     Discussion Room 3 (amber-wood & glass strip + long white table/chairs) ->
 *     Blue Two-Tier OPAC Carrel ("SILENCE") -> New Acquisitions enclosure & gate ->
 *     Rolling Blue/Grey 3-tier PC Cart -> White 2-Tier Circulation Counter -> NE Fire Exit.
 * - Walkthrough Video 2 (media_1794996540329_eb74f4b3.mp4 00:00–00:04):
 *     New Acquisitions enclosed partition ("NOTICE: PLEASE CHECK-OUT BOOKS..."),
 *     outward low mahogany display bookcase, slotted stacks, split AC & venetian blinds.
 * - Photo 1 (media_1794996545412_28556056.png):
 *     East Reading Wing (2 columns of 6-seat golden-oak tables + maroon chairs, window wall w/ ACs
 *     & shades, "SILENCE" triangle), central glossy floor aisle, White Faculty Area tables,
 *     numbered stacks #6/#12, and dark mahogany wood-paneled double-door South wall.
 * - Photo 2 (media_1794996550494_ec236d3a.png):
 *     White "FACULTY AREA" tables (maroon chairs + black wire-frame tan chairs),
 *     6 rows of "GENERAL CIRCULATION" slotted-steel stacks numbered 6..1, tilted atlas stand,
 *     and West Study Carrels + Oak Tables.
 * - Photo 3 (media_1794996555249_6a8297c2.png):
 *     West Reading Wing with green-glass corner control desk, tandem rows of mahogany
 *     Study Carrels + maroon chairs, long golden-oak tables, and exterior frosted window shades + ACs.
 *
 * Strictly zero student humanoids and zero personal bags (environment focus only).
 */

import {
  BW, WD, ED, CH, FLOOR_HEIGHT,
  Z_PART_S, Z_N_WALL, BD_MAX,
  X_W_WALL, X_W_MID, X_E_WALL,
} from '../layout/anchors.js';
import { registerPushDoor } from '../systems/doorSystem.js?v=12.49';

export function buildSecondFloor(scene, parent, existingRoot = null) {
  const root = existingRoot || new BABYLON.TransformNode('second_floor_interior', scene);
  if (parent && root.parent !== parent) root.parent = parent;
  root.metadata = { type: 'section', id: 'second_floor_hall', label: '2F Reading Hall & General Circulation' };

  // ── Material Palette ────────────────────────────────────────────────────────
  const mat = (name, r, g, b, { spec = 0.14, power = 24, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_sf_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
    m.maxSimultaneousLights = 4;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if (alpha < 1) { m.alpha = alpha; m.backFaceCulling = false; }
    return m;
  };

  const makeUnlitSignMat = (name, dt) => {
    const m = new BABYLON.StandardMaterial('mat_unlit_sf_' + name, scene);
    m.diffuseTexture  = dt;
    m.emissiveTexture = dt;
    m.emissiveColor   = new BABYLON.Color3(1, 1, 1);
    m.disableLighting = true;
    m.backFaceCulling = false;
    return m;
  };

  // Procedural Canvas2D smooth varnished wood-grain material generator (soft organic grain, zero harsh zebra stripes!)
  const makeWoodMat = (name, baseHex, lightRgba, darkRgba, { spec = 0.36, power = 48, emi = [0.05, 0.03, 0.01], vertical = false } = {}) => {
    const dt = new BABYLON.DynamicTexture('dt_sf_wood_' + name, { width: 256, height: 256 }, scene, false);
    const ctx = dt.getContext();
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    // Broad subtle varnished plywood tonal clouds
    const grad = vertical
      ? ctx.createLinearGradient(0, 0, 256, 0)
      : ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, darkRgba);
    grad.addColorStop(0.3, lightRgba);
    grad.addColorStop(0.65, darkRgba);
    grad.addColorStop(1.0, lightRgba);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    // Fine low-contrast organic wood fiber wisps
    for (let i = 0; i < 42; i++) {
      const pos = (i * 6 + ((i * 7) % 5)) % 256;
      ctx.fillStyle = (i % 2 === 0) ? darkRgba : lightRgba;
      const thickness = 1 + (i % 3);
      if (vertical) ctx.fillRect(pos, 0, thickness, 256);
      else          ctx.fillRect(0, pos, 256, thickness);
    }
    ctx.strokeStyle = darkRgba;
    ctx.lineWidth = 1.0;
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      const offset = 18 + k * 34;
      if (vertical) {
        ctx.moveTo(offset, 0);
        ctx.quadraticCurveTo(offset + ((k % 2 === 0) ? 9 : -9), 128, offset, 256);
      } else {
        ctx.moveTo(0, offset);
        ctx.quadraticCurveTo(128, offset + ((k % 2 === 0) ? 9 : -9), 256, offset);
      }
      ctx.stroke();
    }
    dt.update();
    dt.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    dt.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    const m = new BABYLON.StandardMaterial('mat_sf_w_' + name, scene);
    m.diffuseTexture = dt;
    m.specularColor  = new BABYLON.Color3(spec, spec, spec);
    m.specularPower  = power;
    m.emissiveColor  = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    m.maxSimultaneousLights = 4;
    return m;
  };

  // Sunlit translucent frosted roller-blind texture (Photos 1 & 3 — warm daylight gradient + backlit pane silhouettes)
  const makeSunlitRollerShadeMat = (name) => {
    const dt = new BABYLON.DynamicTexture('dt_sf_shade_' + name, { width: 512, height: 256 }, scene, false);
    const ctx = dt.getContext();
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#ead9c7');
    grad.addColorStop(0.45, '#f6ebe0');
    grad.addColorStop(0.85, '#eee0d0');
    grad.addColorStop(1.0, '#d8c9ba');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    // Faint backlit silhouettes of exterior window panes & jalousie slats behind translucent fabric
    ctx.fillStyle = 'rgba(130, 110, 95, 0.13)';
    for (let y = 18; y < 236; y += 22) ctx.fillRect(0, y, 512, 3);
    for (let x = 0; x < 512; x += 128) ctx.fillRect(x, 0, 6, 256);
    // Crisp roller-blind panel vertical seam + chrome weighted bottom bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(255, 0, 2, 256);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 242, 512, 10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 251, 512, 5);
    dt.update();
    dt.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    dt.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    dt.uScale = 5;
    const m = new BABYLON.StandardMaterial('mat_sf_shade_' + name, scene);
    m.diffuseTexture = dt;
    m.specularColor  = new BABYLON.Color3(0.08, 0.08, 0.08);
    m.specularPower  = 18;
    m.emissiveColor  = new BABYLON.Color3(0.24, 0.21, 0.18);
    m.maxSimultaneousLights = 4;
    return m;
  };

  const creamWall    = mat('cream_wall',   0.94, 0.93, 0.89, { spec: 0.06, emi: [0.11, 0.11, 0.10] });
  const warmWhite    = mat('warm_white',   0.96, 0.96, 0.95, { spec: 0.14, power: 24, emi: [0.10, 0.10, 0.10] });
  const amberWood    = makeWoodMat('amber_wood', '#be7b32', 'rgba(255, 224, 175, 0.08)', 'rgba(92, 46, 8, 0.09)',  { spec: 0.44, power: 58, emi: [0.06, 0.04, 0.01], vertical: true });
  const oakWood      = makeWoodMat('oak_wood',   '#ad6c35', 'rgba(255, 220, 180, 0.07)', 'rgba(80, 38, 10, 0.09)', { spec: 0.34, power: 50, emi: [0.05, 0.03, 0.01], vertical: false });
  const mahoganyWood = makeWoodMat('mahogany',   '#722d1b', 'rgba(180, 95, 65, 0.07)',   'rgba(40, 12, 5, 0.11)',  { spec: 0.30, power: 46, emi: [0.05, 0.02, 0.01], vertical: true });
  const darkWoodTrim = mat('dark_trim',    0.28, 0.13, 0.06, { spec: 0.18, power: 24 });
  const laminateWht  = mat('lam_white',    0.92, 0.93, 0.94, { spec: 0.32, power: 40, emi: [0.08, 0.08, 0.08] }); // White Faculty Area & Circulation desks
  const matteBlack   = mat('matte_black',  0.10, 0.11, 0.13, { spec: 0.32, power: 32 });
  const steelGrey    = mat('steel_grey',   0.64, 0.67, 0.70, { spec: 0.38, power: 36, emi: [0.08, 0.08, 0.09] }); // Slotted steel stacks
  const darkMetal    = mat('dark_metal',   0.32, 0.35, 0.38, { spec: 0.35, power: 32 });
  const alumMat      = mat('alum_silver',  0.80, 0.82, 0.85, { spec: 0.85, power: 64, emi: [0.09, 0.09, 0.10] });
  const chromeMat    = mat('chrome_steel', 0.86, 0.88, 0.92, { spec: 0.92, power: 64, emi: [0.10, 0.10, 0.11] });
  const brassMat     = mat('brass_gold',   0.82, 0.66, 0.24, { spec: 0.85, power: 64, emi: [0.08, 0.06, 0.02] });
  const fireRedMat   = mat('fire_red',     0.78, 0.09, 0.09, { spec: 0.60, power: 48, emi: [0.08, 0.01, 0.01] });
  const plantLeafMat = mat('plant_leaf',   0.14, 0.42, 0.18, { spec: 0.16, power: 20, emi: [0.02, 0.06, 0.02] });
  const blueLamMat   = mat('opac_blue',    0.14, 0.36, 0.68, { spec: 0.30, power: 32 });
  const blueTentMat  = mat('tent_blue',    0.16, 0.48, 0.80, { spec: 0.18, power: 20 });
  const maroonChair  = mat('maroon_chr',   0.46, 0.06, 0.13, { spec: 0.45, power: 64, emi: [0.04, 0.01, 0.01] }); // Glossy molded maroon monobloc chairs
  const tanPadMat    = mat('tan_pad',      0.72, 0.50, 0.28, { spec: 0.22, power: 24 }); // Black wire-frame tan Faculty chairs
  const stairStepMat = mat('stair_cream',  0.89, 0.83, 0.73, { spec: 0.15, power: 20 });
  const rollerShade  = makeSunlitRollerShadeMat('main'); // Sunlit frosted horizontal window roller blinds
  const glassMat     = mat('glass_clear',  0.86, 0.93, 0.97, { spec: 0.90, power: 64, alpha: 0.18 });
  const greenGlass   = mat('glass_green',  0.64, 0.88, 0.78, { spec: 0.90, power: 64, alpha: 0.54 });
  const trofferGlow  = mat('trof_glow',    0.98, 0.99, 1.0,  { emi: [0.94, 0.96, 1.0] });

  const sfName = (n) => (n.startsWith('sf_') ? n : 'sf_' + n);

  const box = (name, w, h, d, cx, cy, cz, m, coll = false, par = root) => {
    const b = BABYLON.MeshBuilder.CreateBox(sfName(name), { width: w, height: h, depth: d }, scene);
    b.parent = par;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = m;
    b.checkCollisions = coll;
    return b;
  };

  const cyl = (name, dTop, dBot, h, cx, cy, cz, m, coll = false, par = root, tess = 18) => {
    const c = BABYLON.MeshBuilder.CreateCylinder(sfName(name), {
      diameterTop: dTop, diameterBottom: dBot, height: h, tessellation: tess,
    }, scene);
    c.parent = par;
    c.position = new BABYLON.Vector3(cx, cy, cz);
    c.material = m;
    c.checkCollisions = coll;
    return c;
  };

  const plane = (name, w, h, cx, cy, cz, rotY, m, par = root) => {
    const p = BABYLON.MeshBuilder.CreatePlane(sfName(name), { width: w, height: h }, scene);
    p.parent = par;
    p.position = new BABYLON.Vector3(cx, cy, cz);
    p.rotation.y = rotY;
    p.material = m;
    return p;
  };

  // Louvered white/silver window-AC grille face texture (Photos 1 & 3 — replaces dark monitor-like rectangles)
  const dtWinAc = new BABYLON.DynamicTexture('dt_sf_win_ac', { width: 256, height: 160 }, scene, false);
  {
    const ac = dtWinAc.getContext();
    ac.fillStyle = '#e5e7eb'; ac.fillRect(0, 0, 256, 160);
    ac.strokeStyle = '#9ca3af'; ac.lineWidth = 4; ac.strokeRect(4, 4, 248, 152);
    // Left intake horizontal vent louvers (70% width)
    for (let y = 16; y < 146; y += 10) {
      ac.fillStyle = '#6b7280'; ac.fillRect(14, y, 166, 4);
      ac.fillStyle = '#f3f4f6'; ac.fillRect(14, y + 4, 166, 3);
    }
    // Right discharge vent & control dials
    ac.fillStyle = '#cbd5e1'; ac.fillRect(190, 14, 54, 72);
    for (let x = 196; x < 240; x += 9) { ac.fillStyle = '#475569'; ac.fillRect(x, 18, 3, 64); }
    ac.fillStyle = '#374151';
    ac.fillRect(196, 102, 18, 18);
    ac.fillRect(220, 102, 18, 18);
    ac.fillStyle = '#94a3b8'; ac.fillRect(196, 130, 42, 10);
    dtWinAc.update();
  }
  const winAcFaceMat = new BABYLON.StandardMaterial('mat_sf_win_ac_face', scene);
  winAcFaceMat.diffuseTexture = dtWinAc;
  winAcFaceMat.emissiveColor  = new BABYLON.Color3(0.24, 0.24, 0.25);
  winAcFaceMat.specularColor  = new BABYLON.Color3(0.16, 0.16, 0.16);
  winAcFaceMat.maxSimultaneousLights = 4;

  // Sign texture builders
  const makeRedHeaderSignMat = (name, text, { w = 512, h = 128, font = '900 44px "Arial Narrow", Arial, sans-serif' } = {}) => {
    const dt = new BABYLON.DynamicTexture('dt_sf_' + name, { width: w, height: h }, scene, false);
    const ctx = dt.getContext();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 8;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#b91c1c';
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2);
    dt.update();
    return makeUnlitSignMat(name, dt);
  };

  const makeHangingSign = (name, text, x, y, z, width = 0.68, rotY = 0) => {
    const sMat = makeRedHeaderSignMat(name, text);
    box(`${name}_brd`, width, 0.16, 0.02, x, y, z, warmWhite, false);
    const off = 0.013;
    const rad = rotY;
    const dx = Math.sin(rad) * off;
    const dz = Math.cos(rad) * off;
    plane(`${name}_f`, width - 0.02, 0.14, x - dx, y, z - dz, rotY, sMat);
    plane(`${name}_b`, width - 0.02, 0.14, x + dx, y, z + dz, rotY + Math.PI, sMat);
    const wX = Math.cos(rad) * (width * 0.34);
    const wZ = -Math.sin(rad) * (width * 0.34);
    const dropH = Math.max(0.18, CH - y - 0.06);
    cyl(`${name}_w1`, 0.005, 0.005, dropH, x - wX, y + dropH / 2 + 0.06, z - wZ, chromeMat, false);
    cyl(`${name}_w2`, 0.005, 0.005, dropH, x + wX, y + dropH / 2 + 0.06, z + wZ, chromeMat, false);
  };

  // Reusable molded armless maroon monobloc chair (Photos 1–3: contoured reclined backrest + splayed tapered legs!)
  const addMaroonMonoblocChair = (pfx, cx, cz, rotY, par = root) => {
    const ch = new BABYLON.TransformNode('sf_ch_' + pfx, scene);
    ch.parent = par;
    ch.position = new BABYLON.Vector3(cx, 0, cz);
    ch.rotation.y = rotY;
    // Molded seat pan + subtle recessed apron skirt
    box(`${pfx}_seat`,  0.40, 0.028, 0.39, 0, 0.445, 0, maroonChair, false, ch);
    box(`${pfx}_apron`, 0.36, 0.036, 0.35, 0, 0.415, 0, maroonChair, false, ch);
    // Reclined contoured backrest assembly (armless monobloc silhouette with ergonomic vertical vent slots)
    const br = new BABYLON.TransformNode('sf_chbr_' + pfx, scene);
    br.parent = ch;
    br.position = new BABYLON.Vector3(0, 0.45, -0.175);
    br.rotation.x = -0.14;
    box(`${pfx}_bstL`,  0.044, 0.36, 0.022, -0.165, 0.18, 0, maroonChair, false, br);
    box(`${pfx}_bstR`,  0.044, 0.36, 0.022,  0.165, 0.18, 0, maroonChair, false, br);
    box(`${pfx}_bmid`,  0.068, 0.22, 0.018,  0,     0.12, 0, maroonChair, false, br);
    box(`${pfx}_btop`,  0.37,  0.14, 0.022,  0,     0.31, 0, maroonChair, false, br);
    const crest = cyl(`${pfx}_bcr`, 0.026, 0.026, 0.36, 0, 0.382, 0, maroonChair, false, br, 8);
    crest.rotation.z = Math.PI / 2;
    // 4 slightly splayed tapered molded legs
    for (const [lx, lz, rx, rz] of [
      [-0.165, -0.155, -0.09, -0.07], [ 0.165, -0.155, -0.09,  0.07],
      [-0.165,  0.155,  0.08, -0.07], [ 0.165,  0.155,  0.08,  0.07],
    ]) {
      const lg = cyl(`${pfx}_lg_${lx}_${lz}`, 0.030, 0.018, 0.44, lx, 0.215, lz, maroonChair, false, ch, 8);
      lg.rotation.x = rx;
      lg.rotation.z = rz;
    }
  };

  const addFacultyWireChair = (pfx, cx, cz, rotY, par = root) => {
    const ch = new BABYLON.TransformNode('sf_wch_' + pfx, scene);
    ch.parent = par;
    ch.position = new BABYLON.Vector3(cx, 0, cz);
    ch.rotation.y = rotY;
    box(`${pfx}_seat`, 0.44, 0.045, 0.42, 0, 0.45, 0, tanPadMat, false, ch);
    box(`${pfx}_bpad`, 0.34, 0.34, 0.035, 0, 0.72, -0.18, tanPadMat, false, ch);
    for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) {
      cyl(`${pfx}_lg_${lx}_${lz}`, 0.02, 0.02, 0.44, lx, 0.22, lz, matteBlack, false, ch, 8);
    }
    cyl(`${pfx}_postL`, 0.02, 0.02, 0.46, -0.19, 0.68, -0.19, matteBlack, false, ch, 8);
    cyl(`${pfx}_postR`, 0.02, 0.02, 0.46,  0.19, 0.68, -0.19, matteBlack, false, ch, 8);
    const arch = cyl(`${pfx}_arch`, 0.38, 0.38, 0.025, 0, 0.90, -0.19, matteBlack, false, ch, 18);
    arch.rotation.x = Math.PI / 2;
  };

  const addPaddedBlackChair = (pfx, cx, cz, rotY, par = root) => {
    const ch = new BABYLON.TransformNode('sf_bch_' + pfx, scene);
    ch.parent = par;
    ch.position = new BABYLON.Vector3(cx, 0, cz);
    ch.rotation.y = rotY;
    box(`${pfx}_seat`, 0.43, 0.045, 0.41, 0, 0.45, 0, matteBlack, false, ch);
    for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
      cyl(`${pfx}_lg_${lx}_${lz}`, 0.022, 0.022, 0.44, lx, 0.22, lz, matteBlack, false, ch, 8);
    }
    box(`${pfx}_brect`, 0.38, 0.24, 0.036, 0, 0.67, -0.18, matteBlack, false, ch);
    const arch = cyl(`${pfx}_barch`, 0.38, 0.38, 0.036, 0, 0.79, -0.18, matteBlack, false, ch, 18);
    arch.rotation.x = Math.PI / 2;
  };

  // Readable blue/white "FACULTY AREA" acrylic table tent texture (Photo 2)
  const dtFacTent = new BABYLON.DynamicTexture('dt_sf_fac_tent', { width: 256, height: 96 }, scene, false);
  {
    const tc = dtFacTent.getContext();
    tc.fillStyle = '#0369a1'; tc.fillRect(0, 0, 256, 96);
    tc.fillStyle = '#ffffff'; tc.fillRect(10, 12, 236, 72);
    tc.strokeStyle = '#0284c7'; tc.lineWidth = 5; tc.strokeRect(14, 16, 228, 64);
    tc.fillStyle = '#0369a1'; tc.font = '900 28px Arial, sans-serif';
    tc.textAlign = 'center'; tc.textBaseline = 'middle';
    tc.fillText('FACULTY AREA', 128, 49);
    dtFacTent.update();
  }
  const facTentSignMat = makeUnlitSignMat('fac_tent', dtFacTent);

  // Reusable 6-seat rectangular study table (used in Golden Oak wings & White Faculty Area)
  const buildStudyTable = (name, tx, tz, topMat, panelMat, chairType = 'maroon', { w = 1.38, l = 2.46, rotY = 0, deskTent = false } = {}) => {
    const tn = new BABYLON.TransformNode('sf_tbl_' + name, scene);
    tn.parent = root;
    tn.position = new BABYLON.Vector3(tx, 0, tz);
    tn.rotation.y = rotY;
    const h = 0.75;
    box(`${name}_top`,   w, 0.038, l, 0, h - 0.019, 0, topMat, true, tn);
    box(`${name}_aprn`,  w - 0.10, 0.045, l - 0.10, 0, h - 0.06, 0, panelMat, false, tn);
    box(`${name}_panN`,  w - 0.08, h - 0.04, 0.04, 0, (h - 0.04) / 2,  l / 2 - 0.07, panelMat, true, tn);
    box(`${name}_panS`,  w - 0.08, h - 0.04, 0.04, 0, (h - 0.04) / 2, -l / 2 + 0.07, panelMat, true, tn);
    box(`${name}_mod`,   0.03, 0.42, l - 0.18, 0, h - 0.25, 0, panelMat, false, tn);
    box(`${name}_footN`, w - 0.06, 0.018, 0.055, 0, 0.009,  l / 2 - 0.07, darkMetal, false, tn);
    box(`${name}_footS`, w - 0.06, 0.018, 0.055, 0, 0.009, -l / 2 + 0.07, darkMetal, false, tn);

    const chairZs = chairType === 'wire' ? [-0.58, 0.58] : [-0.78, 0, 0.78];
    chairZs.forEach((cz, idx) => {
      const fn = chairType === 'wire' ? addFacultyWireChair : addMaroonMonoblocChair;
      fn(`${name}_w_${idx}`, -w / 2 - 0.14, cz,  Math.PI / 2, tn);
      fn(`${name}_e_${idx}`,  w / 2 + 0.14, cz, -Math.PI / 2, tn);
    });

    if (deskTent) {
      box(`${name}_tent`, 0.12, 0.12, 0.34, 0, h + 0.06, 0, blueTentMat, false, tn);
      plane(`${name}_tent_w`, 0.32, 0.11, -0.063, h + 0.06, 0,  Math.PI / 2, facTentSignMat, tn);
      plane(`${name}_tent_e`, 0.32, 0.11,  0.063, h + 0.06, 0, -Math.PI / 2, facTentSignMat, tn);
    }
    return tn;
  };

  // ── 1. Smooth Pale Sage-Grey Glossy Vinyl Floor Overlay (Y = 0.012, dedicated DynamicTexture per patch!) ──
  const buildEpoxyVinylFloor = () => {
    const addPatch = (name, x1, x2, z1, z2) => {
      const w = Math.abs(x2 - x1);
      const d = Math.abs(z2 - z1);
      // Create a dedicated DynamicTexture per patch (avoids DynamicTexture.clone() returning unready textures!)
      const tex = new BABYLON.DynamicTexture('dt_sf_epoxy_' + name, { width: 512, height: 512 }, scene, false);
      const ctx = tex.getContext();
      ctx.fillStyle = '#c4cdc5'; // Authentic pale sage-grey smooth epoxy vinyl (Photos 1–3 & Videos 1–2)
      ctx.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 64) {
        ctx.fillStyle = (y % 128 === 0) ? 'rgba(255,255,255,0.035)' : 'rgba(60,72,62,0.025)';
        ctx.fillRect(0, y, 512, 64);
      }
      ctx.fillStyle = '#aeb8af';
      ctx.fillRect(0, 0, 512, 2);
      ctx.fillRect(0, 0, 2, 512);
      tex.update();
      tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
      tex.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
      tex.uScale = w / 4.2;
      tex.vScale = d / 4.2;

      const fMat = new BABYLON.StandardMaterial('mat_sf_fl_' + name, scene);
      fMat.diffuseTexture = tex;
      fMat.diffuseColor   = new BABYLON.Color3(0.94, 0.95, 0.94);
      fMat.specularColor  = new BABYLON.Color3(0.16, 0.18, 0.16);
      fMat.specularPower  = 24;
      fMat.emissiveColor  = new BABYLON.Color3(0.24, 0.25, 0.24);
      fMat.maxSimultaneousLights = 4;
      const g = BABYLON.MeshBuilder.CreateGround('sf_epoxy_' + name, { width: w, height: d }, scene);
      g.parent = root;
      g.position = new BABYLON.Vector3((x1 + x2) / 2, 0.012, (z1 + z2) / 2);
      g.material = fMat;
      g.checkCollisions = false;
      g.receiveShadows  = true;
    };

    addPatch('w', -17.33, -1.33, 5.15, 29.01);
    addPatch('m',  -1.33,  7.57, 0.00, 29.01);
    addPatch('e',   7.57, 17.33, 3.24, 29.01);
  };
  buildEpoxyVinylFloor();

  // ── 2. West Stairwell Landing Box Room & Aluminum Double Glass "ENTRANCE" (Protrudes East to X = -7.72 — Exact User Coordinate & Photo!) ──
  const ENT_WALL_X = -7.72;
  const buildStairwellAndEntrance = () => {
    const px = ENT_WALL_X; // -7.72 (aligns Entrance Wall & Dewey chart directly at head of West Wing aisle!)

    // Guardrails on West edge of descending stairs (clean open tubular chrome rail tucked at Z = 27.15..28.85)
    box('sf_stairN_well_rail_w', 0.045, 0.045, 1.70, -12.90, 0.94, 28.00, chromeMat, true);
    box('sf_stairN_well_mid_w',  0.035, 0.035, 1.70, -12.90, 0.50, 28.00, chromeMat, false);
    for (const pz of [27.18, 28.00, 28.82]) {
      cyl(`sf_stairN_post_${pz}`, 0.022, 0.022, 0.94, -12.90, 0.47, pz, chromeMat, false, root, 8);
    }
    box('sf_stairS_well_rail_w', 0.045, 0.045, 2.20, -12.90, 0.94,  6.25, chromeMat, true);
    for (let s = 0; s < 5; s++) {
      box(`sf_stairN_step_${s}`, 1.48, 0.04, 0.28, -12.10, -s * 0.16, 27.50 + s * 0.28, stairStepMat, false);
      box(`sf_stairS_step_${s}`, 1.48, 0.04, 0.28, -12.10, -s * 0.16,  6.50 - s * 0.28, stairStepMat, false);
    }

    // North Foyer Wall & Aluminum Double Glass ENTRANCE Doorway (X = -7.72, Z = 22.95 -> 25.21 — aligned 100% pantay with EXIT!)
    // Open South leaf (Z = 22.95 -> 24.08, center 23.52) shoots dead-straight down the unobstructed North Promenade into EXIT!
    const dS = 22.95;
    const dN = 25.21;
    const dMid = (dS + dN) / 2; // 24.08
    const dSpan = dN - dS;      // 2.26m
    const dH = 2.38;

    // Enclosed 2F Stairwell Landing Box Room (X = -16.10 -> -7.64 miter-sealed corner, Z = 22.05 -> 28.95)
    // Protrudes 5.96 m East of the West Exterior Window Wall (X = -13.60), forming the solid back wall behind BOTH West Reading Wing table rows & PC desk!
    const boxXMin = -16.10;
    const boxXMax = px + 0.08; // -7.64 (flush with East plaster face of sf_ent_wall_s — zero corner notch!)
    const boxW    = boxXMax - boxXMin; // 8.46 m
    const boxMidX = (boxXMin + boxXMax) / 2; // -11.87
    const boxZMin = 22.05; // 1.15 m South of ENTRANCE door (dS = 23.20) -> creates the solid Dewey wall beside the door!
    const boxZMax = 28.95; // flush inside North perimeter wall
    const boxD    = boxZMax - boxZMin; // 6.90 m
    const boxMidZ = (boxZMin + boxZMax) / 2; // 25.50

    // South wall closing the Box Room & forming the North back wall behind BOTH West Wing table columns & recessed NW Entrance Alcove (miter-sealed at X = -7.64!)
    box('sf_foyer_wall_s',  boxW, CH, 0.16, boxMidX, CH / 2, boxZMin, creamWall, true);
    box('sf_foyer_base_s',  boxW - 0.16, 0.10, 0.04, boxMidX - 0.08, 0.05, boxZMin + 0.09, darkWoodTrim, false);
    box('sf_foyer_crown_s', boxW - 0.16, 0.08, 0.06, boxMidX - 0.08, CH - 0.04, boxZMin + 0.09, darkWoodTrim, false);
    // Exterior trim on South face of Box Room wall facing into the spacious West Reading Wing alcove (X = -15.60 -> -7.65 — zero overhang!)
    const alcSpan = (px + 0.07) - (-15.60);
    const alcMidX = (px + 0.07 + (-15.60)) / 2;
    box('sf_alcove_base_n',  alcSpan, 0.08, 0.03, alcMidX, 0.04, boxZMin - 0.085, darkWoodTrim, false);
    box('sf_alcove_crown_n', alcSpan, 0.06, 0.03, alcMidX, CH - 0.03, boxZMin - 0.085, darkWoodTrim, false);

    // West wall closing the back of the box room
    box('sf_foyer_wall_w',  0.16, CH, boxD + 0.16, boxXMin, CH / 2, boxMidZ, creamWall, true);
    box('sf_foyer_base_w',  0.04, 0.10, boxD, boxXMin + 0.09, 0.05, boxMidZ, darkWoodTrim, false);
    box('sf_foyer_crown_w', 0.06, 0.08, boxD, boxXMin + 0.09, CH - 0.04, boxMidZ, darkWoodTrim, false);

    // North interior wall liner + trim + "STAIRS TO 1F" sign above descending North stairwell
    box('sf_foyer_wall_n',  boxW, CH, 0.12, boxMidX, CH / 2, boxZMax, creamWall, true);
    box('sf_foyer_base_n',  boxW, 0.10, 0.04, boxMidX, 0.05, boxZMax - 0.07, darkWoodTrim, false);
    box('sf_foyer_crown_n', boxW, 0.08, 0.06, boxMidX, CH - 0.04, boxZMax - 0.07, darkWoodTrim, false);
    const stairsDownSignMat = makeRedHeaderSignMat('sf_stairs_down', 'STAIRS TO 1F', { w: 320, h: 96, font: '900 34px Arial, sans-serif' });
    plane('sf_foyer_stairs_sign', 0.62, 0.19, -12.10, 2.25, boxZMax - 0.07, 0, stairsDownSignMat);

    // Matching East-side trim on sf_ent_wall_n & sf_ent_wall_s facing into the box room
    const eWallLen = boxZMax - dN;
    const eWallMid = (dN + boxZMax) / 2;
    box('sf_foyer_base_e',  0.04, 0.10, eWallLen, px - 0.09, 0.05, eWallMid, darkWoodTrim, false);
    box('sf_foyer_crown_e', 0.06, 0.08, eWallLen, px - 0.09, CH - 0.04, eWallMid, darkWoodTrim, false);
    // Solid Entrance South Wing Wall immediately right of the glass door (X = -7.72, Z = 21.97 -> 23.20 miter-sealed! Holds Dewey Chart & rotary switches!)
    const entSDepth = dS - (boxZMin - 0.08); // 1.23 m (flush with South outer face of sf_foyer_wall_s!)
    const entSMidZ  = ((boxZMin - 0.08) + dS) / 2; // 22.585
    box('sf_ent_wall_s',       0.16, CH, entSDepth, px, CH / 2, entSMidZ, creamWall, true);
    box('sf_ent_base_s',       0.025, 0.08, entSDepth, px + 0.085, 0.04, entSMidZ, darkWoodTrim, false);
    box('sf_foyer_base_es',    0.04, 0.10, dS - boxZMin, px - 0.09, 0.05, (boxZMin + dS) / 2, darkWoodTrim, false);
    box('sf_foyer_crown_es',   0.06, 0.08, dS - boxZMin, px - 0.09, CH - 0.04, (boxZMin + dS) / 2, darkWoodTrim, false);
    box('sf_ent_wall_s_swbox', 0.08, 0.16, 0.05, px, 1.00, boxZMin - 0.09, warmWhite, false); // side edge junction switch (Photo!)

    // Four bright recessed ceiling fluorescent fixtures evenly illuminating the wider stairwell vestibule box room
    for (const [idx, lx, lz] of [[1, -13.80, 24.40], [2, -13.80, 27.30], [3, -9.60, 24.40], [4, -9.60, 27.30]]) {
      box(`sf_foyer_light_fr_${idx}`, 1.34, 0.025, 0.28, lx, CH - 0.015, lz, darkWoodTrim, false);
      box(`sf_foyer_light_${idx}`,    1.24, 0.022, 0.20, lx, CH - 0.020, lz, trofferGlow, false);
    }

    // Wall segments closing the North stairwell north & south of the ENTRANCE door
    box('sf_ent_wall_n', 0.16, CH, 29.01 - dN, px, CH / 2, (dN + 29.01) / 2, creamWall, true);
    box('sf_ent_lintel', 0.16, CH - dH, dSpan + 0.12, px, dH + (CH - dH) / 2, dMid, creamWall, true);

    // "ENTRANCE" red sign on the OUTSIDE (West stairwell face) only — inside face holds the white air-curtain blower (Video 1 00:00 vs 00:06!)
    const entSignMat = makeRedHeaderSignMat('sf_entrance', 'ENTRANCE', { w: 256, h: 96, font: '900 38px Arial, sans-serif' });
    plane('sf_ent_sign_w', 0.48, 0.16, px - 0.085, dH + 0.24, dMid, Math.PI / 2, entSignMat);

    // Aluminum door frame + full 4-sided aluminum pushbar leaves
    box('sf_ent_jamb_n', 0.14, dH, 0.06, px, dH / 2, dN - 0.03, alumMat, true);
    box('sf_ent_jamb_s', 0.14, dH, 0.06, px, dH / 2, dS + 0.03, alumMat, true);
    box('sf_ent_hdr',    0.14, 0.06, dSpan, px, dH - 0.03, dMid, alumMat, false);

    // Left (North) push-open aluminum door leaf + Maroon/Gold EBSCO EBOOKS poster (hinged at North jamb Z = 25.15!)
    const leafW = (dSpan - 0.12) / 2; // 1.07m
    const nHingeZ = dN - 0.06;        // 25.15
    const nEntPivot = new BABYLON.TransformNode('push_door_2f_ent_n', scene);
    nEntPivot.parent = root;
    nEntPivot.position = new BABYLON.Vector3(px, 0, nHingeZ);
    const nLocalZ = -leafW / 2;
    box('sf_ent_leafL_gls',   0.03, dH - 0.16, leafW - 0.10, 0, dH / 2, nLocalZ, glassMat, false, nEntPivot);
    box('sf_ent_leafL_st1',   0.06, dH, 0.055, 0, dH / 2, -0.03,            alumMat, false, nEntPivot);
    box('sf_ent_leafL_st2',   0.06, dH, 0.055, 0, dH / 2, -leafW + 0.03,    alumMat, false, nEntPivot);
    box('sf_ent_leafL_top',   0.06, 0.06, leafW, 0, dH - 0.06, nLocalZ, alumMat, false, nEntPivot);
    box('sf_ent_leafL_bar',   0.06, 0.07, leafW, 0, 1.04, nLocalZ,      alumMat, false, nEntPivot);
    box('sf_ent_leafL_bot',   0.06, 0.11, leafW, 0, 0.055, nLocalZ,     alumMat, false, nEntPivot);

    const dtEbsco = new BABYLON.DynamicTexture('dt_sf_ent_ebsco', { width: 256, height: 340 }, scene, false);
    const eb = dtEbsco.getContext();
    eb.fillStyle = '#581c2b'; eb.fillRect(0, 0, 256, 340);
    eb.fillStyle = '#f59e0b'; eb.fillRect(10, 10, 236, 48);
    eb.fillStyle = '#ffffff'; eb.font = 'bold 20px Arial, sans-serif'; eb.textAlign = 'center';
    eb.fillText('LIBRARY RESOURCES', 128, 42);
    eb.fillStyle = '#fef3c7'; eb.fillRect(24, 74, 96, 120); eb.fillRect(136, 74, 96, 120);
    eb.fillRect(24, 210, 208, 108);
    eb.fillStyle = '#7c2d12'; eb.font = 'bold 15px Arial, sans-serif';
    eb.fillText('EBSCO & DIGITAL PORTALS', 128, 268);
    dtEbsco.update();
    plane('sf_ent_poster',      0.42, 0.56, -0.022, 1.54, nLocalZ, Math.PI / 2, makeUnlitSignMat('ent_ebsco', dtEbsco), nEntPivot);
    box('sf_ent_poster_back',   0.004, 0.56, 0.42, -0.017, 1.54, nLocalZ, laminateWht, false, nEntPivot);

    registerPushDoor(scene, {
      id: 'sf_entrance_north_leaf',
      pivot: nEntPivot,
      floor: 1,
      centerX: px,
      centerZ: nHingeZ - leafW / 2,
      normalX: 1,
      normalZ: 0,
      halfSpan: leafW / 2,
      closedAngle: 0,
      pushPositiveAngle: -1.42, // pushing East (+X) swings local -Z leaf East (+X)
      pushNegativeAngle:  1.42, // pushing West (-X) swings local -Z leaf West (-X)
    });

    // Right (South) leaf swung inward (+X) along Z = 23.00 (100% clear straight shot down Z = 23.52 to aligned EXIT open South leaf!)
    const sLeafOpenZ = dS + 0.05; // 23.00
    const sLeafX0 = px + 0.055;
    const sLeafX  = sLeafX0 + leafW / 2;
    box('sf_ent_leafR_gls', leafW - 0.11, dH - 0.17, 0.028, sLeafX, dH / 2, sLeafOpenZ, glassMat, false);
    box('sf_ent_leafR_st1', 0.055, dH, 0.06, sLeafX0 + 0.027, dH / 2, sLeafOpenZ, alumMat, false);
    box('sf_ent_leafR_st2', 0.055, dH, 0.06, sLeafX0 + leafW - 0.027, dH / 2, sLeafOpenZ, alumMat, false);
    box('sf_ent_leafR_top', leafW, 0.065, 0.06, sLeafX, dH - 0.032, sLeafOpenZ, alumMat, false);
    box('sf_ent_leafR_bot', leafW, 0.11,  0.06, sLeafX, 0.055, sLeafOpenZ, alumMat, false);
    box('sf_ent_leafR_bar', leafW, 0.07,  0.06, sLeafX, 1.04, sLeafOpenZ, alumMat, false);
    // "EBSCO EBOOKS / SCAN ME" QR sheet taped cleanly inside open entrance door glass
    const dtDoorQr = new BABYLON.DynamicTexture('dt_sf_door_qr', { width: 192, height: 256 }, scene, false);
    {
      const dq = dtDoorQr.getContext();
      dq.fillStyle = '#ffffff'; dq.fillRect(0, 0, 192, 256);
      dq.fillStyle = '#d97706'; dq.fillRect(0, 0, 192, 34);
      dq.fillStyle = '#ffffff'; dq.font = 'bold 16px Arial, sans-serif'; dq.textAlign = 'center';
      dq.fillText('EBSCO EBOOKS', 96, 23);
      dq.fillStyle = '#111827';
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) if ((r + c) % 2 === 0 || r === 0 || r === 5 || c === 0 || c === 5) dq.fillRect(48 + c * 16, 52 + r * 16, 12, 12);
      dq.fillStyle = '#475569'; dq.font = 'bold 12px Arial, sans-serif';
      dq.fillText('SCAN ME', 96, 178);
      dtDoorQr.update();
    }
    plane('sf_ent_leafL_qr',    0.24, 0.32, sLeafX, 1.48, sLeafOpenZ + 0.020, Math.PI, makeUnlitSignMat('door_qr_2f', dtDoorQr));
    box('sf_ent_leafL_qr_back', 0.24, 0.32, 0.004, sLeafX, 1.48, sLeafOpenZ + 0.015, laminateWht, false);
    box('sf_ent_aircurtain', 0.22, 0.20, 1.10, px + 0.14, dH + 0.14, dMid, warmWhite, false);
    box('sf_ent_air_grille', 0.02, 0.12, 0.96, px + 0.255, dH + 0.12, dMid, matteBlack, false);

    // West Exterior Window Wall positioned spaciously at X = -15.60 (7.88 m West Wing width to ENT_WALL_X = -7.72 — airy & uncluttered!)
    // Clean light plaster wall + silver aluminum sill & roller-blind valance + sunlit frosted roller shades + 4 louvered window ACs
    const wWallX = -15.60;
    const wSpan  = 22.05 - 5.20; // 16.85 m
    const wMidZ  = (5.20 + 22.05) / 2; // 13.625
    box('sf_w_wall_low',  0.16, 1.02, wSpan, wWallX, 0.51, wMidZ, creamWall, true);
    box('sf_w_wall_high', 0.16, 0.88, wSpan, wWallX, CH - 0.44, wMidZ, creamWall, true);
    box('sf_w_wall_dado', 0.20, 0.036, wSpan, wWallX + 0.02, 1.02, wMidZ, alumMat, false);
    box('sf_w_wall_val',  0.19, 0.045, wSpan, wWallX + 0.02, 2.31, wMidZ, warmWhite, false);
    box('sf_w_wall_base', 0.19, 0.08, wSpan, wWallX + 0.02, 0.04, wMidZ, steelGrey, false);
    box('sf_w_win_shade', 0.06, 1.30, wSpan - 0.40, wWallX, 1.67, wMidZ - 0.08, rollerShade, true);
    // Subtle silver aluminum roller-blind dividers (Photo 3 right wall!)
    for (const wy of [1.05, 2.28]) {
      box(`sf_w_win_hbar_${wy}`, 0.08, 0.022, wSpan - 0.40, wWallX + 0.01, wy, wMidZ - 0.08, alumMat, false);
    }
    for (let wz = 6.8; wz < 21.5; wz += 1.8) {
      box(`sf_w_win_vbar_${wz.toFixed(1)}`, 0.08, 1.30, 0.02, wWallX + 0.01, 1.67, wz, alumMat, false);
    }
    for (const pz of [6.2, 10.0, 13.8, 17.6, 21.92]) {
      box(`sf_w_pil_${pz}`, 0.24, CH, 0.30, wWallX + 0.04, CH / 2, pz, creamWall, true);
    }
    for (const acz of [8.1, 11.9, 15.7, 19.6]) {
      box(`sf_w_ac_fr_${acz}`, 0.20, 0.46, 0.66, wWallX + 0.06, 2.34, acz, warmWhite, false);
      box(`sf_w_ac_gr_${acz}`, 0.10, 0.34, 0.54, wWallX + 0.13, 2.34, acz, steelGrey, false);
      plane(`sf_w_ac_face_${acz}`, 0.54, 0.34, wWallX + 0.184, 2.34, acz, -Math.PI / 2, winAcFaceMat);
      box(`sf_w_ac_sw_${acz}`, 0.04, 0.11, 0.08, wWallX + 0.09, 2.34, acz - 0.42, warmWhite, false);
      box(`sf_w_ac_cd_${acz}`, 0.02, 0.72, 0.02, wWallX + 0.09, 2.74, acz - 0.42, warmWhite, false);
    }
  };
  buildStairwellAndEntrance();

  // ── 3. North Corridor Suites (Z = 25.55 -> 29.01, X = -7.64 -> +17.33 — Flush from ENT_WALL_X = -7.72!) ──
  const buildNorthSuites = () => {
    // Bright Cream Plaster North Interior Wall Liner + Baseboard & Cornice spanning East of Entrance Box Room (-7.64 -> +17.33)
    const nSpanW = X_E_WALL - (ENT_WALL_X + 0.08); // 24.97 m
    const nMidX  = (ENT_WALL_X + 0.08 + X_E_WALL) / 2;
    box('sf_n_wall_liner', nSpanW, CH, 0.06, nMidX, CH / 2, Z_N_WALL - 0.03, creamWall, true);
    box('sf_n_wall_base',  nSpanW, 0.10, 0.05, nMidX, 0.05, Z_N_WALL - 0.07, darkWoodTrim, false);
    box('sf_n_wall_crown', nSpanW, 0.08, 0.06, nMidX, CH - 0.04, Z_N_WALL - 0.07, darkWoodTrim, false);

    // (A) DISCUSSION ROOM 3 (X = -7.64 -> -1.64, Z = 25.55 -> 28.95 — flush corner against ENT_WALL_X = -7.72!)
    // Wide-open 1.16 m entrance doorway (X = -3.60 -> -2.44) with swung-open honey-amber wood door leaf & modern collaborative study suite!
    const d3WallZ = 25.55;
    const d3X1 = ENT_WALL_X + 0.08; // -7.64 (exact flush join with East face of sf_ent_wall_n — zero corner gap!)
    const d3X2 = -1.64;
    const d3DoorX1 = -3.60;
    const d3DoorX2 = -2.44;
    const d3GlassSpan = d3DoorX1 - d3X1; // -7.64 -> -3.60 (4.04m)
    const d3GlassMid  = (d3DoorX1 + d3X1) / 2; // -5.62

    // West 3 glazed bays: Bottom honey wainscot (0..0.96), middle glass band (0.96..1.60), smooth glossy honey upper paneling (1.60..CH)
    box('sf_d3_bot_panel', d3GlassSpan, 0.96, 0.08, d3GlassMid, 0.48, d3WallZ, amberWood, true);
    box('sf_d3_glass',     d3GlassSpan, 0.64, 0.025, d3GlassMid, 1.28, d3WallZ, glassMat, true);
    box('sf_d3_top_panel', d3GlassSpan, CH - 1.60, 0.08, d3GlassMid, 1.60 + (CH - 1.60) / 2, d3WallZ, amberWood, true);
    box('sf_d3_base',      d3GlassSpan, 0.08, 0.10, d3GlassMid, 0.04, d3WallZ, darkWoodTrim, false);
    box('sf_d3_sill',      d3GlassSpan, 0.045, 0.10, d3GlassMid, 0.96, d3WallZ, darkWoodTrim, false);
    box('sf_d3_hdr_rail',  d3GlassSpan, 0.045, 0.10, d3GlassMid, 1.60, d3WallZ, darkWoodTrim, false);
    box('sf_d3_crown',     d3GlassSpan, 0.055, 0.10, d3GlassMid, CH - 0.028, d3WallZ, darkWoodTrim, false);
    for (const mx of [-7.605, -6.27, -4.93, -3.60]) {
      box(`sf_d3_mull_${mx}`, 0.07, CH, 0.10, mx, CH / 2, d3WallZ, darkWoodTrim, false);
    }

    // 4th full-height glazed bay EAST of Discussion Room 3 open doorway (X = -2.44 -> -1.64)
    const d3EastSpan = d3X2 - d3DoorX2; // 0.80 m
    const d3EastMid  = (d3DoorX2 + d3X2) / 2; // -2.04
    box('sf_d3_e4_bot',   d3EastSpan, 0.96, 0.08, d3EastMid, 0.48, d3WallZ, amberWood, true);
    box('sf_d3_e4_gls',   d3EastSpan, 0.64, 0.025, d3EastMid, 1.28, d3WallZ, glassMat, true);
    box('sf_d3_e4_top',   d3EastSpan, CH - 1.60, 0.08, d3EastMid, 1.60 + (CH - 1.60) / 2, d3WallZ, amberWood, true);
    box('sf_d3_e4_base',  d3EastSpan, 0.08, 0.10, d3EastMid, 0.04, d3WallZ, darkWoodTrim, false);
    box('sf_d3_e4_sill',  d3EastSpan, 0.045, 0.10, d3EastMid, 0.96, d3WallZ, darkWoodTrim, false);
    box('sf_d3_e4_hdr',   d3EastSpan, 0.045, 0.10, d3EastMid, 1.60, d3WallZ, darkWoodTrim, false);
    box('sf_d3_e4_crown', d3EastSpan, 0.055, 0.10, d3EastMid, CH - 0.028, d3WallZ, darkWoodTrim, false);
    box('sf_d3_mull_e4',  0.07, CH, 0.10, d3X2, CH / 2, d3WallZ, darkWoodTrim, false);
    box('sf_d3_mull_de',  0.07, CH, 0.10, d3DoorX2, CH / 2, d3WallZ, darkWoodTrim, false);

    // White electrical conduit & twin sockets along lower amber wainscot
    box('sf_d3_conduit_h', 2.00, 0.024, 0.024, -4.65, 0.24, d3WallZ - 0.045, warmWhite, false);
    box('sf_d3_conduit_v', 0.024, 2.95, 0.024, -2.42, 1.60, d3WallZ - 0.045, warmWhite, false);
    box('sf_d3_outlet',    0.12, 0.20, 0.03, -4.40, 0.34, d3WallZ - 0.05, laminateWht, false);
    box('sf_d3_outlet_2',  0.12, 0.20, 0.03, -2.04, 0.26, d3WallZ - 0.05, laminateWht, false);

    // Wide-Open 1.16m Entrance Doorway into Discussion Room 3 (X = -3.60 -> -2.44)
    const doorMid = (d3DoorX1 + d3DoorX2) / 2; // -3.02
    box('sf_d3_door_hdr', 1.20, CH - 2.18, 0.09, doorMid, 2.18 + (CH - 2.18) / 2, d3WallZ, amberWood, true);

    // Push-open Honey-Amber Wood Door Leaf — starts closed across the 1.16m frame & swings smoothly open when pushed!
    const d3DoorPivot = new BABYLON.TransformNode('push_door_2f_d3', scene);
    d3DoorPivot.parent = root;
    d3DoorPivot.position = new BABYLON.Vector3(d3DoorX2 - 0.03, 0, d3WallZ);
    d3DoorPivot.rotation.y = 0;
    const d3LeafW = 1.10;
    box('sf_d3_door_leaf', d3LeafW, 2.16, 0.055, -d3LeafW / 2, 1.08, 0, amberWood, false, d3DoorPivot);
    for (const [kName, kz] of [['sf_d3_knob', -0.05], ['sf_d3_knob_in', 0.05]]) {
      const k = BABYLON.MeshBuilder.CreateSphere(kName, { diameter: 0.055 }, scene);
      k.parent = d3DoorPivot;
      k.position = new BABYLON.Vector3(-d3LeafW + 0.11, 1.00, kz);
      k.material = chromeMat;
    }

    registerPushDoor(scene, {
      id: 'sf_discussion_room_3_door',
      pivot: d3DoorPivot,
      floor: 1,
      centerX: doorMid,
      centerZ: d3WallZ,
      normalX: 0,
      normalZ: 1,
      halfSpan: d3LeafW / 2,
      closedAngle: 0,
      pushPositiveAngle:  1.44, // entering North (+Z) swings local -X leaf inward North (+Z)
      pushNegativeAngle: -1.44, // exiting South (-Z) swings local -X leaf outward South (-Z)
    });

    // Prominent "DISCUSSION ROOM 3" header plaque centered directly above the open doorway
    const d3SignMat = makeRedHeaderSignMat('sf_d3_sign', 'DISCUSSION ROOM 3', { w: 448, h: 104, font: '900 34px Arial, sans-serif' });
    plane('sf_d3_sign', 0.72, 0.17, doorMid, 2.40, d3WallZ - 0.052, 0, d3SignMat);

    // Guidelines plaque mounted cleanly beside the open doorway on the East bay glass
    const dtRules = new BABYLON.DynamicTexture('dt_sf_d3_rules', { width: 256, height: 340 }, scene, false);
    {
      const rc = dtRules.getContext();
      rc.fillStyle = '#ffffff'; rc.fillRect(0, 0, 256, 340);
      rc.strokeStyle = '#991b1b'; rc.lineWidth = 5; rc.strokeRect(4, 4, 248, 332);
      rc.fillStyle = '#7f1d1d'; rc.fillRect(6, 6, 244, 58);
      rc.fillStyle = '#ffffff'; rc.font = 'bold 13px Arial, sans-serif'; rc.textAlign = 'center';
      rc.fillText('GUIDELINES IN THE USE OF', 128, 28);
      rc.fillText('DISCUSSION ROOM', 128, 48);
      rc.fillStyle = '#1e293b'; rc.font = 'bold 12px Arial, sans-serif'; rc.textAlign = 'left';
      const rules = [
        '1. Reserve at 2F Circulation Desk',
        '2. 3–8 UB students per session',
        '3. Keep voices moderate inside',
        '4. No food or drinks permitted',
        '5. Erase whiteboard after use',
        '6. Tidy chairs & power off TV',
      ];
      rules.forEach((line, i) => rc.fillText(line, 18, 96 + i * 36));
      dtRules.update();
    }
    box('sf_d3_rules', 0.38, 0.52, 0.008, d3EastMid, 1.32, d3WallZ - 0.044, laminateWht, false);
    plane('sf_d3_rules_txt', 0.36, 0.50, d3EastMid, 1.32, d3WallZ - 0.050, 0, makeUnlitSignMat('d3_rules', dtRules));

    // ── Modernized Discussion Room 3 Interior (Wide 1.35m Front Aisle & 1.93m East Presentation Zone!) ──
    const d3RugMat    = mat('d3_rug',       0.32, 0.25, 0.28, { spec: 0.04, power: 8 });
    const d3RugEdge   = mat('d3_rug_edge',  0.52, 0.10, 0.15, { spec: 0.05, power: 8 });
    const d3LedGreen  = mat('d3_led_grn',   0.18, 0.92, 0.42, { emi: [0.22, 0.96, 0.46] });
    const d3StickyMat = mat('d3_sticky',    0.98, 0.88, 0.34, { spec: 0.08, power: 12 });

    // Low-pile warm slate/maroon area rug beneath the conference table (non-colliding)
    box('sf_d3_rug_border', 4.30, 0.006, 2.26, -5.05, 0.004, 27.42, d3RugEdge, false);
    box('sf_d3_rug_inner',  4.16, 0.008, 2.12, -5.05, 0.005, 27.42, d3RugMat,  false);

    // Modern Matte-White & Oak-Trim Conference Table (X = -6.85 -> -3.65, Z = 26.94 -> 27.90)
    const d3TblX = -5.25;
    const d3TblZ = 27.42;
    const d3TblW = 3.20;
    const d3TblD = 0.96;
    const d3TblH = 0.74;
    box('sf_d3_conf_top',    d3TblW, 0.04, d3TblD, d3TblX, d3TblH - 0.02, d3TblZ, laminateWht, true);
    box('sf_d3_conf_trim_n', d3TblW + 0.02, 0.044, 0.02, d3TblX, d3TblH - 0.02, d3TblZ + d3TblD / 2, oakWood, false);
    box('sf_d3_conf_trim_s', d3TblW + 0.02, 0.044, 0.02, d3TblX, d3TblH - 0.02, d3TblZ - d3TblD / 2, oakWood, false);
    box('sf_d3_conf_hub',    0.72, 0.012, 0.12, d3TblX, d3TblH + 0.002, d3TblZ, matteBlack, false);
    for (const dxOff of [-0.22, 0, 0.22]) {
      box(`sf_d3_hub_led_${dxOff}`, 0.018, 0.014, 0.018, d3TblX + dxOff, d3TblH + 0.004, d3TblZ, d3LedGreen, false);
    }
    box('sf_d3_conf_lw', 0.045, 0.72, 0.80, d3TblX - 1.38, 0.36, d3TblZ, darkMetal, false);
    box('sf_d3_conf_le', 0.045, 0.72, 0.80, d3TblX + 1.38, 0.36, d3TblZ, darkMetal, false);
    box('sf_d3_conf_bm', 2.74,  0.06, 0.06, d3TblX, 0.66, d3TblZ, darkMetal, false);

    // Side Console Table neatly tucked in NE corner (keeps East whiteboard & NPC welcome area 100% open!)
    box('sf_d3_side_tbl',     0.78, 0.74, 0.68, -2.08, 0.37, 28.50, laminateWht, true);
    box('sf_d3_side_top_trm', 0.80, 0.03, 0.70, -2.08, 0.74, 28.50, oakWood, false);
    box('sf_d3_side_binder',  0.26, 0.04, 0.32, -2.20, 0.775, 28.50, maroonChair, false);
    cyl('sf_d3_side_thermos', 0.09, 0.09, 0.24, -1.90, 0.87, 28.48, chromeMat, false, root, 12);

    // 8 Ergonomic Padded Black Chairs (4 South, 4 North along the conference table — non-colliding!)
    for (let i = 0; i < 4; i++) {
      const cx = -6.45 + i * 0.80;
      addPaddedBlackChair(`d3_s_${i}`, cx, 26.64, Math.PI, root);
      addPaddedBlackChair(`d3_n_${i}`, cx, 28.20, 0,       root);
    }

    // Tabletop Collaboration Props: 3 Sleek Laptops with Glowing Slides, Textbooks, Notebooks & Sticky Notes
    const dtD3Lap = new BABYLON.DynamicTexture('dt_sf_d3_lap', { width: 256, height: 160 }, scene, false);
    {
      const lc = dtD3Lap.getContext();
      lc.fillStyle = '#0f172a'; lc.fillRect(0, 0, 256, 160);
      lc.fillStyle = '#7f1d1d'; lc.fillRect(0, 0, 256, 28);
      lc.fillStyle = '#fde68a'; lc.font = 'bold 13px Arial, sans-serif'; lc.fillText('UBLiVE 2F CAPSTONE', 12, 19);
      lc.fillStyle = '#38bdf8'; lc.fillRect(14, 42, 100, 56);
      lc.fillStyle = '#e2e8f0';
      for (let i = 0; i < 4; i++) lc.fillRect(126, 44 + i * 16, 114 - i * 12, 7);
      lc.fillStyle = '#10b981'; lc.fillRect(14, 112, 224, 30);
      dtD3Lap.update();
    }
    const d3LapScrMat = makeUnlitSignMat('d3_lap_scr', dtD3Lap);
    const addD3Laptop = (name, lx, lz, rotY) => {
      const ln = new BABYLON.TransformNode('sf_' + name, scene);
      ln.parent = root;
      ln.position = new BABYLON.Vector3(lx, d3TblH, lz);
      ln.rotation.y = rotY;
      box(`${name}_base`, 0.30, 0.014, 0.21, 0, 0.007, 0, alumMat, false, ln);
      box(`${name}_kbd`,  0.26, 0.004, 0.11, 0, 0.015, -0.02, matteBlack, false, ln);
      const lid = box(`${name}_lid`, 0.30, 0.20, 0.01, 0, 0.105, 0.10, alumMat, false, ln);
      lid.rotation.x = -0.22;
      const scr = plane(`${name}_scr`, 0.27, 0.175, 0, 0, -0.007, 0, d3LapScrMat, lid);
      return scr;
    };
    addD3Laptop('d3_lap_1', -5.65, 27.18, 0);       // South seat teammate (r_2f_dr3_1)
    addD3Laptop('d3_lap_2', -4.05, 27.66, Math.PI); // North-East seat
    addD3Laptop('d3_lap_3', -6.45, 27.64, Math.PI); // North-West seat

    box('sf_d3_tbl_bk1',    0.22, 0.036, 0.28, -4.35, d3TblH + 0.018, 27.18, maroonChair, false);
    box('sf_d3_tbl_bk2',    0.20, 0.030, 0.26, -4.34, d3TblH + 0.051, 27.19, blueLamMat,  false);
    box('sf_d3_tbl_nb',     0.22, 0.010, 0.28, -4.85, d3TblH + 0.005, 27.66, warmWhite,   false);
    box('sf_d3_tbl_sticky', 0.09, 0.012, 0.09, -5.05, d3TblH + 0.006, 27.20, d3StickyMat, false);

    // Wall-Mounted 55" Smart Presentation Display on West Wall (X = -7.58)
    const d3TvW = 1.44;
    const d3TvH = 0.82;
    const d3TvY = 1.66;
    const d3TvZ = 27.42;
    box('sf_d3_tv_bezel', 0.045, d3TvH + 0.05, d3TvW + 0.05, d3X1 + 0.04, d3TvY, d3TvZ, matteBlack, false);
    box('sf_d3_tv_shelf', 0.22,  0.035, 1.32, d3X1 + 0.13, d3TvY - d3TvH / 2 - 0.16, d3TvZ, oakWood, false);
    box('sf_d3_tv_hub',   0.12,  0.035, 0.22, d3X1 + 0.12, d3TvY - d3TvH / 2 - 0.125, d3TvZ, matteBlack, false);

    const dtD3Tv = new BABYLON.DynamicTexture('dt_sf_d3_tv', { width: 768, height: 440 }, scene, false);
    {
      const c = dtD3Tv.getContext();
      const g = c.createLinearGradient(0, 0, 768, 440);
      g.addColorStop(0, '#3a0a14'); g.addColorStop(1, '#0f172a');
      c.fillStyle = g; c.fillRect(0, 0, 768, 440);
      c.fillStyle = '#ffd700'; c.fillRect(0, 0, 768, 12);
      c.fillStyle = '#fde68a'; c.font = 'bold 21px Arial, sans-serif'; c.textAlign = 'center';
      c.fillText('UNIVERSITY OF BATANGAS • SECOND FLOOR LRC', 384, 58);
      c.fillStyle = '#ffffff'; c.font = '900 42px Arial, sans-serif';
      c.fillText('DISCUSSION ROOM 3', 384, 130);
      c.fillStyle = '#93c5fd'; c.font = 'bold 25px Arial, sans-serif';
      c.fillText('BSIT Capstone Defense • Live Research Briefing', 384, 182);
      c.fillStyle = 'rgba(255,255,255,0.10)';
      c.fillRect(50, 224, 206, 152); c.fillRect(281, 224, 206, 152); c.fillRect(512, 224, 206, 152);
      c.fillStyle = '#fde68a'; c.font = 'bold 19px Arial, sans-serif';
      c.fillText('DEWEY STACKS', 153, 272); c.fillText('TEAM SPRINT', 384, 272); c.fillText('DEFENSE DEMO', 615, 272);
      c.fillStyle = '#e2e8f0'; c.font = '15px Arial, sans-serif';
      c.fillText('000–999 Citations', 153, 318); c.fillText('Whiteboard & Slides', 384, 318); c.fillText('Ready for Panel Q&A', 615, 318);
      dtD3Tv.update();
    }
    plane('sf_d3_tv_screen', d3TvW, d3TvH, d3X1 + 0.068, d3TvY, d3TvZ, -Math.PI / 2, makeUnlitSignMat('d3_tv', dtD3Tv));

    // Large Magnetic Glass Whiteboard + Marker Tray on East Wall (X = -1.70)
    const d3WbW = 1.82;
    const d3WbH = 0.96;
    const d3WbY = 1.60;
    const d3WbZ = 27.18;
    box('sf_d3_wb_frame', 0.03, d3WbH + 0.06, d3WbW + 0.06, d3X2 - 0.055, d3WbY, d3WbZ, alumMat, false);
    box('sf_d3_wb_tray',  0.07, 0.025, 0.68, d3X2 - 0.10, d3WbY - d3WbH / 2 - 0.015, d3WbZ, alumMat, false);
    box('sf_d3_wb_mkr1',  0.016, 0.016, 0.11, d3X2 - 0.11, d3WbY - d3WbH / 2 + 0.005, d3WbZ - 0.18, fireRedMat, false);
    box('sf_d3_wb_mkr2',  0.016, 0.016, 0.11, d3X2 - 0.11, d3WbY - d3WbH / 2 + 0.005, d3WbZ - 0.02, blueLamMat, false);
    box('sf_d3_wb_erase', 0.045, 0.032, 0.12, d3X2 - 0.11, d3WbY - d3WbH / 2 + 0.012, d3WbZ + 0.18, matteBlack, false);

    const dtD3Wb = new BABYLON.DynamicTexture('dt_sf_d3_wb', { width: 768, height: 420 }, scene, false);
    {
      const c = dtD3Wb.getContext();
      c.fillStyle = '#fafcfd'; c.fillRect(0, 0, 768, 420);
      c.fillStyle = '#7f1d1d'; c.font = 'bold 26px Arial, sans-serif';
      c.fillText('DISCUSSION ROOM 3 — CAPSTONE RESEARCH BOARD', 28, 46);
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, 60); c.lineTo(744, 60); c.stroke();
      const cards = [
        { x: 36,  y: 90, w: 196, h: 80, col: '#1d4ed8', t: 'LITERATURE' },
        { x: 286, y: 90, w: 196, h: 80, col: '#047857', t: 'PROTOTYPE' },
        { x: 536, y: 90, w: 196, h: 80, col: '#991b1b', t: 'USER EVAL' },
      ];
      cards.forEach((b) => {
        c.strokeStyle = b.col; c.lineWidth = 4; c.strokeRect(b.x, b.y, b.w, b.h);
        c.fillStyle = b.col; c.font = 'bold 20px Arial, sans-serif'; c.fillText(b.t, b.x + 22, b.y + 48);
      });
      c.strokeStyle = '#334155'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(232, 130); c.lineTo(286, 130); c.moveTo(482, 130); c.lineTo(536, 130); c.stroke();
      c.fillStyle = '#1e293b'; c.font = 'bold 21px Arial, sans-serif';
      c.fillText('Today\'s Group Goals:', 36, 218);
      c.font = '19px Arial, sans-serif'; c.fillStyle = '#0f766e';
      c.fillText('✓ Cite 2F Dewey 000–099 & Filipiniana references', 48, 258);
      c.fillText('✓ Finalize UBLiVE virtual tour walkthrough script', 48, 294);
      c.fillStyle = '#b45309';
      c.fillText('→ Practice 10-minute capstone defense timing', 48, 330);
      c.fillStyle = '#64748b'; c.font = 'italic 17px Arial, sans-serif';
      c.fillText('Need help reserving Room 3? Chat with Bianca right inside!', 36, 386);
      dtD3Wb.update();
    }
    plane('sf_d3_wb_face', d3WbW, d3WbH, d3X2 - 0.072, d3WbY, d3WbZ, Math.PI / 2, makeUnlitSignMat('d3_wb', dtD3Wb));

    // North Window Shade, Flanking Warm Acoustic Wood-Slat Panels, Split AC & Dual LED Ceiling Lights
    box('sf_d3_n_shade', 3.60, 1.25, 0.04, -4.64, 1.65, Z_N_WALL - 0.08, rollerShade, false);
    for (const slatX of [-7.05, -2.25]) {
      box(`sf_d3_slat_bg_${slatX}`, 0.72, 2.25, 0.02, slatX, 1.50, Z_N_WALL - 0.07, darkMetal, false);
      for (let s = 0; s < 8; s++) {
        box(`sf_d3_slat_${slatX}_${s}`, 0.04, 2.22, 0.03, slatX - 0.31 + s * 0.088, 1.50, Z_N_WALL - 0.085, oakWood, false);
      }
    }
    box('sf_d3_ac_body',   1.02, 0.26, 0.20, -4.64, 2.74, Z_N_WALL - 0.16, warmWhite, false);
    box('sf_d3_ac_louver', 0.90, 0.05, 0.02, -4.64, 2.65, Z_N_WALL - 0.265, matteBlack, false);
    for (const lx of [-6.05, -3.25]) {
      box(`sf_d3_led_fr_${lx}`, 1.15, 0.035, 0.52, lx, CH - 0.018, 27.25, alumMat, false);
      box(`sf_d3_led_lt_${lx}`, 1.07, 0.02,  0.44, lx, CH - 0.032, 27.25, trofferGlow, false);
    }

    box('sf_d3_wall_e', 0.08, CH, 28.95 - d3WallZ, d3X2, CH / 2, (d3WallZ + 28.95) / 2, amberWood, true);

    // Single continuous aligned amber-wood & glass partition line from Discussion Room 3 -> OPAC -> New Acquisitions -> Circulation/Staff at Z = 25.55!
    // Keeps 3.40 m deep New Acquisitions room (fits 2 parallel long shelves w/ wide 1.36 m center aisle & 1.05 m front aisle!)
    // AND keeps all front desks/counters north of Z = 24.22 so the pantay Entrance <-> Exit corridor (Z = 22.95..24.08) is 100% straight & unobstructed!
    const glassWallZ = d3WallZ; // 25.55

    // (B) Open-Top Half-Height Glass Partition & Blue OPAC Desk (X = -1.64 -> -0.39, aligned flush on Z = 25.55!)
    const opX1 = d3X2;   // -1.64
    const opX2 = -0.39;
    const opMid = (opX1 + opX2) / 2; // -1.015
    const opWallZ = glassWallZ;
    const opDeskZ = 25.18; // front face Z = 24.90 — cleanly clear of straight Entrance -> Exit walkway (Z = 23.12..23.92)!
    box('sf_opac_bay_w',   opX2 - opX1, 0.90, 0.08, opMid, 0.45, opWallZ, amberWood, true);
    box('sf_opac_bay_g',   opX2 - opX1, 0.56, 0.025, opMid, 1.20, opWallZ, glassMat, true);
    box('sf_opac_bay_cap', opX2 - opX1 + 0.04, 0.06, 0.09, opMid, 1.50, opWallZ, amberWood, false);
    box('sf_opac_post_e',  0.07, 1.53, 0.10, opX2, 0.765, opWallZ, darkWoodTrim, false);

    const opacMeta = {
      type: 'opac_kiosk',
      name: '2F OPAC Catalog Terminal',
      prompt: '[E] Search Library OPAC Catalog',
      position: new BABYLON.Vector3(opMid, FLOOR_HEIGHT + 1.0, opDeskZ),
      halfW: 0.46,
      halfD: 0.28,
    };
    const opDesk = box('sf_opac_desk', 0.92, 0.75, 0.56, opMid, 0.375, opDeskZ, blueLamMat, true);
    opDesk.metadata = opacMeta;
    const opTop  = box('sf_opac_top',  0.96, 0.03, 0.60, opMid, 0.76,  opDeskZ, blueLamMat, true);
    opTop.metadata = opacMeta;
    box('sf_opac_kb_tray', 0.76, 0.022, 0.30, opMid, 0.65, opDeskZ - 0.20, blueLamMat, false);
    box('sf_opac_cpu',     0.18, 0.40, 0.38, opMid + 0.32, 0.22, opDeskZ + 0.02, matteBlack, false);
    box('sf_opac_hutch_l', 0.03, 0.55, 0.32, opMid - 0.44, 1.04, opDeskZ + 0.12, chromeMat, false);
    box('sf_opac_hutch_r', 0.03, 0.55, 0.32, opMid + 0.44, 1.04, opDeskZ + 0.12, chromeMat, false);
    box('sf_opac_hutch_t', 0.92, 0.025, 0.32, opMid, 1.32, opDeskZ + 0.12, blueLamMat, false);
    const mon = box('sf_opac_mon', 0.48, 0.30, 0.03, opMid, 0.95, opDeskZ + 0.10, matteBlack, false);
    mon.metadata = opacMeta;
    const dtOpac = new BABYLON.DynamicTexture('dt_sf_opac_scr', { width: 256, height: 160 }, scene, false);
    const oc = dtOpac.getContext();
    oc.fillStyle = '#3b0764'; oc.fillRect(0, 0, 256, 160);
    oc.fillStyle = '#f43f5e'; oc.fillRect(10, 10, 236, 30);
    oc.fillStyle = '#ffffff'; oc.font = 'bold 14px Arial, sans-serif'; oc.fillText('UB OPAC SEARCH 2F', 24, 30);
    oc.fillStyle = '#f8fafc'; oc.fillRect(22, 56, 212, 86);
    dtOpac.update();
    plane('sf_opac_scr', 0.44, 0.26, opMid, 0.95, opDeskZ + 0.082, 0, makeUnlitSignMat('opac_2f', dtOpac));
    box('sf_opac_kb', 0.38, 0.015, 0.14, opMid, 0.67, opDeskZ - 0.22, matteBlack, false);
    box('sf_opac_standee', 0.24, 0.34, 0.18, opMid + 0.58, 0.93, opDeskZ, laminateWht, false);
    plane('sf_opac_standee_f', 0.22, 0.30, opMid + 0.58, 0.93, opDeskZ - 0.095, 0, makeUnlitSignMat('opac_guide_2f', dtRules));
    addFacultyWireChair('sf_opac_ch', opMid, opDeskZ - 0.58, 0, root);
    const silMat = makeRedHeaderSignMat('sf_silence_opac', 'SILENCE', { w: 256, h: 72, font: '900 40px Arial, sans-serif' });
    plane('sf_opac_silence', 0.38, 0.11, opMid, 1.40, opDeskZ + 0.12, 0, silMat);

    // (C) NEW ACQUISITIONS Enclosed Amber-Wood & Glass Half-Partition + Sleek Low 2-Tier Display Bookcase + 2 Parallel Long Stacks (X = -0.39 -> +4.81)
    // Aligned dead-straight on glassWallZ = 25.55 matching Discussion Room 3, OPAC, and Staff/Circulation partitions!
    const naGateX = 0.51; // East hinge post of the 0.90 m swinging gate (-0.39 -> +0.51)
    const naX2    = 4.81;
    const naZ     = glassWallZ;
    const naH     = 1.52;
    const gateW   = 0.90;
    // Swinging half-gate HINGED ON RIGHT (EAST) POST at X = +0.51, folded wide open (~171°) flat against inner glass partition so it NEVER blocks entry!
    const naGatePivot = new BABYLON.TransformNode('sf_na_gate_pivot', scene);
    naGatePivot.parent = root;
    naGatePivot.position = new BABYLON.Vector3(naGateX, 0, naZ);
    naGatePivot.rotation.y = 2.98; // folds local -X leaf cleanly flat along inner +Z side of partition (Z = 25.69)!
    box('sf_na_gate_frame', gateW, 0.90, 0.06, -gateW / 2, 0.45, 0, amberWood, false, naGatePivot);
    box('sf_na_gate_gls',   gateW - 0.10, 0.54, 0.02, -gateW / 2, 1.20, 0, glassMat, false, naGatePivot);
    box('sf_na_gate_top',   gateW, 0.05, 0.07, -gateW / 2, naH - 0.025, 0, amberWood, false, naGatePivot);
    box('sf_na_gate_hdl',   0.03, 0.22, 0.05, -gateW + 0.09, 0.94, -0.045, chromeMat, false, naGatePivot);

    const partSpan = naX2 - naGateX; // 4.30 m
    const partMid  = (naGateX + naX2) / 2; // 2.66
    box('sf_na_part_base', partSpan, 0.90, 0.08, partMid, 0.45, naZ, amberWood, true);
    box('sf_na_part_gls',  partSpan - 0.10, 0.56, 0.02, partMid, 1.20, naZ, glassMat, true);
    box('sf_na_part_top',  partSpan + 0.04, 0.06, 0.09, partMid, naH - 0.03, naZ, amberWood, false);
    for (const mx of [0.51, 1.94, 3.38, 4.81]) {
      box(`sf_na_post_${mx}`, 0.07, naH, 0.10, mx, naH / 2, naZ, darkWoodTrim, false);
    }

    // "NOTICE: PLEASE CHECK-OUT BOOKS AT THE CIRCULATION DESK..." poster on New Acquisitions left glass bay
    const dtNotice = new BABYLON.DynamicTexture('dt_sf_na_notice', { width: 256, height: 256 }, scene, false);
    const nc = dtNotice.getContext();
    nc.fillStyle = '#ffffff'; nc.fillRect(0, 0, 256, 256);
    nc.strokeStyle = '#0284c7'; nc.lineWidth = 8; nc.strokeRect(6, 6, 244, 244);
    nc.fillStyle = '#dc2626'; nc.font = '900 28px Arial, sans-serif'; nc.textAlign = 'center';
    nc.fillText('NOTICE', 128, 46);
    nc.fillStyle = '#1e3a8a'; nc.font = 'bold 16px Arial, sans-serif';
    nc.fillText('PLEASE CHECK-OUT BOOKS', 128, 92);
    nc.fillText('AT THE CIRCULATION DESK', 128, 122);
    nc.fillText('BEFORE USING THE BOOKS.', 128, 152);
    nc.fillText('THANK YOU!', 128, 192);
    dtNotice.update();
    plane('sf_na_notice_1', 0.34, 0.34, 1.15, 1.20, naZ - 0.018, 0, makeUnlitSignMat('na_notice', dtNotice));
    box('sf_na_notice_1_bk', 0.34, 0.34, 0.004, 1.15, 1.20, naZ - 0.013, laminateWht, false);

    makeHangingSign('na_hang', 'NEW ACQUISITIONS', 0.06, 2.66, 26.25, 0.62, 0);

    // Sleek Low 2-Tier Dark-Mahogany Outward Display Bookcase (open-front shelving flush against glassWallZ = 25.55!)
    box('sf_na_low_bc',  4.00, 0.80, 0.04, 2.66, 0.40, naZ - 0.07, mahoganyWood, true);
    box('sf_na_low_top', 4.06, 0.032, 0.36, 2.66, 0.815, naZ - 0.21, darkWoodTrim, true);
    box('sf_na_low_bot', 4.00, 0.04, 0.32, 2.66, 0.02, naZ - 0.21, darkWoodTrim, true);
    for (let s = 0; s < 2; s++) {
      box(`sf_na_low_sh_${s}`, 3.94, 0.022, 0.28, 2.66, 0.12 + s * 0.34, naZ - 0.22, mahoganyWood, true);
    }
    for (const dx of [0.66, 2.00, 3.33, 4.66]) {
      box(`sf_na_low_div_${dx}`, 0.035, 0.80, 0.34, dx, 0.40, naZ - 0.21, darkWoodTrim, true);
    }
    const naBookColors = [blueTentMat, maroonChair, oakWood, laminateWht, blueLamMat, amberWood];
    for (let tier = 0; tier < 2; tier++) {
      const baseY = 0.132 + tier * 0.34;
      for (let b = 0; b < 28; b++) {
        const bh = 0.21 + ((b * 3 + tier * 5) % 4) * 0.015;
        box(`sf_na_lb_${tier}_${b}`, 0.11, bh, 0.18, 0.79 + b * 0.138, baseY + bh / 2, naZ - 0.21, naBookColors[(b + tier) % naBookColors.length], false);
      }
    }

    // Inside NEW ACQUISITIONS (Authentic 2 PARALLEL long East-West steel stacks w/ wide 1.36 m center aisle & 1.05 m front aisle!)
    // West open-front 2-tier wooden bookcase against Discussion Room 3 East wall (Z = 26.45..28.25)
    box('sf_na_west_bc',  0.04, 0.88, 1.80, -1.58, 0.44, 27.35, mahoganyWood, true);
    box('sf_na_west_top', 0.32, 0.035, 1.84, -1.44, 0.895, 27.35, darkWoodTrim, true);
    box('sf_na_west_s1',  0.30, 0.88, 0.035, -1.44, 0.44, 26.46, mahoganyWood, true);
    box('sf_na_west_s2',  0.30, 0.88, 0.035, -1.44, 0.44, 28.24, mahoganyWood, true);
    for (let t = 0; t < 2; t++) {
      const by = 0.25 + t * 0.36;
      box(`sf_na_wbc_sh_${t}`, 0.28, 0.024, 1.74, -1.44, by - 0.13, 27.35, darkWoodTrim, true);
      for (let b = 0; b < 11; b++) {
        box(`sf_na_wbc_${t}_${b}`, 0.20, 0.24, 0.12, -1.42, by, 26.60 + b * 0.15, naBookColors[(b + t * 2) % naBookColors.length], false);
      }
    }
    // North open-front 5-tier dark wooden bookcase tucked cleanly at X = -0.15 (zero z-fighting! leaves 0.46 m entry reveal to stacks!)
    const nbcX = -0.15;
    box('sf_na_north_bc',  1.18, 2.18, 0.04, nbcX, 1.09, 28.88, mahoganyWood, true);
    box('sf_na_north_top', 1.22, 0.04, 0.34, nbcX, 2.18, 28.73, darkWoodTrim, true);
    box('sf_na_north_sL',  0.04, 2.18, 0.32, nbcX - 0.57, 1.09, 28.74, mahoganyWood, true);
    box('sf_na_north_sR',  0.04, 2.18, 0.32, nbcX + 0.57, 1.09, 28.74, mahoganyWood, true);
    for (let t = 0; t < 5; t++) {
      const sy = 0.28 + t * 0.39;
      box(`sf_na_nbc_sh_${t}`, 1.10, 0.025, 0.30, nbcX, sy - 0.14, 28.73, darkWoodTrim, true);
      for (let b = 0; b < 7; b++) {
        box(`sf_na_nbc_${t}_${b}`, 0.12, 0.25, 0.20, nbcX - 0.465 + b * 0.155, sy, 28.73, naBookColors[(b + t) % naBookColors.length], false);
      }
    }
    // 2 PARALLEL long EAST-WEST steel book stacks (X = +0.90 -> +5.50, slim 0.44 m depth):
    //   - Front row (na_stack_0) at Z = 26.86 -> spacious 1.05 m front aisle from Z = 25.59 glass wall!
    //   - Back row  (na_stack_1) at Z = 28.66 -> wide 1.36 m center browsing aisle between the 2 parallel shelves!
    buildSteelBookRack('na_stack_0', 3.20, 26.86, 4.60, null, true, '2F New Acquisitions Front Stack (CBA / CICT / NURSING)', null, null, '#4d7c0f', Math.PI / 2, 0.44);
    buildSteelBookRack('na_stack_1', 3.20, 28.66, 4.60, null, true, '2F New Acquisitions Rear Stack', null, null, '#4d7c0f', Math.PI / 2, 0.44);
    for (const [cIdx, cx, cat] of [[0, 1.65, 'CBA / BUSINESS'], [1, 3.20, 'CICT / IT'], [2, 4.75, 'NURSING / ALLIED']]) {
      const cMat = makeClassHeaderMat(`na_ew_${cIdx}`, cat, '#4d7c0f');
      box(`sf_na_cat_${cIdx}_bg`, 0.72, 0.085, 0.018, cx, 2.22, 26.62, laminateWht, false);
      plane(`sf_na_cat_${cIdx}_s`, 0.70, 0.078, cx, 2.22, 26.608, 0, cMat);
    }
    box('sf_na_split_ac', 1.18, 0.32, 0.26, 2.85, 2.66, Z_N_WALL - 0.19, warmWhite, false);
    box('sf_na_ac_louv',  1.06, 0.05, 0.02, 2.85, 2.55, Z_N_WALL - 0.32, matteBlack, false);
    box('sf_na_n_blinds', 1.15, 1.24, 0.04, -1.00, 1.68, Z_N_WALL - 0.08, rollerShade, false);
    box('sf_na_n_blinds2', 4.30, 1.24, 0.04, 3.30, 1.68, Z_N_WALL - 0.08, rollerShade, false);
    // Framed portrait & corner white CCTV dome camera inside New Acquisitions
    box('sf_na_port_fr',   0.38, 0.48, 0.03, 0.65, 2.48, Z_N_WALL - 0.08, darkWoodTrim, false);
    box('sf_na_port_mat',  0.30, 0.40, 0.015, 0.65, 2.48, Z_N_WALL - 0.095, stairStepMat, false);
    cyl('sf_na_cctv_base', 0.14, 0.16, 0.05, -1.50, CH - 0.03, 28.74, warmWhite, false, root, 14);
    const naDome = BABYLON.MeshBuilder.CreateSphere('sf_na_cctv_dome', { diameter: 0.11 }, scene);
    naDome.parent = root;
    naDome.position = new BABYLON.Vector3(-1.50, CH - 0.08, 28.74);
    naDome.material = matteBlack;
    cyl('sf_na_bin',      0.24, 0.19, 0.36, -0.65, 0.18, 28.55, matteBlack, false);

    // (D) 4-TIER ROLLING PC CART & FLAT WHITE CIRCULATION COUNTER IN FRONT OF CONTINUOUS ALIGNED GLASS PARTITION (glassWallZ = 25.55!)
    const staffPartX2 = 10.20;
    const staffPartSpan = staffPartX2 - naX2; // 5.39 m
    const staffPartMid  = (naX2 + staffPartX2) / 2; // 7.505
    const staffBackZ    = glassWallZ; // 25.55 — ONE single continuous razor-straight glass wall from Discussion Room 3 -> OPAC -> New Acquisitions -> Circulation!
    box('sf_staff_rail_s_b', staffPartSpan, 0.90, 0.08, staffPartMid, 0.45, staffBackZ, amberWood, true);
    box('sf_staff_rail_s_g', staffPartSpan - 0.10, 0.56, 0.025, staffPartMid, 1.20, staffBackZ, glassMat, true);
    box('sf_staff_rail_s_t', staffPartSpan + 0.04, 0.06, 0.09, staffPartMid, naH - 0.03, staffBackZ, amberWood, false);
    for (const mx of [6.15, 7.50, 8.85, 10.20]) {
      box(`sf_staff_rail_p_${mx}`, 0.07, naH, 0.10, mx, naH / 2, staffBackZ, darkWoodTrim, false);
    }

    // Rolling 4-tier Blue/Grey Metal PC Cart w/ upper paper-stack hutch shelf (front edge Z = 24.34 — 0.42 m clear of straight Entrance <-> Exit path!)
    const pcX = 5.38;
    const pcZ = 24.60;
    box('sf_pc_cart_base',  0.74, 0.03, 0.52, pcX, 0.10, pcZ, blueLamMat, true);
    box('sf_pc_cart_mid',   0.74, 0.03, 0.52, pcX, 0.44, pcZ, steelGrey, false);
    box('sf_pc_cart_top',   0.74, 0.03, 0.52, pcX, 0.78, pcZ, blueLamMat, true);
    box('sf_pc_cart_hutch', 0.74, 0.025, 0.34, pcX, 1.24, pcZ + 0.06, steelGrey, false);
    box('sf_pc_cart_pap1',  0.30, 0.06, 0.24, pcX - 0.16, 1.28, pcZ + 0.06, warmWhite, false);
    box('sf_pc_cart_pap2',  0.28, 0.05, 0.24, pcX + 0.16, 1.275, pcZ + 0.06, warmWhite, false);
    for (const [lx, lz] of [[-0.34, -0.23], [0.34, -0.23], [-0.34, 0.23], [0.34, 0.23]]) {
      cyl(`sf_pcc_lg_${lx}_${lz}`, 0.024, 0.024, 1.24, pcX + lx, 0.62, pcZ + lz, alumMat, false);
    }
    box('sf_pc_cart_mon', 0.46, 0.30, 0.03, pcX, 0.96, pcZ - 0.06, matteBlack, false);
    box('sf_pc_cart_kb',  0.34, 0.015, 0.13, pcX, 0.805, pcZ + 0.12, matteBlack, false);
    box('sf_pc_cart_cpu', 0.18, 0.34, 0.36, pcX + 0.16, 0.28, pcZ, matteBlack, false);
    addFacultyWireChair('sf_pc_cart_ch', pcX, pcZ + 0.52, Math.PI, root);

    // Clean Flat Single-Tier White Laminated Circulation Counter (X = +6.75 -> +9.75, Z = 24.58 -> front edge Z = 24.22, 0.30 m clear of Entrance <-> Exit walk path!)
    const circX = 8.25;
    const circZ = 24.58;
    const circMeta2F = {
      type: 'circulation_desk',
      name: '2F Circulation Desk',
      prompt: '[E] Borrow / Return Book at 2F Circulation Desk',
      position: new BABYLON.Vector3(circX, FLOOR_HEIGHT + 1.0, circZ),
      halfW: 1.53,
      halfD: 0.36,
    };
    const circBase = box('sf_circ_base', 2.94, 0.54, 0.04, circX, 0.46, circZ - 0.24, laminateWht, true);
    circBase.metadata = circMeta2F;
    box('sf_circ_leg_l', 0.045, 0.74, 0.66, circX - 1.47, 0.37, circZ, laminateWht, true);
    box('sf_circ_leg_r', 0.045, 0.74, 0.66, circX + 1.47, 0.37, circZ, laminateWht, true);
    const circTop  = box('sf_circ_top',  3.06, 0.035, 0.72, circX, 0.755, circZ, laminateWht, true);
    circTop.metadata = circMeta2F;
    box('sf_circ_ledger', 0.34, 0.04, 0.26, circX - 0.70, 0.79, circZ - 0.04, oakWood, false);
    box('sf_circ_stack2', 0.30, 0.06, 0.24, circX,        0.80, circZ,        stairStepMat, false);
    box('sf_circ_caddy',  0.18, 0.14, 0.16, circX + 0.65, 0.84, circZ - 0.04, oakWood, false);
    box('sf_circ_mon',    0.44, 0.28, 0.03, circX + 1.05, 0.94, circZ + 0.10, matteBlack, false);
    cyl('sf_circ_mon_st', 0.04, 0.09, 0.10, circX + 1.05, 0.82, circZ + 0.10, matteBlack, false, root, 10);
    plane('sf_circ_scr',  0.40, 0.24, circX + 1.05, 0.94, circZ + 0.12, Math.PI, makeUnlitSignMat('circ_scr_2f', dtOpac));
    const circSignMat = makeRedHeaderSignMat('circ_desk_2f', 'CIRCULATION DESK', { w: 384, h: 88, font: '900 34px Arial, sans-serif' });
    plane('sf_circ_sign', 0.56, 0.13, circX, 1.48, staffBackZ - 0.055, 0, circSignMat);
    addPaddedBlackChair('sf_circ_ch1', circX - 0.70, circZ + 0.46, Math.PI, root);
    addPaddedBlackChair('sf_circ_ch2', circX + 0.70, circZ + 0.46, Math.PI, root);

    // Low dark-mahogany back bookcase snugged flush against the South face of the aligned glass partition (Z = 25.55!)
    box('sf_circ_low_bc',  3.80, 0.78, 0.04, 8.15, 0.39, staffBackZ - 0.06, mahoganyWood, true);
    box('sf_circ_low_top', 3.84, 0.03, 0.26, 8.15, 0.79, staffBackZ - 0.17, darkWoodTrim, true);
    box('sf_circ_low_sh',  3.76, 0.025, 0.22, 8.15, 0.42, staffBackZ - 0.17, darkWoodTrim, true);
    for (let b = 0; b < 20; b++) {
      box(`sf_circ_lbc_b_${b}`, 0.13, 0.22, 0.16, 6.45 + b * 0.175, 0.54, staffBackZ - 0.17, (b % 3 === 0) ? warmWhite : naBookColors[b % naBookColors.length], false);
    }
    // Back Staff Work Table tucked cleanly behind the Z = 25.55 staff partition (clear of na_stack_0/1 ending at +5.50!)
    box('sf_staff_desk', 1.85, 0.74, 0.72, 7.45, 0.37, 27.15, laminateWht, true);
    addPaddedBlackChair('sf_staff_ch', 7.45, 27.72, Math.PI, root);

    // North Wall behind Staff Area (X = +6.00 -> +13.00, Z = 28.95 — Credenza, Bulletin Board, Open Staff Doorway + Frosted Sidelight + Blue Notice Poster!)
    box('sf_circ_credenza', 2.20, 0.76, 0.44, 7.25, 0.38, 28.70, laminateWht, true);
    box('sf_circ_cred_top', 2.26, 0.04, 0.48, 7.25, 0.78, 28.70, oakWood, false);
    const dtBoard = new BABYLON.DynamicTexture('dt_sf_circ_board', { width: 512, height: 280 }, scene, false);
    {
      const bc = dtBoard.getContext();
      bc.fillStyle = '#1e3a8a'; bc.fillRect(0, 0, 512, 280);
      bc.fillStyle = '#ffffff'; bc.fillRect(16, 14, 480, 38);
      bc.fillStyle = '#b91c1c'; bc.font = '900 22px Arial, sans-serif'; bc.textAlign = 'center';
      bc.fillText('UB LRC 2F — LIBRARY NOTICES & SCHEDULES', 256, 40);
      const flyers = [
        [24, 68, 108, 132, '#fef3c7'], [148, 68, 104, 186, '#f8fafc'],
        [268, 68, 104, 150, '#e0f2fe'], [388, 68, 100, 178, '#fef2f2'],
      ];
      for (const [fx, fy, fw, fh, col] of flyers) {
        bc.fillStyle = col; bc.fillRect(fx, fy, fw, fh);
        bc.fillStyle = '#334155';
        for (let ly = fy + 20; ly < fy + fh - 16; ly += 16) bc.fillRect(fx + 10, ly, fw - 20, 6);
      }
      dtBoard.update();
    }
    box('sf_circ_board_fr',   1.64, 0.94, 0.04, 7.25, 1.80, Z_N_WALL - 0.08, darkWoodTrim, false);
    plane('sf_circ_board_tx', 1.56, 0.86, 7.25, 1.80, Z_N_WALL - 0.105, 0, makeUnlitSignMat('circ_board_2f', dtBoard));
    // Recessed Open Staff Alcove Doorway + Warm Frosted Glass Sidelight + Tall Blue Notice Poster right before Exit Corner (X = 9.45 -> 12.60!)
    const staffAlcDark = mat('staff_alc_dark', 0.42, 0.36, 0.32, { emi: [0.06, 0.05, 0.04] });
    const staffWinGlow = mat('staff_win_glow', 0.56, 0.44, 0.36, { emi: [0.16, 0.11, 0.08] });
    box('sf_ne_staff_fr',   1.02, 2.22, 0.08, 9.45, 1.11, Z_N_WALL - 0.07, warmWhite, false);
    box('sf_ne_staff_door', 0.88, 2.14, 0.04, 9.45, 1.07, Z_N_WALL - 0.085, staffAlcDark, true);
    box('sf_ne_staff_wfr',  1.10, 1.48, 0.04, 10.80, 1.48, Z_N_WALL - 0.07, alumMat, false);
    box('sf_ne_staff_win',  1.00, 1.38, 0.03, 10.80, 1.48, Z_N_WALL - 0.082, staffWinGlow, false);
    plane('sf_ne_wall_notice', 0.68, 0.96, 12.15, 1.66, Z_N_WALL - 0.09, 0, makeUnlitSignMat('ne_wall_not', dtNotice));
  };

  // Multi-spine library book cluster texture generator for 2F slotted-steel stacks
  const spineMats = [0, 1, 2, 3].map((seed) => {
    const dt = new BABYLON.DynamicTexture(`dt_sf_sp_${seed}`, { width: 512, height: 128 }, scene, false);
    const ctx = dt.getContext();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 128);
    const pal = ['#f1f5f9', '#cbd5e1', '#7f1d1d', '#1e3a8a', '#334155', '#065f46', '#78350f', '#991b1b', '#0f172a', '#475569'];
    let x = 2;
    let i = 0;
    while (x < 508) {
      const bw = 15 + ((seed * 7 + i * 11) % 13);
      const bh = 96 + ((seed * 5 + i * 13) % 30);
      ctx.fillStyle = pal[(seed * 3 + i * 5) % pal.length];
      ctx.fillRect(x, 128 - bh, Math.min(bw - 2, 510 - x), bh);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + bw - 3, 128 - bh, 2, bh);
      if (bw >= 17) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 3, 100, bw - 7, 15);
      }
      x += bw;
      i++;
    }
    dt.update();
    const m = new BABYLON.StandardMaterial(`mat_sf_sp_${seed}`, scene);
    m.diffuseTexture = dt;
    m.emissiveColor  = new BABYLON.Color3(0.22, 0.22, 0.22);
    m.specularColor  = new BABYLON.Color3(0.12, 0.12, 0.12);
    m.maxSimultaneousLights = 4;
    return m;
  });

  const makeBlueNumberCardMat = (numLabel) => {
    const dt = new BABYLON.DynamicTexture(`dt_sf_num_${numLabel}`, { width: 128, height: 128 }, scene, false);
    const ctx = dt.getContext();
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 120, 120);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 72px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(numLabel), 64, 68);
    dt.update();
    return makeUnlitSignMat(`num_${numLabel}`, dt);
  };

  const makeClassHeaderMat = (key, text, bgColor = '#991b1b') => {
    const dt = new BABYLON.DynamicTexture(`dt_sf_cls_${key}`, { width: 256, height: 64 }, scene, false);
    const ctx = dt.getContext();
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, 250, 58);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(text), 128, 34);
    dt.update();
    return makeUnlitSignMat(`cls_${key}`, dt);
  };

  function buildSteelBookRack(
    name, sx, sz, stLen, stackNum = null, interactive = false,
    shelfLabel = '2F General Circulation Stack', southNum = null,
    classLabel = null, classColor = '#991b1b', rotY = 0, stD = 0.50
  ) {
    const rack = new BABYLON.TransformNode(`sf_rack_${name}`, scene);
    rack.parent = root;
    rack.position = new BABYLON.Vector3(sx, 0, sz);
    rack.rotation.y = rotY;

    const stH = 2.18;
    // Full-volume solid collision hull across the entire book rack so players cannot walk between vertical posts!
    const rackCol = BABYLON.MeshBuilder.CreateBox(`sf_${name}_col`, {
      width: stD + 0.04,
      height: stH,
      depth: stLen + 0.04,
    }, scene);
    rackCol.parent = rack;
    rackCol.position = new BABYLON.Vector3(0, stH / 2, 0);
    rackCol.isVisible = false;
    rackCol.isPickable = false;
    rackCol.checkCollisions = true;

    const bays = Math.max(2, Math.round(stLen / 1.1));
    for (let p = 0; p <= bays; p++) {
      const pz = -stLen / 2 + p * (stLen / bays);
      box(`${name}_pl_${p}`, 0.04, stH, 0.04, -stD / 2, stH / 2, pz, steelGrey, true, rack);
      box(`${name}_pr_${p}`, 0.04, stH, 0.04,  stD / 2, stH / 2, pz, steelGrey, true, rack);
    }
    box(`${name}_topbar`, 0.05, 0.04, stLen + 0.04, 0, stH + 0.01, 0, steelGrey, false, rack);

    if (stackNum !== null) {
      const nMat = makeBlueNumberCardMat(stackNum);
      box(`${name}_ncard_bg`, 0.28, 0.22, 0.02, 0, stH + 0.04, stLen / 2 + 0.02, laminateWht, false, rack);
      plane(`${name}_ncard_n`, 0.26, 0.20, 0, stH + 0.04, stLen / 2 + 0.034, Math.PI, nMat, rack);
      plane(`${name}_ncard_s`, 0.26, 0.20, 0, stH + 0.04, stLen / 2 + 0.006, 0, nMat, rack);
      if (classLabel) {
        const cMat = makeClassHeaderMat(`${name}_n`, classLabel, classColor);
        box(`${name}_ncls_bg`, 0.44, 0.11, 0.02, 0, stH + 0.22, stLen / 2 + 0.02, laminateWht, false, rack);
        plane(`${name}_ncls_n`, 0.42, 0.10, 0, stH + 0.22, stLen / 2 + 0.034, Math.PI, cMat, rack);
        plane(`${name}_ncls_s`, 0.42, 0.10, 0, stH + 0.22, stLen / 2 + 0.006, 0, cMat, rack);
      }
    } else if (classLabel && southNum === null) {
      const cMat = makeClassHeaderMat(`${name}_cat`, classLabel, classColor);
      box(`${name}_cat_bg`, 0.44, 0.12, 0.02, 0, stH - 0.12, -stLen / 2 - 0.02, laminateWht, false, rack);
      plane(`${name}_cat_s`, 0.42, 0.11, 0, stH - 0.12, -stLen / 2 - 0.034, 0, cMat, rack);
    }
    if (southNum !== null) {
      const sMat = makeBlueNumberCardMat(southNum);
      plane(`${name}_scard_s`, 0.26, 0.20, 0, stH + 0.04, -stLen / 2 - 0.02, 0, sMat, rack);
      if (classLabel) {
        const scMat = makeClassHeaderMat(`${name}_s`, classLabel, classColor);
        plane(`${name}_scls_s`, 0.42, 0.10, 0, stH + 0.22, -stLen / 2 - 0.02, 0, scMat, rack);
      }
    }

    const stackShelfMap = {
      1:  { shelfId: 'shelf_1_4',  category: '000 Computer Science & Information',   dewey: '000–099' },
      7:  { shelfId: 'shelf_1_8',  category: '100 Philosophy, Ethics & Logic',       dewey: '100–199' },
      2:  { shelfId: 'shelf_1_12', category: '300 Social Sciences & Law',            dewey: '200–399' },
      8:  { shelfId: 'shelf_1_12', category: '300 Social Sciences & Law',            dewey: '200–399' },
      3:  { shelfId: 'shelf_2_4',  category: '500 Pure Sciences & Mathematics',      dewey: '400–599' },
      9:  { shelfId: 'shelf_2_4',  category: '500 Pure Sciences & Mathematics',      dewey: '400–599' },
      4:  { shelfId: 'shelf_2_8',  category: '600 Engineering, Technology & Health', dewey: '600–699' },
      10: { shelfId: 'shelf_2_8',  category: '600 Engineering, Technology & Health', dewey: '600–699' },
      5:  { shelfId: 'shelf_2_12', category: '800 Literature & World Classics',      dewey: '700–899' },
      11: { shelfId: 'shelf_2_12', category: '800 Literature & World Classics',      dewey: '700–899' },
      6:  { shelfId: 'shelf_3_4',  category: '900 History, Geography & Asian Studies', dewey: '900–999' },
      12: { shelfId: 'shelf_3_4',  category: '900 History, Geography & Asian Studies', dewey: '900–999' },
    };
    const mappedShelf = (stackNum && stackShelfMap[stackNum])
      || { shelfId: 'all_available', category: classLabel || 'General Circulation Books', dewey: classLabel || '000–999' };

    const isRotatedRack = Math.abs(Math.sin(rotY)) > 0.5;
    const shelfMeta = interactive ? {
      type: 'bookshelf',
      shelfId: mappedShelf.shelfId,
      label: shelfLabel,
      category: mappedShelf.category,
      dewey: mappedShelf.dewey,
      name: shelfLabel,
      prompt: `[E] Browse ${shelfLabel}`,
      position: new BABYLON.Vector3(sx, FLOOR_HEIGHT + 1.0, sz),
      halfW: isRotatedRack ? stLen / 2 : stD / 2,
      halfD: isRotatedRack ? stD / 2 : stLen / 2,
    } : null;

    [0.18, 0.58, 0.98, 1.38, 1.78, 2.14].forEach((sy, tIdx) => {
      const sh = box(`${name}_sh_${tIdx}`, stD, 0.024, stLen, 0, sy, 0, steelGrey, true, rack);
      if (shelfMeta && tIdx === 2) sh.metadata = shelfMeta;
      if (tIdx < 5) {
        const clusters = Math.max(2, Math.round(stLen / 0.85));
        const step = stLen / clusters;
        for (let cl = 0; cl < clusters; cl++) {
          const clZ = -stLen / 2 + step * (cl + 0.5);
          const clL = step * 0.86;
          const clH = 0.25 + ((tIdx + cl + (stackNum || 0)) % 3) * 0.022;
          const clD = stD - 0.08;
          const sMat = spineMats[(tIdx + cl + (stackNum || 0)) % spineMats.length];
          box(`${name}_bc_${tIdx}_${cl}`, clD, clH, clL, 0, sy + clH / 2 + 0.012, clZ, darkMetal, false, rack);
          plane(`${name}_bw_${tIdx}_${cl}`, clL, clH, -clD / 2 - 0.002, sy + clH / 2 + 0.012, clZ,  Math.PI / 2, sMat, rack);
          plane(`${name}_be_${tIdx}_${cl}`, clL, clH,  clD / 2 + 0.002, sy + clH / 2 + 0.012, clZ, -Math.PI / 2, sMat, rack);
        }
      }
    });
  }

  buildNorthSuites();

  // ── 4. GENERAL CIRCULATION Numbered Steel Stacks 1..6 (Photo 1, Photo 2, Panorama Video 00:02–00:04) ──
  // 6 long parallel North-South ranges (Z = 9.40 -> 18.00) numbered 1 (West) to 6 (East), plus South bays #7..12
  makeHangingSign('gen_circ_hang', 'GENERAL CIRCULATION', 0.42, 2.68, 18.48, 0.84, 0);
  const stackXs = [-3.70, -2.05, -0.40, 1.25, 2.90, 4.55];
  const deweyBands = ['000-199', '200-399', '400-599', '600-699', '700-899', '900-999'];
  stackXs.forEach((sx, idx) => {
    const numNorth = idx + 1;       // 1..6 visible in Photo 2 & Video 00:02–00:04 (all 6 interactive!)
    const numSouth = idx + 7;       // 7..12 visible in Photo 1 (also labeled on North end so #6 -> #12 line up in perspective!)
    const band     = deweyBands[idx];
    buildSteelBookRack(`gc_stack_n_${numNorth}`, sx, 16.00, 4.00, numNorth, true, `2F General Circulation Stack ${numNorth} (${band})`, null, band, '#991b1b');
    buildSteelBookRack(`gc_stack_s_${numSouth}`, sx, 11.40, 4.00, numSouth, true, `2F General Circulation Stack ${numSouth} (${band})`, numSouth, band, '#991b1b');
  });

  // Low tilted warm-brown wooden atlas stand + open reference atlas centered at Stack 5 North endcap (keeps Stack 5-6 aisle 100% open!)
  box('sf_atlas_stand', 0.72, 0.88, 0.56, 2.90, 0.44, 18.55, mahoganyWood, true);
  const atlasTop = box('sf_atlas_top', 0.76, 0.03, 0.62, 2.90, 0.90, 18.55, oakWood, false);
  atlasTop.rotation.x = 0.22;
  box('sf_atlas_book_cov', 0.56, 0.014, 0.38, 0, 0.022, 0, maroonChair, false, atlasTop);
  box('sf_atlas_book_pgL', 0.25, 0.018, 0.34, -0.135, 0.034, 0, warmWhite, false, atlasTop);
  box('sf_atlas_book_pgR', 0.25, 0.018, 0.34,  0.135, 0.034, 0, warmWhite, false, atlasTop);

  // ── 5. FACULTY AREA White Tables & Signage (Exact Panorama Video 00:00–00:03 + Photo 1 + Photo 2!) ──
  makeHangingSign('faculty_hang', 'FACULTY AREA', 2.20, 2.68, 22.05, 0.78, 0);
  // Foreground East-West white table line parallel to North Promenade (Video 00:00–00:03 & Photo 2!)
  // West table (Stacks 1-2): tan wire-frame chairs; Center & East tables (Stacks 3-6): maroon chairs + blue FACULTY AREA tents
  buildStudyTable('fac_wire_fg', -2.35, 21.10, laminateWht, laminateWht, 'wire',   { w: 1.45, l: 2.10, rotY: Math.PI / 2, deskTent: false });
  buildStudyTable('fac_fg_c',     0.75, 21.10, laminateWht, laminateWht, 'maroon', { w: 1.45, l: 2.20, rotY: Math.PI / 2, deskTent: true });
  buildStudyTable('fac_fg_e',     3.05, 21.10, laminateWht, laminateWht, 'maroon', { w: 1.45, l: 2.20, rotY: Math.PI / 2, deskTent: true });
  // Continuous flush end-to-end East column of 3 bare glossy white tables tightly alongside Stack 6 & 12 (Exact Photo 1 Right!)
  buildStudyTable('fac_wht_n',    6.20, 17.50, laminateWht, laminateWht, 'maroon', { w: 1.32, l: 2.60, rotY: 0,           deskTent: false });
  buildStudyTable('fac_wht_m',    6.20, 14.88, laminateWht, laminateWht, 'maroon', { w: 1.32, l: 2.60, rotY: 0,           deskTent: false });
  buildStudyTable('fac_wht_s',    6.20, 12.26, laminateWht, laminateWht, 'maroon', { w: 1.32, l: 2.60, rotY: 0,           deskTent: false });

  // ── 6. West Reading Wing: Single-Sided West-Facing Mahogany Study Carrels, 2 Full-Width Long Oak Table Columns & Recessed NW Entrance Alcove ──
  // Single-sided mahogany study carrels (flat solid back on East/Stack-1 side at X = -5.15; booths & chairs ONLY on West/Right side facing tables!)
  const carrelBackX = -5.15; // East solid vertical back panel facing Stack 1
  const carrelW     = 0.72;  // depth extending West (-5.87 .. -5.15)
  const carrelBayD  = 0.90;
  const carrelCount = 12;
  const carrelZ0    = 8.95;
  const carrelLen   = carrelCount * carrelBayD; // 10.80 m (Z = 8.50 .. 19.30)
  const carrelMidZ  = carrelZ0 + (carrelCount - 1) * carrelBayD / 2;
  // Flat solid vertical mahogany back wall along Stack 1 side (ZERO East-side desks or chairs!)
  box('sf_carrel_spine', 0.04, 1.36, carrelLen, carrelBackX, 0.68, carrelMidZ, mahoganyWood, true);
  // Single-sided stepped end-caps flush on East back (-5.15), sloping down ONLY toward the West (Right) seating side!
  for (const [endKey, ez] of [['n', carrelMidZ + carrelLen / 2 + 0.015], ['s', carrelMidZ - carrelLen / 2 - 0.015]]) {
    box(`sf_carrel_cap_${endKey}_lo`, 0.72, 0.78, 0.036, carrelBackX - 0.36, 0.39, ez, mahoganyWood, true);
    box(`sf_carrel_cap_${endKey}_m1`, 0.62, 0.20, 0.036, carrelBackX - 0.31, 0.88, ez, mahoganyWood, false);
    box(`sf_carrel_cap_${endKey}_m2`, 0.52, 0.20, 0.036, carrelBackX - 0.26, 1.08, ez, mahoganyWood, false);
    box(`sf_carrel_cap_${endKey}_hi`, 0.42, 0.18, 0.036, carrelBackX - 0.21, 1.27, ez, mahoganyWood, false);
  }
  for (let i = 0; i < carrelCount; i++) {
    const cz = carrelZ0 + i * carrelBayD;
    if (i > 0) {
      const dz = cz - carrelBayD / 2;
      box(`sf_carrel_div_${i}_lo`, 0.72, 0.78, 0.03, carrelBackX - 0.36, 0.39, dz, mahoganyWood, true);
      box(`sf_carrel_div_${i}_hi`, 0.52, 0.58, 0.03, carrelBackX - 0.26, 1.07, dz, mahoganyWood, true);
    }
    // West-facing study booth ONLY (opens right toward the 2 long golden-oak table columns)
    box(`carrel_w_${i}_desk`,  carrelW - 0.04, 0.032, carrelBayD - 0.04, carrelBackX - carrelW / 2, 0.74, cz, mahoganyWood, true);
    box(`carrel_w_${i}_shelf`, 0.24, 0.024, carrelBayD - 0.04, carrelBackX - 0.14, 1.12, cz, mahoganyWood, false);
    addMaroonMonoblocChair(`carrel_w_${i}_ch`, carrelBackX - 0.66, cz, Math.PI / 2, root);
  }

  // TWO LONG Spacious Parallel Columns of Warm Golden-Oak Reading Tables (Z = 5.76 -> 17.24, leaves wide 2.17 m open walkway ahead of PC Desk!)
  // Outer Window-side column (X = -13.45, 1.15 m off window wall) + Inner Carrel-side column (X = -9.60, 1.85 m center aisle & 2.45 m carrel aisle!)
  for (const tz of [6.90, 9.20, 11.50, 13.80, 16.10]) {
    buildStudyTable(`west_oak_w_${tz}`, -13.45, tz, oakWood, oakWood, 'maroon', { w: 1.32, l: 2.28 });
    buildStudyTable(`west_oak_e_${tz}`,  -9.60, tz, oakWood, oakWood, 'maroon', { w: 1.32, l: 2.28 });
  }

  // RECESSED NORTH-WEST ENTRANCE ALCOVE & DEWEY WALL RIGHT BESIDE 2F ENTRANCE DOOR (Panorama Video 00:06–00:09 & Close-Up Photo!)
  // (1) Large "Dewey Decimal Classification" wall chart + 4 rotary fan/AC switches mounted on East face of protruding Entrance Wall (sf_ent_wall_s, X = -11.245, Z = 22.62)
  const dtDeweyChart = new BABYLON.DynamicTexture('dt_sf_dewey_chart', { width: 384, height: 540 }, scene, false);
  {
    const dc = dtDeweyChart.getContext();
    dc.fillStyle = '#ffffff'; dc.fillRect(0, 0, 384, 540);
    dc.strokeStyle = '#1e293b'; dc.lineWidth = 6; dc.strokeRect(4, 4, 376, 532);
    dc.fillStyle = '#111827'; dc.font = '900 24px Arial, sans-serif'; dc.textAlign = 'center';
    dc.fillText('Dewey Decimal Classification', 192, 42);
    dc.fillStyle = '#b91c1c'; dc.fillRect(18, 56, 348, 4);
    const rows = [
      ['000-099', 'Computer Science & General'],
      ['100-199', 'Philosophy & Psychology'],
      ['200-299', 'Religion'],
      ['300-399', 'Social Sciences'],
      ['400-499', 'Language'],
      ['500-599', 'Science'],
      ['600-699', 'Technology'],
      ['700-799', 'Arts & Recreation'],
      ['800-899', 'Literature'],
      ['900-999', 'History & Geography'],
    ];
    dc.textAlign = 'left';
    rows.forEach(([code, desc], rIdx) => {
      const y = 96 + rIdx * 43;
      dc.fillStyle = '#111827'; dc.font = '900 18px Arial, sans-serif'; dc.fillText(code, 22, y);
      dc.fillStyle = '#334155'; dc.font = 'bold 16px Arial, sans-serif'; dc.fillText(desc, 110, y);
    });
    dtDeweyChart.update();
  }
  plane('sf_ent_dewey_poster', 0.78, 1.08, ENT_WALL_X + 0.088, 1.24, 22.48, -Math.PI / 2, makeUnlitSignMat('dewey_chart_2f', dtDeweyChart));
  for (const [sIdx, sz] of [[0, 22.22], [1, 22.38], [2, 22.54], [3, 22.70]]) {
    box(`sf_ent_sw_box_${sIdx}`, 0.04, 0.12, 0.10, ENT_WALL_X + 0.095, 1.94, sz, warmWhite, false);
    cyl(`sf_ent_sw_dial_${sIdx}`, 0.036, 0.036, 0.02, ENT_WALL_X + 0.12, 1.94, sz, steelGrey, false, root, 10);
    box(`sf_ent_sw_cd_${sIdx}`, 0.02, 1.18, 0.02, ENT_WALL_X + 0.095, 2.58, sz, warmWhite, false);
  }
  // (2) Varnished Open-Legged Wooden Sign-In Desk + Low Mahogany Stand + Green-Glass PC Desk clustered neatly in the MIDDLE of sf_foyer_wall_s (X ≈ -11.62!)
  box('sf_ent_signin_top',  1.05, 0.038, 0.52, -11.18, 0.745, 21.64, oakWood, true);
  box('sf_ent_signin_desk', 0.99, 0.36, 0.03, -11.18, 0.54, 21.88, mahoganyWood, true); // front modesty apron
  box('sf_ent_signin_sL',   0.03, 0.36, 0.46, -11.67, 0.54, 21.64, mahoganyWood, false);
  box('sf_ent_signin_sR',   0.03, 0.36, 0.46, -10.69, 0.54, 21.64, mahoganyWood, false);
  for (const [lx, lz] of [[-0.48, -0.21], [0.48, -0.21], [-0.48, 0.21], [0.48, 0.21]]) {
    box(`sf_ent_signin_lg_${lx}_${lz}`, 0.045, 0.73, 0.045, -11.18 + lx, 0.365, 21.64 + lz, mahoganyWood, false);
  }
  // (3) Low Mahogany Counter / Stand snugged right beside the sign-in desk along sf_foyer_wall_s (X = -12.30, Z = 21.66)
  box('sf_ent_mag_stand', 1.00, 0.78, 0.48, -12.30, 0.39, 21.66, mahoganyWood, true);
  box('sf_ent_mag_top',   1.04, 0.03, 0.52, -12.30, 0.79, 21.66, oakWood, false);
  // (4) Green-Glass-Topped Librarian Control PC Desk centered right in front of the pair (X = -11.60, Z = 20.42 — snug cluster in middle of wall!)
  box('sf_sw_ctrl_body',  1.32, 0.74, 0.68, -11.60, 0.37, 20.42, oakWood, true);
  box('sf_sw_ctrl_glass', 1.38, 0.02, 0.74, -11.60, 0.75, 20.42, greenGlass, false);
  box('sf_sw_ctrl_mon',   0.48, 0.32, 0.03, -11.47, 0.95, 20.31, matteBlack, false);
  cyl('sf_sw_ctrl_mst',   0.04, 0.10, 0.10, -11.47, 0.80, 20.31, matteBlack, false, root, 10);
  box('sf_sw_ctrl_cpu',   0.20, 0.42, 0.42, -11.07, 0.97, 20.42, matteBlack, false);
  box('sf_sw_ctrl_kb',    0.38, 0.015, 0.14, -11.47, 0.77, 20.53, matteBlack, false);
  addFacultyWireChair('sf_sw_ctrl_ch', -11.60, 21.06, Math.PI, root);

  // Warm cream plaster liner closing the South-West end wall cleanly from West window wall (-15.60) to South Mahogany Wall (+1.50, Z = 5.20!)
  const swWallSpan = 1.50 - (-15.60); // 17.10 m
  const swWallMidX = (-15.60 + 1.50) / 2;
  box('sf_sw_end_wall',  swWallSpan, CH, 0.08, swWallMidX, CH / 2, 5.20, creamWall, true);
  box('sf_sw_end_base',  swWallSpan, 0.09, 0.05, swWallMidX, 0.045, 5.26, steelGrey, false);
  box('sf_sw_end_crown', swWallSpan, 0.08, 0.06, swWallMidX, CH - 0.04, 5.26, darkWoodTrim, false);

  // ── 7. East Reading Wing: EAST-WEST Golden-Oak Tables, East Window Wall & Protruding NE "DULO" EXIT Box Room (Exact Mirror of ENTRANCE Door!) ──
  // 2 Columns x 6 Rows = 12 Warm Golden-Oak 6-seat tables oriented EAST-WEST (rotY = Math.PI/2)
  // Wide 1.70m center aisle (12.65 .. 14.35) so visitors walk smoothly between both table columns!
  for (const tz of [7.20, 9.70, 12.20, 14.70, 17.20, 19.70]) {
    buildStudyTable(`east_oak_w_${tz}`, 11.55, tz, oakWood, oakWood, 'maroon', { w: 1.24, l: 2.20, rotY: Math.PI / 2 });
    buildStudyTable(`east_oak_e_${tz}`, 15.45, tz, oakWood, oakWood, 'maroon', { w: 1.24, l: 2.20, rotY: Math.PI / 2 });
  }

  // East Exterior Window Wall (X = +17.27, Z = 5.30 -> 22.05 — mirrors boxZMin = 22.05 so EXIT door aligns 100% pantay with ENTRANCE!)
  const eWallX = X_E_WALL - 0.06; // 17.27
  const exitBoxZMin = 22.05;      // Exact symmetric mirror of Entrance boxZMin = 22.05!
  const eLen   = exitBoxZMin - 5.30; // 16.75 m
  const eMidZ  = (5.30 + exitBoxZMin) / 2; // 13.675
  box('sf_e_wall_low',  0.14, 0.85, eLen, eWallX, 0.425, eMidZ, creamWall, true);
  box('sf_e_wall_high', 0.14, CH - 1.78, eLen, eWallX, 1.78 + (CH - 1.78) / 2, eMidZ, creamWall, true);
  box('sf_e_wall_dado', 0.18, 0.034, eLen, eWallX - 0.02, 0.85, eMidZ, alumMat, false);
  box('sf_e_wall_val',  0.18, 0.045, eLen, eWallX - 0.02, 1.78, eMidZ, warmWhite, false);
  box('sf_e_wall_base', 0.17, 0.08, eLen, eWallX - 0.02, 0.04, eMidZ, steelGrey, false);
  box('sf_e_win_shade', 0.05, 0.93, eLen - 0.20, eWallX - 0.02, 1.315, eMidZ, warmWhite, false);
  for (const ey of [0.87, 1.32, 1.76]) {
    box(`sf_e_win_hbar_${ey}`, 0.08, 0.022, eLen - 0.20, eWallX - 0.03, ey, eMidZ, alumMat, false);
  }
  for (let ez = 6.6; ez < 21.8; ez += 1.8) {
    box(`sf_e_win_vbar_${ez.toFixed(1)}`, 0.08, 0.93, 0.02, eWallX - 0.03, 1.315, ez, alumMat, false);
  }
  for (const pz of [6.0, 9.8, 13.6, 17.4, 21.95]) {
    box(`sf_e_pil_${pz}`, 0.24, CH, 0.30, eWallX - 0.08, CH / 2, pz, creamWall, true);
  }
  // Authentic Photo 1 East wall window ACs including side-by-side twin units in the mid bay (14.8 & 16.0)
  for (const acz of [7.8, 11.6, 14.8, 16.0, 20.6]) {
    box(`sf_e_ac_fr_${acz}`, 0.20, 0.46, 0.66, eWallX - 0.09, 2.28, acz, warmWhite, false);
    box(`sf_e_ac_gr_${acz}`, 0.10, 0.34, 0.54, eWallX - 0.15, 2.28, acz, steelGrey, false);
    plane(`sf_e_ac_face_${acz}`, 0.54, 0.34, eWallX - 0.204, 2.28, acz, Math.PI / 2, winAcFaceMat);
    box(`sf_e_ac_sw_${acz}`, 0.04, 0.11, 0.08, eWallX - 0.10, 2.28, acz + 0.42, warmWhite, false);
    box(`sf_e_ac_cd_${acz}`, 0.02, 0.72, 0.02, eWallX - 0.10, 2.68, acz + 0.42, warmWhite, false);
  }

  // PROTRUDING NORTH-EAST "DULO" EXIT STAIRWELL BOX ROOM (X = 13.00 -> 17.27, Z = 22.05 -> 28.95)
  // EXACT 100% PANTAY ALIGNMENT WITH NW ENTRANCE DOOR: Z = 22.95 -> 25.21 (mid = 24.08, open South leaf Z = 22.95 -> 24.08)!
  const duloX    = 13.00;
  const exitZS   = 22.95;
  const exitZN   = 25.21;
  const exitZMid = (exitZS + exitZN) / 2; // 24.08 — identical to ENTRANCE dMid = 24.08!
  const exitSpan = exitZN - exitZS;       // 2.26 m — identical to ENTRANCE dSpan = 2.26 m!
  const exitH    = 2.38;
  const duloBoxW = eWallX - duloX;        // 4.27 m (13.00 -> 17.27)
  const duloMidX = (duloX + eWallX) / 2;
  // West face of Exit Box Room (X = 13.00, facing -X down the North Promenade): North wall, lintel, & South Fire-Extinguisher pillar!
  box('sf_dulo_wall_n',      0.16, CH, 28.95 - exitZN, duloX, CH / 2, (exitZN + 28.95) / 2, creamWall, true);
  box('sf_dulo_exit_lintel', 0.16, CH - exitH, exitSpan + 0.16, duloX, exitH + (CH - exitH) / 2, exitZMid, creamWall, true);
  // Miter-sealed South pier (Z = 21.97 -> 22.95 flush with South outer face of sf_dulo_wall_s!)
  const pierSDepth = exitZS - (exitBoxZMin - 0.08);
  const pierSMidZ  = ((exitBoxZMin - 0.08) + exitZS) / 2;
  box('sf_dulo_pillar_s',    0.20, CH, pierSDepth, duloX, CH / 2, pierSMidZ, creamWall, true);
  box('sf_dulo_base_s',      0.24, 0.09, pierSDepth + 0.02, duloX, 0.045, pierSMidZ, darkWoodTrim, false);
  // South wall of Exit Box Room (Z = 22.05, X = 13.00 -> 17.27) creating the recessed NE corner bay
  box('sf_dulo_wall_s',      duloBoxW + 0.08, CH, 0.16, duloMidX - 0.04, CH / 2, exitBoxZMin, creamWall, true);
  box('sf_dulo_wall_s_base', duloBoxW, 0.08, 0.04, duloMidX, 0.04, exitBoxZMin - 0.09, darkWoodTrim, false);
  // Rolling grey metal bulletin / directory stand standing in the recessed NE alcove FACING WEST (-X) straight toward the promenade
  const rbX = 16.45;
  const rbZ = 21.32;
  box('sf_ne_roll_board',    0.06, 1.38, 1.18, rbX, 1.26, rbZ, steelGrey, true);
  box('sf_ne_roll_face',     0.02, 1.24, 1.06, rbX - 0.035, 1.26, rbZ, darkMetal, false);
  box('sf_ne_roll_legL',     0.50, 1.88, 0.05, rbX, 0.94, rbZ - 0.59, steelGrey, false);
  box('sf_ne_roll_legR',     0.50, 1.88, 0.05, rbX, 0.94, rbZ + 0.59, steelGrey, false);

  // Wall-Mounted Red Fire Extinguisher + Vertical White Conduits & Twin Switch Boxes on South Pillar right beside EXIT Door
  const feZ = exitZS - 0.47; // 22.48 (centered on the 0.98 m South pier!)
  cyl('sf_ne_fe_tank', 0.15, 0.15, 0.48, duloX - 0.16, 1.12, feZ, fireRedMat, false, root, 16);
  cyl('sf_ne_fe_neck', 0.05, 0.07, 0.08, duloX - 0.16, 1.40, feZ, darkMetal, false, root, 10);
  box('sf_ne_fe_hdl',  0.03, 0.03, 0.14, duloX - 0.16, 1.45, feZ + 0.04, matteBlack, false);
  const feSignMat = makeRedHeaderSignMat('ne_fe_sign', 'FIRE EXTINGUISHER', { w: 256, h: 96, font: '900 22px Arial, sans-serif' });
  plane('sf_ne_fe_sign', 0.24, 0.10, duloX - 0.11, 1.72, feZ, Math.PI / 2, feSignMat);
  for (const cz of [exitZS - 0.18, exitZS - 0.10]) {
    box(`sf_dulo_cd_${cz.toFixed(2)}`, 0.022, CH - 1.50, 0.022, duloX - 0.11, 1.50 + (CH - 1.50) / 2, cz, warmWhite, false);
  }
  box('sf_dulo_sw1', 0.03, 0.11, 0.08, duloX - 0.11, 1.54, exitZS - 0.22, warmWhite, false);
  box('sf_dulo_sw2', 0.03, 0.11, 0.08, duloX - 0.11, 1.54, exitZS - 0.11, warmWhite, false);

  // Aluminum Double-Glass EXIT Doorway (X = 13.00, Z = 22.95 -> 25.21):
  // Left (North) leaf CLOSED w/ poster + Right (South) leaf SWUNG OPEN INWARD (+X) at Z = 23.00 -> 100% aligned with ENTRANCE open South leaf!
  box('sf_dulo_exit_jamb_s', 0.14, exitH, 0.06, duloX, exitH / 2, exitZS + 0.03, alumMat, true);
  box('sf_dulo_exit_jamb_n', 0.14, exitH, 0.06, duloX, exitH / 2, exitZN - 0.03, alumMat, true);
  box('sf_dulo_exit_hdr',    0.14, 0.06, exitSpan, duloX, exitH - 0.03, exitZMid, alumMat, false);
  const exLeafW = (exitSpan - 0.12) / 2; // 1.07 m — exact match to ENTRANCE leafW!
  const exHingeN = exitZN - 0.06;        // 25.15
  // Left (North) push-open aluminum glass leaf + colorful UB poster (hinged at North jamb Z = 25.15!)
  const exNPivot = new BABYLON.TransformNode('push_door_2f_exit_n', scene);
  exNPivot.parent = root;
  exNPivot.position = new BABYLON.Vector3(duloX, 0, exHingeN);
  const exLocalZ = -exLeafW / 2;
  box('sf_dulo_exit_leaf_n', 0.03, exitH - 0.16, exLeafW - 0.08, 0, exitH / 2, exLocalZ, glassMat, false, exNPivot);
  box('sf_dulo_exit_st1_n',  0.06, exitH, 0.055, 0, exitH / 2, -0.03,            alumMat, false, exNPivot);
  box('sf_dulo_exit_st2_n',  0.06, exitH, 0.055, 0, exitH / 2, -exLeafW + 0.03,  alumMat, false, exNPivot);
  box('sf_dulo_exit_top_n',  0.06, 0.06, exLeafW, 0, exitH - 0.06, exLocalZ, alumMat, false, exNPivot);
  box('sf_dulo_exit_bot_n',  0.06, 0.11, exLeafW, 0, 0.055, exLocalZ,        alumMat, false, exNPivot);
  box('sf_dulo_exit_bar_n',  0.06, 0.07, exLeafW, 0, 1.04, exLocalZ,         alumMat, false, exNPivot);
  const dtExitPost = new BABYLON.DynamicTexture('dt_sf_dulo_poster', { width: 256, height: 340 }, scene, false);
  {
    const ep = dtExitPost.getContext();
    ep.fillStyle = '#3b1c4a'; ep.fillRect(0, 0, 256, 340);
    ep.fillStyle = '#f59e0b'; ep.fillRect(10, 10, 236, 46);
    ep.fillStyle = '#ffffff'; ep.font = 'bold 20px Arial, sans-serif'; ep.textAlign = 'center';
    ep.fillText('UB LRC 2F EXIT', 128, 40);
    ep.fillStyle = '#fde68a'; ep.fillRect(24, 72, 208, 120);
    ep.fillStyle = '#93c5fd'; ep.fillRect(24, 208, 208, 108);
    dtExitPost.update();
  }
  plane('sf_dulo_exit_poster', 0.42, 0.56, -0.025, 1.54, exLocalZ, Math.PI / 2, makeUnlitSignMat('dulo_post_2f', dtExitPost), exNPivot);
  box('sf_dulo_exit_post_bk',  0.004, 0.56, 0.42, -0.020, 1.54, exLocalZ, laminateWht, false, exNPivot);

  registerPushDoor(scene, {
    id: 'sf_exit_north_leaf',
    pivot: exNPivot,
    floor: 1,
    centerX: duloX,
    centerZ: exHingeN - exLeafW / 2,
    normalX: 1,
    normalZ: 0,
    halfSpan: exLeafW / 2,
    closedAngle: 0,
    pushPositiveAngle: -1.42, // pushing East (+X) swings local -Z leaf East (+X)
    pushNegativeAngle:  1.42, // pushing West (-X) swings local -Z leaf West (-X)
  });
  // Right (South) open aluminum glass leaf swung inward (+X) at Z = 23.00 w/ complete 4-sided aluminum frame!
  const exLeafSX0 = duloX + 0.06;
  const exLeafSX  = exLeafSX0 + exLeafW / 2;
  const exLeafSZ  = exitZS + 0.05; // 23.00 — exact match to ENTRANCE sLeafOpenZ = 23.00!
  box('sf_dulo_exit_leaf_s', exLeafW - 0.08, exitH - 0.16, 0.03, exLeafSX, exitH / 2, exLeafSZ, glassMat, false);
  box('sf_dulo_exit_st1_s',  0.055, exitH, 0.06, exLeafSX0 + 0.027, exitH / 2, exLeafSZ, alumMat, false);
  box('sf_dulo_exit_st2_s',  0.055, exitH, 0.06, exLeafSX0 + exLeafW - 0.027, exitH / 2, exLeafSZ, alumMat, false);
  box('sf_dulo_exit_top_s',  exLeafW, 0.06, 0.06, exLeafSX, exitH - 0.06, exLeafSZ, alumMat, false);
  box('sf_dulo_exit_bot_s',  exLeafW, 0.11, 0.06, exLeafSX, 0.055, exLeafSZ, alumMat, false);
  box('sf_dulo_exit_bar_s',  exLeafW, 0.07, 0.06, exLeafSX, 1.04, exLeafSZ, alumMat, false);

  // Overhead White Air-Curtain Blower & Glowing Green EXIT Sign centered directly above EXIT doorway (Z = 24.08, matching ENTRANCE!)
  box('sf_dulo_aircurtain', 0.22, 0.20, 1.12, duloX - 0.14, exitH + 0.14, exitZMid, warmWhite, false);
  box('sf_dulo_air_grille', 0.02, 0.12, 0.98, duloX - 0.255, exitH + 0.12, exitZMid, matteBlack, false);
  const dtExit = new BABYLON.DynamicTexture('dt_sf_exit', { width: 256, height: 110 }, scene, false);
  {
    const ex = dtExit.getContext();
    ex.fillStyle = '#ffffff'; ex.fillRect(0, 0, 256, 110);
    ex.fillStyle = '#15803d'; ex.fillRect(10, 10, 236, 90);
    ex.fillStyle = '#ffffff'; ex.font = '900 54px Arial, sans-serif'; ex.textAlign = 'center'; ex.textBaseline = 'middle';
    ex.fillText('EXIT', 128, 56);
    dtExit.update();
  }
  plane('sf_dulo_exit_sign', 0.44, 0.16, duloX - 0.12, exitH + 0.48, exitZMid, Math.PI / 2, makeUnlitSignMat('dulo_exit_2f', dtExit));

  // REAL 3D WARM-LIT EXIT STAIRWELL VESTIBULE INTERIOR (X = 13.00 -> 17.27, Z = 22.05 -> 28.95 — visible right through the open EXIT door!)
  box('sf_dulo_vest_wall_e', 0.14, CH, 28.95 - exitBoxZMin, eWallX, CH / 2, (exitBoxZMin + 28.95) / 2, creamWall, true);
  // Warm golden sunlit exterior window glow shining into the Exit Stairwell
  const exitGlowMat = mat('dulo_sun_glow', 0.98, 0.85, 0.72, { emi: [0.68, 0.52, 0.38] });
  box('sf_dulo_exit_vest', 0.05, 1.50, 4.40, eWallX - 0.10, 1.75, 24.50, exitGlowMat, false);
  for (const gy of [1.35, 1.75, 2.15]) {
    box(`sf_dulo_win_hb_${gy}`, 0.08, 0.03, 4.40, eWallX - 0.13, gy, 24.50, darkWoodTrim, false);
  }
  for (let gz = 22.7; gz < 26.5; gz += 0.9) {
    box(`sf_dulo_win_vb_${gz.toFixed(1)}`, 0.08, 1.50, 0.03, eWallX - 0.13, 1.75, gz, darkWoodTrim, false);
  }
  // Wooden stairwell balustrade & descending steps visible inside the vestibule
  box('sf_dulo_stair_rail', 1.90, 0.96, 0.10, 15.20, 0.48, 25.85, amberWood, false);
  for (let s = 0; s < 6; s++) {
    box(`sf_dulo_stair_step_${s}`, 1.45, 0.05, 0.30, 15.20, -s * 0.16, 26.35 + s * 0.30, stairStepMat, false);
  }
  box('sf_dulo_vest_light', 1.24, 0.025, 0.22, 14.95, CH - 0.02, 23.52, trofferGlow, false);

  // Invisible walk-through trigger centered right inside the open EXIT South leaf -> teleports player cleanly down to 1st Floor North "EXIT" Staircase!
  const duloExitTrigger = BABYLON.MeshBuilder.CreateBox('sf_dulo_exit_trigger', { width: 1.60, height: 2.80, depth: 2.10 }, scene);
  duloExitTrigger.parent = root;
  duloExitTrigger.position = new BABYLON.Vector3(duloX + 0.65, 1.55, 23.52); // (13.65, 5.55, 23.52) world — exact straight line from ENTRANCE open South leaf!
  duloExitTrigger.isVisible = false;
  duloExitTrigger.checkCollisions = false;
  scene._sfDuloExit = {
    trigger:    duloExitTrigger,
    downDest:   new BABYLON.Vector3(-12.10, 1.7, 23.40),
    downTarget: new BABYLON.Vector3(-12.10, 1.5, 20.00),
  };
  // Authentic red/white triangular "SILENCE" wall plaque on East pilaster/wall (Photo 1 Left!)
  const dtTriSil = new BABYLON.DynamicTexture('dt_sf_tri_sil', { width: 256, height: 224 }, scene, false);
  {
    const tc = dtTriSil.getContext();
    tc.clearRect(0, 0, 256, 224);
    tc.beginPath();
    tc.moveTo(128, 14);
    tc.lineTo(242, 210);
    tc.lineTo(14, 210);
    tc.closePath();
    tc.fillStyle = '#ffffff';
    tc.fill();
    tc.strokeStyle = '#dc2626';
    tc.lineWidth = 14;
    tc.stroke();
    tc.fillStyle = '#b91c1c';
    tc.font = '900 32px Arial, sans-serif';
    tc.textAlign = 'center';
    tc.textBaseline = 'middle';
    tc.fillText('SILENCE', 128, 162);
    dtTriSil.update();
    dtTriSil.hasAlpha = true;
  }
  const triMat = makeUnlitSignMat('tri_sil_2f', dtTriSil);
  triMat.useAlphaFromDiffuseTexture = true;
  // Mounted cleanly on the solid upper cream plaster wall above the East roller blinds (Exact Photo 1 Left!)
  plane('sf_e_silence_sign', 0.38, 0.33, eWallX - 0.09, 2.22, 20.15, Math.PI / 2, triMat);
  // Small blue/white wall notice card beside the mid pilaster (Photo 1 Left!)
  box('sf_e_small_notice', 0.02, 0.24, 0.19, eWallX - 0.09, 2.02, 17.85, blueTentMat, false);

  // Dark-Mahogany Paneled Double-Door Entrance Wall to the 2F UNIVERSITY MUSEUM (Z = 5.30, X = +1.50 -> +17.28!)
  // Wide 1.60 m Museum double doorway at X = 8.55 -> 10.15 (center X = 9.35) with dual push-open mahogany leaves!
  const sWallZ = 5.30;
  const swX1   = 1.50;
  const swX2   = 17.28;
  const swSpan = swX2 - swX1;
  const swMid  = (swX1 + swX2) / 2;
  const musDoorX1 = 8.55;
  const musDoorX2 = 10.15;
  const musDoorMid = (musDoorX1 + musDoorX2) / 2; // 9.35
  const musDoorW   = musDoorX2 - musDoorX1;       // 1.60 m
  const musDoorH   = 2.25;

  // Continuous upper mahogany cornice frieze (preserves full 15.78 m width above door height) + flanking solid lower walls
  box('sf_s_mahog_wall',   swSpan, CH - musDoorH, 0.14, swMid, musDoorH + (CH - musDoorH) / 2, sWallZ, mahoganyWood, true);
  box('sf_s_mahog_wall_w', musDoorX1 - swX1, musDoorH, 0.14, (swX1 + musDoorX1) / 2, musDoorH / 2, sWallZ, mahoganyWood, true);
  box('sf_s_mahog_wall_e', swX2 - musDoorX2, musDoorH, 0.14, (musDoorX2 + swX2) / 2, musDoorH / 2, sWallZ, mahoganyWood, true);
  box('sf_s_mahog_base_w', musDoorX1 - swX1, 0.12, 0.18, (swX1 + musDoorX1) / 2, 0.06, sWallZ, darkWoodTrim, false);
  box('sf_s_mahog_base_e', swX2 - musDoorX2, 0.12, 0.18, (musDoorX2 + swX2) / 2, 0.06, sWallZ, darkWoodTrim, false);
  box('sf_s_mahog_crn',    swSpan, 0.14, 0.18, swMid, CH - 0.07, sWallZ, darkWoodTrim, false);
  for (const px of [1.8, 3.8, 5.8, 8.2, 10.5, 12.6, 14.8, 16.8]) {
    box(`sf_s_pil_${px}`, 0.18, CH, 0.18, px, CH / 2, sWallZ + 0.03, darkWoodTrim, false);
  }
  // Recessed architectural wood molding frames between pilasters across the full South mahogany wall
  for (const [bIdx, [bx1, bx2]] of [
    [0, [1.8, 3.8]], [1, [3.8, 5.8]], [2, [5.8, 8.2]],
    [3, [10.5, 12.6]], [4, [12.6, 14.8]], [5, [14.8, 16.8]],
  ]) {
    const bw = (bx2 - bx1) - 0.42;
    const bm = (bx1 + bx2) / 2;
    box(`sf_s_mold_up_${bIdx}`, bw, 1.48, 0.04, bm, 2.08, sWallZ + 0.075, darkWoodTrim, false);
    box(`sf_s_in_up_${bIdx}`,   bw - 0.14, 1.34, 0.045, bm, 2.08, sWallZ + 0.08, mahoganyWood, false);
    box(`sf_s_mold_lo_${bIdx}`, bw, 0.92, 0.04, bm, 0.68, sWallZ + 0.075, darkWoodTrim, false);
    box(`sf_s_in_lo_${bIdx}`,   bw - 0.14, 0.78, 0.045, bm, 0.68, sWallZ + 0.08, mahoganyWood, false);
  }

  // Dual Push-Open Mahogany Museum Double Doors (hinged at X = 8.57 & X = 10.13, parting symmetrically when pushed!)
  const musLeafW = 0.78;
  const musDoorPivotW = new BABYLON.TransformNode('push_door_2f_museum_w', scene);
  musDoorPivotW.parent = root;
  musDoorPivotW.position = new BABYLON.Vector3(musDoorX1 + 0.02, 0, sWallZ);
  box('sf_s_dbl_door_w',  musLeafW, musDoorH, 0.07,  musLeafW / 2, musDoorH / 2, 0, mahoganyWood, false, musDoorPivotW);
  box('sf_s_dbl_trim_w1', musLeafW - 0.16, 0.96, 0.085, musLeafW / 2, 1.56, 0, darkWoodTrim, false, musDoorPivotW);
  box('sf_s_dbl_trim_w2', musLeafW - 0.16, 0.66, 0.085, musLeafW / 2, 0.56, 0, darkWoodTrim, false, musDoorPivotW);
  box('sf_s_dbl_hdl_l',   0.028, 0.36, 0.045, musLeafW - 0.10, 1.06,  0.055, brassMat, false, musDoorPivotW);
  box('sf_s_dbl_hdl_li',  0.028, 0.36, 0.045, musLeafW - 0.10, 1.06, -0.055, brassMat, false, musDoorPivotW);

  const musDoorPivotE = new BABYLON.TransformNode('push_door_2f_museum_e', scene);
  musDoorPivotE.parent = root;
  musDoorPivotE.position = new BABYLON.Vector3(musDoorX2 - 0.02, 0, sWallZ);
  box('sf_s_dbl_door',    musLeafW, musDoorH, 0.07, -musLeafW / 2, musDoorH / 2, 0, mahoganyWood, false, musDoorPivotE);
  box('sf_s_dbl_trim_e1', musLeafW - 0.16, 0.96, 0.085, -musLeafW / 2, 1.56, 0, darkWoodTrim, false, musDoorPivotE);
  box('sf_s_dbl_trim_e2', musLeafW - 0.16, 0.66, 0.085, -musLeafW / 2, 0.56, 0, darkWoodTrim, false, musDoorPivotE);
  box('sf_s_dbl_hdl_r',   0.028, 0.36, 0.045, -musLeafW + 0.10, 1.06,  0.055, brassMat, false, musDoorPivotE);
  box('sf_s_dbl_hdl_ri',  0.028, 0.36, 0.045, -musLeafW + 0.10, 1.06, -0.055, brassMat, false, musDoorPivotE);

  // Brass door frame trim around the museum portal
  box('sf_s_mus_jamb_w', 0.06, musDoorH, 0.18, musDoorX1, musDoorH / 2, sWallZ, darkWoodTrim, false);
  box('sf_s_mus_jamb_e', 0.06, musDoorH, 0.18, musDoorX2, musDoorH / 2, sWallZ, darkWoodTrim, false);
  box('sf_s_mus_lintel', musDoorW + 0.14, 0.08, 0.20, musDoorMid, musDoorH + 0.04, sWallZ, darkWoodTrim, false);

  // Solid invisible collider sealing the West gap (X = 0.50..1.50) so the mahogany double doors are the sole entry
  const musWestGapCol = BABYLON.MeshBuilder.CreateBox('sf_s_mahog_wall_gap_col', { width: 1.04, height: CH, depth: 0.18 }, scene);
  musWestGapCol.parent = root;
  musWestGapCol.position = new BABYLON.Vector3(1.00, CH / 2, sWallZ);
  musWestGapCol.isVisible = false;
  musWestGapCol.isPickable = false;
  musWestGapCol.checkCollisions = true;

  // Secret 100%-completion lock collider across the museum double doors (silently blocks passage until 21/21 explored,
  // with zero "locked" hint; prefixed push_door_ so sceneOptimizer keeps it dynamic!)
  const musLockCollider = BABYLON.MeshBuilder.CreateBox('push_door_2f_museum_lock', { width: musDoorW + 0.08, height: musDoorH, depth: 0.20 }, scene);
  musLockCollider.parent = root;
  musLockCollider.position = new BABYLON.Vector3(musDoorMid, musDoorH / 2, sWallZ);
  musLockCollider.isVisible = false;
  musLockCollider.isPickable = false;
  musLockCollider.checkCollisions = true;

  const isMuseumLocked = (sc, pl) => {
    const qs = sc?._questSystem || pl?.questSystem;
    if (!qs || typeof qs.getProgress !== 'function') return true;
    const prog = qs.getProgress();
    return !(prog.totalSections > 0 && prog.visited >= prog.totalSections);
  };

  registerPushDoor(scene, {
    id: 'sf_museum_door_west',
    pivot: musDoorPivotW,
    floor: 1,
    centerX: musDoorMid,
    centerZ: sWallZ,
    normalX: 0,
    normalZ: -1,
    halfSpan: musDoorW / 2,
    closedAngle: 0,
    pushPositiveAngle:  1.42, // entering South (-Z) swings local +X West leaf inward South (-Z)
    pushNegativeAngle: -1.42, // exiting North (+Z) swings local +X West leaf outward North (+Z)
    isLocked: isMuseumLocked,
    lockCollider: musLockCollider,
  });
  registerPushDoor(scene, {
    id: 'sf_museum_door_east',
    pivot: musDoorPivotE,
    floor: 1,
    centerX: musDoorMid,
    centerZ: sWallZ,
    normalX: 0,
    normalZ: -1,
    halfSpan: musDoorW / 2,
    closedAngle: 0,
    pushPositiveAngle: -1.42, // entering South (-Z) swings local -X East leaf inward South (-Z)
    pushNegativeAngle:  1.42, // exiting North (+Z) swings local -X East leaf outward North (+Z)
    isLocked: isMuseumLocked,
    lockCollider: musLockCollider,
  });

  // Regal UB Maroon & Gold "UNIVERSITY MUSEUM" Header Plaque centered above the double doors (replaces incorrect EXIT sign!)
  const dtMusHdr = new BABYLON.DynamicTexture('dt_sf_museum_hdr', { width: 768, height: 192 }, scene, false);
  {
    const mc = dtMusHdr.getContext();
    mc.fillStyle = '#4a0b15'; mc.fillRect(0, 0, 768, 192);
    mc.strokeStyle = '#e5b84b'; mc.lineWidth = 10; mc.strokeRect(8, 8, 752, 176);
    mc.strokeStyle = 'rgba(229,184,75,0.45)'; mc.lineWidth = 3; mc.strokeRect(18, 18, 732, 156);
    mc.fillStyle = '#fde68a'; mc.font = 'bold 26px Georgia, serif'; mc.textAlign = 'center'; mc.textBaseline = 'middle';
    mc.fillText('UNIVERSITY OF BATANGAS • EST. 1946', 384, 52);
    mc.fillStyle = '#ffffff'; mc.font = '900 54px Georgia, serif';
    mc.fillText('UNIVERSITY MUSEUM', 384, 114);
    mc.fillStyle = '#f5d07a'; mc.font = 'bold 20px Arial, sans-serif';
    mc.fillText('HERITAGE, ARTIFACTS & ARCHIVES GALLERY', 384, 158);
    dtMusHdr.update();
  }
  box('sf_s_museum_sign_bg', 1.48, 0.38, 0.04, musDoorMid, 2.58, sWallZ + 0.09, darkWoodTrim, false);
  plane('sf_s_museum_sign',  1.42, 0.34, musDoorMid, 2.58, sWallZ + 0.114, Math.PI, makeUnlitSignMat('sf_mus_hdr', dtMusHdr));

  // ── 7B. WALK-IN UNIVERSITY OF BATANGAS MUSEUM INTERIOR (East Gallery X=7.57..17.26, Z=3.26..5.22 + Grand Hall X=0.56..7.55, Z=0.06..5.18) ──
  const buildUniversityMuseum = () => {
    const musWallMat   = mat('mus_wall',    0.94, 0.90, 0.83, { spec: 0.06, power: 16, emi: [0.22, 0.20, 0.17] });
    const musCarpetMat = mat('mus_carpet',  0.48, 0.08, 0.13, { spec: 0.05, power: 10, emi: [0.06, 0.01, 0.02] });
    const musGoldTrim  = mat('mus_gold',    0.86, 0.68, 0.22, { spec: 0.85, power: 64, emi: [0.14, 0.10, 0.02] });
    const musParquet   = makeWoodMat('mus_parquet', '#966135', 'rgba(255,224,180,0.08)', 'rgba(60,30,10,0.12)', { spec: 0.34, power: 48, emi: [0.08, 0.05, 0.02], vertical: false });
    const musPedGlass  = mat('mus_vitrine', 0.88, 0.95, 0.99, { spec: 0.92, power: 64, alpha: 0.22 });
    const musLeather   = mat('mus_bench',   0.22, 0.12, 0.09, { spec: 0.30, power: 32 });
    const musTerracot  = mat('mus_clay',    0.66, 0.34, 0.20, { spec: 0.25, power: 24 });
    const musIvory     = mat('mus_ivory',   0.95, 0.92, 0.84, { spec: 0.16, power: 20, emi: [0.12, 0.11, 0.09] });
    const musVelvet    = mat('mus_velvet',  0.34, 0.05, 0.09, { spec: 0.08, power: 12 });

    // Rich museum parquet floor overlays & UB Maroon velvet gallery runners (purely visual, flush over floor_m_sf & floor_e_sf!)
    box('sf_mus_fl_hall',   7.00, 0.008, 5.14,  4.05, 0.014, 2.62, musParquet,   false);
    box('sf_mus_fl_east',   9.72, 0.008, 1.98, 12.41, 0.014, 4.24, musParquet,   false);
    box('sf_mus_rug_entry', 1.60, 0.006, 1.72,  9.35, 0.019, 4.30, musCarpetMat, false);
    box('sf_mus_rug_hall',  5.20, 0.006, 3.30,  4.05, 0.019, 2.60, musCarpetMat, false);
    box('sf_mus_rug_corr',  8.40, 0.006, 1.12, 11.75, 0.019, 4.24, musCarpetMat, false);

    // Seamless warm off-white museum ceilings & black architectural gallery track lighting beams
    const musCeilM = BABYLON.MeshBuilder.CreateGround('sf_mus_ceil_m', { width: 7.04, height: 5.24 }, scene);
    musCeilM.parent = root; musCeilM.position = new BABYLON.Vector3(4.05, CH - 0.006, 2.62); musCeilM.rotation.x = Math.PI; musCeilM.material = warmWhite;
    const musCeilE = BABYLON.MeshBuilder.CreateGround('sf_mus_ceil_e', { width: 9.74, height: 2.08 }, scene);
    musCeilE.parent = root; musCeilE.position = new BABYLON.Vector3(12.42, CH - 0.006, 4.26); musCeilE.rotation.x = Math.PI; musCeilE.material = warmWhite;

    for (const tz of [1.20, 2.60, 4.05]) {
      box(`sf_mus_track_m_${tz}`, 5.60, 0.04, 0.06, 4.05, CH - 0.04, tz, matteBlack, false);
      for (const sx of [1.80, 3.30, 4.80, 6.30]) {
        cyl(`sf_mus_spot_m_${tz}_${sx}`, 0.06, 0.075, 0.14, sx, CH - 0.11, tz, matteBlack, false, root, 10);
        box(`sf_mus_lamp_m_${tz}_${sx}`, 0.055, 0.015, 0.055, sx, CH - 0.18, tz, trofferGlow, false);
      }
    }
    box('sf_mus_track_e', 8.60, 0.04, 0.06, 12.10, CH - 0.04, 4.24, matteBlack, false);
    for (const sx of [8.50, 10.20, 11.90, 13.60, 15.30]) {
      cyl(`sf_mus_spot_e_${sx}`, 0.06, 0.075, 0.14, sx, CH - 0.11, 4.24, matteBlack, false, root, 10);
      box(`sf_mus_lamp_e_${sx}`, 0.055, 0.015, 0.055, sx, CH - 0.18, 4.24, trofferGlow, false);
    }

    // Museum Perimeter Gallery Wall Liners (warm museum cream + mahogany wainscot & crown molding — zero bare grey wall!)
    const addMusWallLiner = (tag, w, d, cx, cz) => {
      box(`sf_mus_wl_${tag}`, w, CH, d, cx, CH / 2, cz, musWallMat, false);
      box(`sf_mus_wn_${tag}`, w, 0.88, d + 0.02, cx, 0.44, cz, mahoganyWood, false);
      box(`sf_mus_dr_${tag}`, w, 0.05, d + 0.04, cx, 0.90, cz, darkWoodTrim, false);
      box(`sf_mus_cr_${tag}`, w, 0.10, d + 0.04, cx, CH - 0.05, cz, darkWoodTrim, false);
    };
    addMusWallLiner('se_s',  9.70, 0.06, 12.42, 3.28); // South wall of East Gallery
    addMusWallLiner('e_end', 0.06, 2.00, 17.24, 4.26); // Far East wall
    addMusWallLiner('m_s',   7.02, 0.06,  4.04, 0.06); // South wall of Grand Hall
    addMusWallLiner('m_w',   0.06, 5.16,  0.56, 2.62); // West wall of Grand Hall
    addMusWallLiner('m_se',  0.06, 3.24,  7.52, 1.66); // East step wall of Grand Hall (Z = 0.04..3.28)
    addMusWallLiner('m_n',   1.00, 0.06,  1.04, 5.16); // Closes gap between sw_v_sf (0.50) & sf_s_mahog_wall (1.50)

    // Helper: Illuminated Museum Framed Gallery Artwork / Historical Panel
    const addMuseumArtwork = (tag, w, h, cx, cy, cz, rotY, title, subtitle, bg1, bg2, accent, lines) => {
      const an = new BABYLON.TransformNode('sf_mus_art_' + tag, scene);
      an.parent = root;
      an.position = new BABYLON.Vector3(cx, cy, cz);
      an.rotation.y = rotY;
      box(`mus_fr_${tag}`,   w + 0.10, h + 0.10, 0.04, 0, 0, 0, darkWoodTrim, false, an);
      box(`mus_gfr_${tag}`,  w + 0.04, h + 0.04, 0.046, 0, 0, 0.004, musGoldTrim, false, an);
      // Warm gallery picture light bar above frame
      box(`mus_plmp_${tag}`, Math.min(0.48, w * 0.5), 0.03, 0.09, 0, h / 2 + 0.09, 0.06, musGoldTrim, false, an);

      const dt = new BABYLON.DynamicTexture('dt_sf_mus_' + tag, { width: 640, height: 420 }, scene, false);
      const c = dt.getContext();
      const gr = c.createLinearGradient(0, 0, 640, 420);
      gr.addColorStop(0, bg1); gr.addColorStop(1, bg2);
      c.fillStyle = gr; c.fillRect(0, 0, 640, 420);
      c.strokeStyle = accent; c.lineWidth = 8; c.strokeRect(14, 14, 612, 392);
      c.fillStyle = accent; c.font = 'bold 20px Georgia, serif'; c.textAlign = 'center';
      c.fillText(subtitle, 320, 58);
      c.fillStyle = '#ffffff'; c.font = '900 36px Georgia, serif';
      c.fillText(title, 320, 110);
      // Decorative heritage crest / illustration frame
      c.fillStyle = 'rgba(255,255,255,0.10)';
      c.fillRect(58, 142, 524, 212);
      c.strokeStyle = 'rgba(253,230,138,0.55)'; c.lineWidth = 2; c.strokeRect(68, 152, 504, 192);
      c.fillStyle = '#f8fafc'; c.font = '21px Georgia, serif';
      lines.forEach((ln, idx) => c.fillText(ln, 320, 198 + idx * 42));
      dt.update();
      plane(`mus_cv_${tag}`, w, h, 0, 0, 0.026, Math.PI, makeUnlitSignMat('mus_' + tag, dt), an);
    };

    // 1. Focal Welcome Wall Directly Opposite the Mahogany Double Doors (X = 9.35, Z = 3.33, facing North +Z!)
    addMuseumArtwork(
      'welcome_focal', 2.30, 1.32, 9.35, 1.72, 3.33, 0,
      'UNIVERSITY OF BATANGAS MUSEUM', 'EST. 1946 • WESTERN PHILIPPINE COLLEGES',
      '#480a14', '#1b1019', '#f5c542',
      [
        'Preserving Eight Decades of Batangueño Academic Excellence',
        'Founding Charters • Historical Photographs • Cultural Treasures',
        'Walk West into the Grand Hall or East to the Archives Gallery',
      ]
    );

    // 2. East Gallery Wall Exhibits (South wall Z = 3.33 facing +Z & North wall Z = 5.20 facing -Z)
    addMuseumArtwork(
      'east_founding', 1.70, 1.08, 12.25, 1.72, 3.33, 0,
      'FOUNDING ERA (1946)', 'PIONEERING BATANGAS EDUCATION',
      '#2d1810', '#5a2b18', '#f5c542',
      ['Founded as Western Philippine Colleges', 'First Batangas City Campus & Early Scholars', 'Original Wooden Seal & Registrar Ledgers']
    );
    addMuseumArtwork(
      'east_heritage', 1.70, 1.08, 15.10, 1.72, 3.33, 0,
      'BATANGAS HERITAGE', 'TAAL LAKE & CALABARZON CULTURE',
      '#102a43', '#243b53', '#62d2a2',
      ['Historic Taal Basilica & Heritage Mansions', 'Traditional Barong Embroidery & Craftsmanship', 'Batangueño Literature, Music & Folk Arts']
    );
    addMuseumArtwork(
      'east_milestones', 1.75, 1.08, 13.65, 1.72, 5.20, Math.PI,
      '80 YEARS OF EXCELLENCE', 'UNIVERSITY STATUS & MODERN CAMPUS',
      '#3a0a14', '#6b1426', '#fde68a',
      ['2001: Granted Full University Status by CHED', 'ISO-Certified Quality & Global Alumni Network', '2026: UBLiVE Digital & Virtual Reality Library']
    );

    // 3. Grand Central Museum Hall Artworks (South wall Z = 0.11, West wall X = 0.61, East step wall X = 7.46)
    addMuseumArtwork(
      'hall_south_l', 1.85, 1.14, 2.35, 1.74, 0.11, 0,
      'HALL OF PRESIDENTS', 'LEADERSHIP THROUGH THE DECADES',
      '#2b1218', '#4f1824', '#f5c542',
      ['Honoring the Founders & University Presidents', 'Visionaries Who Shaped Batangas Higher Education', 'Decades of Service, Faith & Academic Honor']
    );
    addMuseumArtwork(
      'hall_south_r', 1.85, 1.14, 5.75, 1.74, 0.11, 0,
      'BRAHMAN PRIDE & HONORS', 'CHAMPIONSHIPS & NATIONAL AWARDS',
      '#172038', '#2a3c61', '#fbbf24',
      ['National Board Exam Topnotchers & Research Grants', 'NCAA-South & Regional Varsity Championships', 'Community Extension & Civic Service Awards']
    );
    addMuseumArtwork(
      'hall_west_main', 2.20, 1.24, 0.61, 1.74, 2.60, Math.PI / 2,
      'BATANGAS CULTURAL GALLERY', 'ARTIFACTS OF DAILY LIFE & ARTISTRY',
      '#1e2920', '#334d39', '#e5b84b',
      ['Handcrafted Earthenware, Textiles & Heirloom Relics', 'Historical Maps of Batangas Province (1800s–1950s)', 'Curated in Partnership with the UB Heritage Center']
    );
    addMuseumArtwork(
      'hall_east_step', 1.80, 1.12, 7.46, 1.74, 1.66, -Math.PI / 2,
      'RARE ARCHIVES & MANUSCRIPTS', 'SPECIAL COLLECTIONS',
      '#2c1a12', '#4a2c1d', '#f5d07a',
      ['Preserved Yearbooks, Campus Chronicles & Maps', 'Original Architectural Blueprints of UB Buildings', 'Ask Curator Ms. Elena for Guided Archive Tours']
    );

    // Helper: Illuminated Museum Glass Vitrine Display Pedestal Case
    const addDisplayVitrine = (tag, w, d, cx, cz, artifactBuilder) => {
      const vn = new BABYLON.TransformNode('sf_mus_vit_' + tag, scene);
      vn.parent = root;
      vn.position = new BABYLON.Vector3(cx, 0, cz);
      const baseH = 0.88;
      const hoodH = 0.68;
      box(`vit_base_${tag}`,  w, baseH, d, 0, baseH / 2, 0, mahoganyWood, true, vn);
      box(`vit_kick_${tag}`,  w - 0.06, 0.08, d - 0.06, 0, 0.04, 0, darkWoodTrim, false, vn);
      box(`vit_deck_${tag}`,  w + 0.04, 0.04, d + 0.04, 0, baseH, 0, darkWoodTrim, false, vn);
      box(`vit_velv_${tag}`,  w - 0.08, 0.025, d - 0.08, 0, baseH + 0.025, 0, musVelvet, false, vn);
      // Clear glass display hood + brass corner framing & overhead micro-LED bar
      box(`vit_gls_${tag}`,   w - 0.04, hoodH, d - 0.04, 0, baseH + hoodH / 2, 0, musPedGlass, false, vn);
      box(`vit_cap_${tag}`,   w + 0.02, 0.045, d + 0.02, 0, baseH + hoodH + 0.02, 0, darkWoodTrim, false, vn);
      box(`vit_led_${tag}`,   w - 0.24, 0.015, 0.06, 0, baseH + hoodH - 0.01, 0, trofferGlow, false, vn);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        box(`vit_post_${tag}_${sx}_${sz}`, 0.022, hoodH, 0.022, sx * (w / 2 - 0.02), baseH + hoodH / 2, sz * (d / 2 - 0.02), musGoldTrim, false, vn);
      }
      // Small angled brass museum plaque on pedestal front
      box(`vit_plq_${tag}`, 0.34, 0.11, 0.016, 0, baseH - 0.14, d / 2 + 0.01, musGoldTrim, false, vn);
      if (artifactBuilder) artifactBuilder(vn, baseH + 0.04);
    };

    // Centerpiece Grand Island Vitrine in Main Museum Hall (X = 4.05, Z = 2.55 — leaves >= 1.55m clear walkways on ALL 4 sides!)
    addDisplayVitrine('center_crest', 1.72, 0.86, 4.05, 2.55, (vn, y0) => {
      // Golden UB Commemorative Ceremonial Mace & Founding Bell + Leather Charter Book
      cyl('art_bell_base', 0.24, 0.28, 0.08, -0.45, y0 + 0.04, 0, darkWoodTrim, false, vn, 16);
      cyl('art_bell_body', 0.10, 0.22, 0.28, -0.45, y0 + 0.22, 0, musGoldTrim,  false, vn, 16);
      cyl('art_bell_top',  0.05, 0.07, 0.08, -0.45, y0 + 0.38, 0, musGoldTrim,  false, vn, 12);
      // Open Founding Charter Book on tilted brass cradle (center)
      const chBook = box('art_charter_bk', 0.42, 0.05, 0.30, 0, y0 + 0.10, 0, musIvory, false, vn);
      chBook.rotation.x = 0.24;
      const chCov  = box('art_charter_cv', 0.45, 0.025, 0.33, 0, y0 + 0.075, 0, musCarpetMat, false, vn);
      chCov.rotation.x = 0.24;
      // Golden Championship Chalice Trophy (right)
      cyl('art_cup_base', 0.14, 0.18, 0.09, 0.48, y0 + 0.045, 0, darkWoodTrim, false, vn, 14);
      cyl('art_cup_stem', 0.04, 0.05, 0.16, 0.48, y0 + 0.17,  0, musGoldTrim,  false, vn, 12);
      cyl('art_cup_bowl', 0.20, 0.08, 0.20, 0.48, y0 + 0.34,  0, musGoldTrim,  false, vn, 16);
    });

    // West Wall Cultural Pottery & Scroll Vitrine (X = 1.06, Z = 2.60)
    addDisplayVitrine('west_pottery', 0.66, 1.38, 1.06, 2.60, (vn, y0) => {
      cyl('art_jar1_bot', 0.24, 0.14, 0.26, 0, y0 + 0.13, -0.32, musTerracot, false, vn, 16);
      cyl('art_jar1_top', 0.12, 0.24, 0.16, 0, y0 + 0.34, -0.32, musTerracot, false, vn, 16);
      cyl('art_jar2_b',   0.18, 0.12, 0.22, 0, y0 + 0.11,  0.30, musIvory,    false, vn, 14);
      box('art_scroll',   0.18, 0.05, 0.40, 0, y0 + 0.04,  0.00, musIvory,    false, vn);
    });

    // East Gallery End Showcase Vitrine (X = 16.65, Z = 4.24 — framing the far end of the East Gallery!)
    addDisplayVitrine('east_end_case', 0.72, 1.18, 16.65, 4.24, (vn, y0) => {
      box('art_arch_base', 0.44, 0.04, 0.72, 0, y0 + 0.02, 0, musIvory, false, vn);
      box('art_arch_bldg', 0.26, 0.18, 0.46, 0, y0 + 0.13, 0, musWallMat, false, vn);
      box('art_arch_roof', 0.30, 0.06, 0.50, 0, y0 + 0.25, 0, musCarpetMat, false, vn);
    });

    // Sleek Museum Gallery Leather Bench in Grand Hall (X = 4.05, Z = 4.55 — facing centerpiece & South gallery!)
    box('sf_mus_bench_seat', 1.56, 0.09, 0.46, 4.05, 0.46, 4.55, musLeather, true);
    box('sf_mus_bench_l1',   0.06, 0.44, 0.40, 3.38, 0.22, 4.55, darkWoodTrim, false);
    box('sf_mus_bench_l2',   0.06, 0.44, 0.40, 4.72, 0.22, 4.55, darkWoodTrim, false);
  };
  buildUniversityMuseum();

  // ── 8. Glossy Warm Off-White 2F Painted Ceiling Overlay, Fluorescent Strip Lights, Point Fill Lights & Open Wire-Cage Orbit Fans ──
  // Semi-gloss warm off-white painted ceiling (matches Photos 1–3 & Videos 1–2 so walls meet a clean bright ceiling without grey cast!)
  const dtCeil = new BABYLON.DynamicTexture('dt_sf_ceil', { width: 512, height: 512 }, scene, false);
  {
    const cc = dtCeil.getContext();
    cc.fillStyle = '#dddad1';
    cc.fillRect(0, 0, 512, 512);
    cc.fillStyle = '#cbc8be';
    cc.fillRect(0, 0, 512, 3);
    cc.fillRect(0, 0, 3, 512);
    dtCeil.update();
    dtCeil.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    dtCeil.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    dtCeil.uScale = 10;
    dtCeil.vScale = 8;
  }
  const sfCeilMat = new BABYLON.StandardMaterial('mat_sf_ceiling', scene);
  sfCeilMat.diffuseTexture = dtCeil;
  sfCeilMat.specularColor  = new BABYLON.Color3(0.18, 0.18, 0.18);
  sfCeilMat.specularPower  = 56;
  sfCeilMat.emissiveColor  = new BABYLON.Color3(0.34, 0.33, 0.31);
  sfCeilMat.maxSimultaneousLights = 4;
  const sfCeilMesh = BABYLON.MeshBuilder.CreateGround('sf_ceiling_main', { width: 33.54, height: 23.90 }, scene);
  sfCeilMesh.parent = root;
  sfCeilMesh.position = new BABYLON.Vector3(0.57, CH - 0.006, 17.08);
  sfCeilMesh.rotation.x = Math.PI;
  sfCeilMesh.material = sfCeilMat;
  sfCeilMesh.checkCollisions = false;

  for (const lx of [-13.45, -9.60, -3.40, 2.00, 7.60, 13.40]) {
    for (const lz of [7.50, 12.00, 16.50, 21.00]) {
      box(`sf_fl_base_${lx}_${lz}`, 0.14, 0.035, 1.32, lx, CH - 0.018, lz, warmWhite, false);
      box(`sf_fl_tube_${lx}_${lz}`, 0.07, 0.022, 1.24, lx, CH - 0.038, lz, trofferGlow, false);
    }
  }
  // North Promenade cross-corridor ceiling fluorescent line (clear of ENT_WALL_X = -7.72 and shining over NE alcove!)
  for (const lx of [-6.20, -2.20, 1.80, 5.80, 9.80, 13.80]) {
    box(`sf_fl_prom_b_${lx}`, 0.14, 0.035, 1.32, lx, CH - 0.018, 23.80, warmWhite, false);
    box(`sf_fl_prom_t_${lx}`, 0.07, 0.022, 1.24, lx, CH - 0.038, 23.80, trofferGlow, false);
  }
  const buildCeilingOrbitFan = (fx, fz) => {
    cyl(`sf_fan_can_${fx}_${fz}`, 0.12, 0.12, 0.03, fx, CH - 0.015, fz, warmWhite, false, root, 12);
    cyl(`sf_fan_rod_${fx}_${fz}`, 0.022, 0.022, 0.22, fx, CH - 0.12, fz, warmWhite, false, root, 10);
    const fanHead = new BABYLON.TransformNode(`sf_fan_hd_${fx}_${fz}`, scene);
    fanHead.parent = root;
    fanHead.position = new BABYLON.Vector3(fx, CH - 0.26, fz);
    fanHead.rotation.x = 0.22; // authentic slight downward orbit tilt (Photo 3 & Video 1!)
    cyl(`sf_fan_hub_${fx}_${fz}`, 0.10, 0.11, 0.08, 0, 0.02, 0, warmWhite, false, fanHead, 12);
    const outerRing = BABYLON.MeshBuilder.CreateTorus(`sf_fan_cage_${fx}_${fz}`, {
      diameter: 0.44, thickness: 0.014, tessellation: 20,
    }, scene);
    outerRing.parent = fanHead;
    outerRing.material = chromeMat;
    const innerRing = BABYLON.MeshBuilder.CreateTorus(`sf_fan_in_${fx}_${fz}`, {
      diameter: 0.24, thickness: 0.009, tessellation: 16,
    }, scene);
    innerRing.parent = fanHead;
    innerRing.material = chromeMat;
    box(`sf_fan_st1_${fx}_${fz}`, 0.43, 0.007, 0.007, 0, -0.01, 0, chromeMat, false, fanHead);
    box(`sf_fan_st2_${fx}_${fz}`, 0.007, 0.007, 0.43, 0, -0.01, 0, chromeMat, false, fanHead);
    // 3 angled fan blades inside the open wire cage
    for (let b = 0; b < 3; b++) {
      const ang = (b * Math.PI * 2) / 3;
      const blade = box(`sf_fan_bl_${fx}_${fz}_${b}`, 0.16, 0.006, 0.062, Math.cos(ang) * 0.105, 0, Math.sin(ang) * 0.105, alumMat, false, fanHead);
      blade.rotation.y = -ang;
      blade.rotation.x = 0.22;
    }
  };
  for (const [fx, fz] of [
    [-5.50, 23.65], [1.80, 23.65], [10.80, 23.65],
    [-11.50, 13.80], [-11.50, 19.20], [-2.00, 14.20], [-2.00, 20.60],
    [ 5.60, 14.20], [ 5.60, 20.60], [12.40, 10.60], [12.40, 16.40], [12.40, 21.80],
  ]) {
    buildCeilingOrbitFan(fx, fz);
  }
  // Broad warm-white ceiling PointLights parented to 2F root (disabled while on 1F; enabled by syncFloorLights when on 2F so only 4 total lights compile!)
  if (typeof BABYLON.PointLight === 'function') {
    for (const [lKey, lx, lz] of [['w', -3.5, 17.5], ['e', 10.0, 20.0]]) {
      const pt = new BABYLON.PointLight(`sf_pt_light_${lKey}`, new BABYLON.Vector3(lx, 2.55, lz), scene);
      pt.parent    = root;
      pt.diffuse   = new BABYLON.Color3(1.0, 0.98, 0.94);
      pt.specular  = new BABYLON.Color3(0.10, 0.10, 0.10);
      pt.intensity = 0.22;
      pt.range     = 28.0;
      pt.setEnabled?.(false);
    }
  }

  return root;
}
