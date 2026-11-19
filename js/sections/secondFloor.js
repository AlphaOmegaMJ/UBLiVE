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

export function buildSecondFloor(scene, parent) {
  const root = new BABYLON.TransformNode('second_floor_interior', scene);
  root.parent = parent;
  root.metadata = { type: 'section', id: 'second_floor_hall', label: '2F Reading Hall & General Circulation' };

  // ── Material Palette ────────────────────────────────────────────────────────
  const mat = (name, r, g, b, { spec = 0.14, power = 24, emi = null, alpha = 1 } = {}) => {
    const m = new BABYLON.StandardMaterial('mat_sf_' + name, scene);
    m.diffuseColor  = new BABYLON.Color3(r, g, b);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = power;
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

  const creamWall    = mat('cream_wall',   0.94, 0.93, 0.89, { spec: 0.06, emi: [0.09, 0.09, 0.08] });
  const warmWhite    = mat('warm_white',   0.96, 0.96, 0.95, { spec: 0.14, power: 24, emi: [0.08, 0.08, 0.08] });
  const amberWood    = mat('amber_wood',   0.68, 0.42, 0.17, { spec: 0.28, power: 32 }); // Discussion Room 3 & New Acquisitions paneling
  const oakWood      = mat('oak_wood',     0.64, 0.39, 0.20, { spec: 0.24, power: 32 }); // Warm golden-oak study tables
  const mahoganyWood = mat('mahogany',     0.42, 0.18, 0.09, { spec: 0.24, power: 32 }); // Study Carrels, Low Bookcase & South Back Wall
  const darkWoodTrim = mat('dark_trim',    0.28, 0.13, 0.06, { spec: 0.18, power: 24 });
  const laminateWht  = mat('lam_white',    0.92, 0.93, 0.94, { spec: 0.30, power: 36, emi: [0.06, 0.06, 0.06] }); // White Faculty Area & Circulation desks
  const matteBlack   = mat('matte_black',  0.10, 0.11, 0.13, { spec: 0.32, power: 32 });
  const steelGrey    = mat('steel_grey',   0.64, 0.67, 0.70, { spec: 0.38, power: 36, emi: [0.06, 0.06, 0.07] }); // Slotted steel stacks
  const darkMetal    = mat('dark_metal',   0.32, 0.35, 0.38, { spec: 0.35, power: 32 });
  const alumMat      = mat('alum_silver',  0.80, 0.82, 0.85, { spec: 0.85, power: 64, emi: [0.08, 0.08, 0.09] });
  const chromeMat    = mat('chrome_steel', 0.86, 0.88, 0.92, { spec: 0.92, power: 64, emi: [0.10, 0.10, 0.11] });
  const blueLamMat   = mat('opac_blue',    0.14, 0.36, 0.68, { spec: 0.30, power: 32 });
  const blueTentMat  = mat('tent_blue',    0.16, 0.48, 0.80, { spec: 0.18, power: 20 });
  const maroonChair  = mat('maroon_chr',   0.48, 0.07, 0.14, { spec: 0.22, power: 28 }); // Maroon monobloc chairs
  const tanPadMat    = mat('tan_pad',      0.72, 0.50, 0.28, { spec: 0.22, power: 24 }); // Black wire-frame tan Faculty chairs
  const stairStepMat = mat('stair_cream',  0.89, 0.83, 0.73, { spec: 0.15, power: 20 });
  const rollerShade  = mat('roller_shade', 0.89, 0.85, 0.78, { spec: 0.08, power: 16, emi: [0.12, 0.11, 0.09] }); // Frosted/amber horizontal window shades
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

  // Reusable monobloc & wire-frame chair builders
  const addMaroonMonoblocChair = (pfx, cx, cz, rotY, par = root) => {
    const ch = new BABYLON.TransformNode('sf_ch_' + pfx, scene);
    ch.parent = par;
    ch.position = new BABYLON.Vector3(cx, 0, cz);
    ch.rotation.y = rotY;
    box(`${pfx}_seat`, 0.40, 0.036, 0.38, 0, 0.44, 0, maroonChair, false, ch);
    box(`${pfx}_back`, 0.38, 0.38, 0.028, 0, 0.64, -0.18, maroonChair, false, ch);
    box(`${pfx}_armL`, 0.032, 0.03, 0.28, -0.19, 0.56, -0.02, maroonChair, false, ch);
    box(`${pfx}_armR`, 0.032, 0.03, 0.28,  0.19, 0.56, -0.02, maroonChair, false, ch);
    for (const [lx, lz] of [[-0.16, -0.15], [0.16, -0.15], [-0.16, 0.15], [0.16, 0.15]]) {
      cyl(`${pfx}_lg_${lx}_${lz}`, 0.028, 0.022, 0.43, lx, 0.215, lz, maroonChair, false, ch, 8);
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

  // Reusable 6-seat rectangular study table (used in Golden Oak wings & White Faculty Area)
  const buildStudyTable = (name, tx, tz, topMat, panelMat, chairType = 'maroon', { w = 1.38, l = 2.46, rotY = 0, deskTent = false } = {}) => {
    const tn = new BABYLON.TransformNode('sf_tbl_' + name, scene);
    tn.parent = root;
    tn.position = new BABYLON.Vector3(tx, 0, tz);
    tn.rotation.y = rotY;
    const h = 0.75;
    box(`${name}_top`,   w, 0.04, l, 0, h - 0.02, 0, topMat, true, tn);
    box(`${name}_panN`,  w - 0.08, h - 0.04, 0.04, 0, (h - 0.04) / 2,  l / 2 - 0.07, panelMat, true, tn);
    box(`${name}_panS`,  w - 0.08, h - 0.04, 0.04, 0, (h - 0.04) / 2, -l / 2 + 0.07, panelMat, true, tn);
    box(`${name}_mod`,   0.03, 0.42, l - 0.18, 0, h - 0.25, 0, panelMat, false, tn);

    const chairZs = chairType === 'wire' ? [-0.58, 0.58] : [-0.78, 0, 0.78];
    chairZs.forEach((cz, idx) => {
      const fn = chairType === 'wire' ? addFacultyWireChair : addMaroonMonoblocChair;
      fn(`${name}_w_${idx}`, -w / 2 - 0.14, cz,  Math.PI / 2, tn);
      fn(`${name}_e_${idx}`,  w / 2 + 0.14, cz, -Math.PI / 2, tn);
    });

    if (deskTent) {
      box(`${name}_tent`, 0.14, 0.12, 0.34, 0, h + 0.06, 0, blueTentMat, false, tn);
    }
    return tn;
  };

  // ── 1. Smooth Pale Sage-Grey Glossy Vinyl Floor Overlay ──────────────────────
  const buildEpoxyVinylFloor = () => {
    const dtEpoxy = new BABYLON.DynamicTexture('dt_sf_epoxy', { width: 512, height: 512 }, scene, false);
    const ctx = dtEpoxy.getContext();
    ctx.fillStyle = '#ced6cf'; // Subtle sage-grey smooth epoxy finish (Photos 1–3 & Videos 1–2)
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#b4bdb6'; // Expansion joint control seams every ~3.2m
    ctx.fillRect(0, 0, 512, 3);
    ctx.fillRect(0, 0, 3, 512);
    dtEpoxy.update();
    dtEpoxy.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    dtEpoxy.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;

    const addPatch = (name, x1, x2, z1, z2) => {
      const w = Math.abs(x2 - x1);
      const d = Math.abs(z2 - z1);
      const tex = dtEpoxy.clone();
      tex.uScale = w / 3.4;
      tex.vScale = d / 3.4;
      const fMat = new BABYLON.StandardMaterial('mat_sf_fl_' + name, scene);
      fMat.diffuseTexture = tex;
      fMat.specularColor  = new BABYLON.Color3(0.45, 0.47, 0.45);
      fMat.specularPower  = 72;
      fMat.emissiveColor  = new BABYLON.Color3(0.08, 0.08, 0.08);
      const g = BABYLON.MeshBuilder.CreateGround('sf_epoxy_' + name, { width: w, height: d }, scene);
      g.parent = root;
      g.position = new BABYLON.Vector3((x1 + x2) / 2, 0.004, (z1 + z2) / 2);
      g.material = fMat;
      g.checkCollisions = false;
      g.receiveShadows  = true;
    };

    addPatch('w', -17.33, -1.33, 5.15, 29.01);
    addPatch('m',  -1.33,  7.57, 0.00, 29.01);
    addPatch('e',   7.57, 17.33, 3.24, 29.01);
  };
  buildEpoxyVinylFloor();

  // ── 2. West Stairwell Landing & Aluminum Double Glass "ENTRANCE" (X = -11.33, Video 1 00:00) ──
  const buildStairwellAndEntrance = () => {
    const px = X_W_MID; // -11.33

    // Guardrails on West edge of descending stairs (keeping North/South paths to ENTRANCE & SW doorway clear)
    box('sf_stairN_well_rail_w', 0.06, 0.96, 2.20, -12.90, 0.48, 27.75, chromeMat, true);
    box('sf_stairS_well_rail_w', 0.06, 0.96, 2.20, -12.90, 0.48,  6.25, chromeMat, true);
    for (let s = 0; s < 5; s++) {
      box(`sf_stairN_step_${s}`, 1.48, 0.04, 0.28, -12.10, -s * 0.16, 27.50 + s * 0.28, stairStepMat, false);
      box(`sf_stairS_step_${s}`, 1.48, 0.04, 0.28, -12.10, -s * 0.16,  6.50 - s * 0.28, stairStepMat, false);
    }

    // North Foyer Wall & Aluminum Double Glass ENTRANCE Doorway (Z = 23.20 -> 25.50 — Video 1 00:00!)
    const dS = 23.20;
    const dN = 25.46;
    const dMid = (dS + dN) / 2; // 24.33
    const dSpan = dN - dS;      // 2.26m
    const dH = 2.38;

    // Enclosed 2F Stairwell Landing Box Room (X = -16.10 -> -11.33, Z = 23.08 -> 28.95)
    // Encloses the spawn landing (-14.49, 5.51, 24.39) cleanly on South, West, and North, facing the East ENTRANCE doorway
    const boxXMin = -16.10;
    const boxXMax = px;    // -11.33
    const boxW    = boxXMax - boxXMin; // 4.77 m
    const boxMidX = (boxXMin + boxXMax) / 2; // -13.715
    const boxZMin = 23.08; // flush at South edge of ENTRANCE doorway (dS = 23.20)
    const boxZMax = 28.95; // flush inside North perimeter wall
    const boxD    = boxZMax - boxZMin; // 5.87 m
    const boxMidZ = (boxZMin + boxZMax) / 2; // 26.015

    // South wall closing the landing off from the exterior West corridor
    box('sf_foyer_wall_s',  boxW, CH, 0.16, boxMidX, CH / 2, boxZMin, creamWall, true);
    box('sf_foyer_base_s',  boxW, 0.10, 0.04, boxMidX, 0.05, boxZMin + 0.09, darkWoodTrim, false);
    box('sf_foyer_crown_s', boxW, 0.08, 0.06, boxMidX, CH - 0.04, boxZMin + 0.09, darkWoodTrim, false);

    // West wall closing the back of the box room (~1.61 m behind spawn X = -14.49)
    box('sf_foyer_wall_w',  0.16, CH, boxD + 0.16, boxXMin, CH / 2, boxMidZ, creamWall, true);
    box('sf_foyer_base_w',  0.04, 0.10, boxD, boxXMin + 0.09, 0.05, boxMidZ, darkWoodTrim, false);
    box('sf_foyer_crown_w', 0.06, 0.08, boxD, boxXMin + 0.09, CH - 0.04, boxMidZ, darkWoodTrim, false);

    // North interior wall liner + trim + "STAIRS TO 1F" sign above descending North stairwell
    box('sf_foyer_wall_n',  boxW, CH, 0.12, boxMidX, CH / 2, boxZMax, creamWall, true);
    box('sf_foyer_base_n',  boxW, 0.10, 0.04, boxMidX, 0.05, boxZMax - 0.07, darkWoodTrim, false);
    box('sf_foyer_crown_n', boxW, 0.08, 0.06, boxMidX, CH - 0.04, boxZMax - 0.07, darkWoodTrim, false);
    const stairsDownSignMat = makeRedHeaderSignMat('sf_stairs_down', 'STAIRS TO 1F', { w: 320, h: 96, font: '900 34px Arial, sans-serif' });
    plane('sf_foyer_stairs_sign', 0.62, 0.19, -12.10, 2.25, boxZMax - 0.07, 0, stairsDownSignMat);

    // Matching East-side trim on sf_ent_wall_n facing into the box room
    const eWallLen = boxZMax - dN;
    const eWallMid = (dN + boxZMax) / 2;
    box('sf_foyer_base_e',  0.04, 0.10, eWallLen, px - 0.09, 0.05, eWallMid, darkWoodTrim, false);
    box('sf_foyer_crown_e', 0.06, 0.08, eWallLen, px - 0.09, CH - 0.04, eWallMid, darkWoodTrim, false);

    // Two bright recessed ceiling fluorescent fixtures illuminating the box room
    for (const [idx, lz] of [[1, 24.40], [2, 27.30]]) {
      box(`sf_foyer_light_fr_${idx}`, 1.34, 0.025, 0.28, boxMidX, CH - 0.015, lz, darkWoodTrim, false);
      box(`sf_foyer_light_${idx}`,    1.24, 0.022, 0.20, boxMidX, CH - 0.020, lz, trofferGlow, false);
    }

    // Wall segments closing the North stairwell north & south of the ENTRANCE door
    box('sf_ent_wall_n', 0.16, CH, 29.01 - dN, px, CH / 2, (dN + 29.01) / 2, creamWall, true);
    box('sf_ent_lintel', 0.16, CH - dH, dSpan + 0.12, px, dH + (CH - dH) / 2, dMid, creamWall, true);

    const entSignMat = makeRedHeaderSignMat('sf_entrance', 'ENTRANCE', { w: 256, h: 96, font: '900 38px Arial, sans-serif' });
    plane('sf_ent_sign_w', 0.48, 0.16, px - 0.085, dH + 0.24, dMid, Math.PI / 2, entSignMat);
    plane('sf_ent_sign_e', 0.48, 0.16, px + 0.085, dH + 0.24, dMid, -Math.PI / 2, entSignMat);

    // Aluminum door frame + pushbar leaves
    box('sf_ent_jamb_n', 0.09, dH, 0.06, px, dH / 2, dN - 0.03, alumMat, true);
    box('sf_ent_jamb_s', 0.09, dH, 0.06, px, dH / 2, dS + 0.03, alumMat, true);
    box('sf_ent_hdr',    0.09, 0.06, dSpan, px, dH - 0.03, dMid, alumMat, false);

    // Right (South) closed aluminum door leaf + Maroon/Gold EBSCO EBOOKS poster (Video 1 00:00!)
    const leafW = (dSpan - 0.12) / 2; // 1.07m
    const sLeafZ = dS + 0.06 + leafW / 2;
    box('sf_ent_leafR_gls',   0.03, dH - 0.16, leafW - 0.10, px, dH / 2, sLeafZ, glassMat, true);
    box('sf_ent_leafR_st1',   0.06, dH, 0.055, px, dH / 2, dS + 0.09, alumMat, false);
    box('sf_ent_leafR_st2',   0.06, dH, 0.055, px, dH / 2, dMid - 0.03, alumMat, false);
    box('sf_ent_leafR_bar',   0.06, 0.07, leafW, px, 1.04, sLeafZ, alumMat, false);
    box('sf_ent_leafR_bot',   0.06, 0.11, leafW, px, 0.055, sLeafZ, alumMat, false);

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
    plane('sf_ent_poster', 0.42, 0.56, px - 0.02, 1.54, sLeafZ, Math.PI / 2, makeUnlitSignMat('ent_ebsco', dtEbsco));

    // Left (North) leaf swung inward (+X) at Z = dN - 0.08
    const nLeafZ = dN - 0.08;
    const nLeafX = px + 0.06 + leafW / 2;
    box('sf_ent_leafL_gls', leafW - 0.10, dH - 0.16, 0.03, nLeafX, dH / 2, nLeafZ, glassMat, false);
    box('sf_ent_leafL_st1', 0.055, dH, 0.06, px + 0.09, dH / 2, nLeafZ, alumMat, false);
    box('sf_ent_leafL_st2', 0.055, dH, 0.06, px + leafW, dH / 2, nLeafZ, alumMat, false);
    box('sf_ent_leafL_bar', leafW, 0.07, 0.06, nLeafX, 1.04, nLeafZ, alumMat, false);

    // West Hall Interior Window Wall south of Entrance (Z = 8.40 -> 23.20, X = -11.33 — Photo 3 Right Wall!)
    // Leaves South Stairwell doorway open at Z = 5.40 -> 8.20 to access libS stairs
    const wSpan = 23.20 - 8.40;
    const wMidZ = (8.40 + 23.20) / 2;
    box('sf_w_wall_low',  0.16, 1.02, wSpan, px, 0.51, wMidZ, creamWall, true);
    box('sf_w_wall_high', 0.16, 0.88, wSpan, px, CH - 0.44, wMidZ, creamWall, true);
    box('sf_w_win_shade', 0.06, 1.30, wSpan - 0.20, px, 1.67, wMidZ, rollerShade, true);
    for (const pz of [9.0, 12.6, 16.2, 19.8, 23.0]) {
      box(`sf_w_pil_${pz}`, 0.24, CH, 0.30, px + 0.04, CH / 2, pz, creamWall, true);
    }
    for (const acz of [10.8, 14.4, 18.0, 21.4]) {
      box(`sf_w_ac_fr_${acz}`, 0.18, 0.44, 0.62, px + 0.06, 2.34, acz, steelGrey, false);
      box(`sf_w_ac_gr_${acz}`, 0.10, 0.36, 0.54, px + 0.12, 2.34, acz, darkMetal, false);
    }
    // South stairwell lintel header & wall south of doorway (Z = 5.15..6.0)
    box('sf_sw_door_lintel', 0.16, CH - 2.25, 2.40, px, 2.25 + (CH - 2.25) / 2, 7.20, creamWall, true);
    box('sf_sw_corner_w',    0.16, CH, 0.85, px, CH / 2, 5.58, creamWall, true);
  };
  buildStairwellAndEntrance();

  // ── 3. North Corridor Suites (Z = 25.35 -> 29.01, X = -11.33 -> +17.33 — Videos 1 & 2) ──
  const buildNorthSuites = () => {
    // (A) DISCUSSION ROOM 3 (X = -11.20 -> -5.10, Z = 25.55 -> 29.01 — Video 1 00:04–00:11)
    const d3WallZ = 25.55;
    const d3X1 = -11.20;
    const d3X2 = -5.10;
    const d3DoorX1 = -6.02;
    const d3DoorX2 = -5.18;
    const d3GlassSpan = d3DoorX1 - d3X1; // -11.20 -> -6.02 (5.18m)
    const d3GlassMid  = (d3DoorX1 + d3X1) / 2;

    // Bottom wainscot (0..1.00), middle glass band (1.00..1.68), upper amber paneling (1.68..3.20)
    box('sf_d3_bot_panel', d3GlassSpan, 1.00, 0.08, d3GlassMid, 0.50, d3WallZ, amberWood, true);
    box('sf_d3_glass',     d3GlassSpan, 0.68, 0.025, d3GlassMid, 1.34, d3WallZ, glassMat, true);
    box('sf_d3_top_panel', d3GlassSpan, CH - 1.68, 0.08, d3GlassMid, 1.68 + (CH - 1.68) / 2, d3WallZ, amberWood, true);
    for (const mx of [-11.15, -9.45, -7.75, -6.05]) {
      box(`sf_d3_mull_${mx}`, 0.08, CH, 0.11, mx, CH / 2, d3WallZ, darkWoodTrim, false);
    }
    // White electrical conduit + socket along lower wainscot (Video 1 00:08–00:10)
    box('sf_d3_outlet', 0.12, 0.20, 0.03, -6.95, 0.34, d3WallZ - 0.05, laminateWht, false);

    // Solid Amber Wood Door at East end of Discussion Room 3 (X = -6.02 -> -5.18, Video 1 00:10–00:11)
    const doorMid = (d3DoorX1 + d3DoorX2) / 2; // -5.60
    box('sf_d3_door_hdr',  0.90, CH - 2.15, 0.09, doorMid, 2.15 + (CH - 2.15) / 2, d3WallZ, amberWood, true);
    box('sf_d3_door_leaf', 0.84, 2.15, 0.055, doorMid, 1.075, d3WallZ, amberWood, true);
    const d3Knob = BABYLON.MeshBuilder.CreateSphere('sf_d3_knob', { diameter: 0.055 }, scene);
    d3Knob.parent = root;
    d3Knob.position = new BABYLON.Vector3(doorMid - 0.33, 1.00, d3WallZ - 0.05);
    d3Knob.material = chromeMat;

    const d3SignMat = makeRedHeaderSignMat('sf_d3_sign', 'DISCUSSION ROOM 3', { w: 384, h: 96, font: '900 32px Arial, sans-serif' });
    plane('sf_d3_sign',  0.44, 0.11, doorMid, 2.02, d3WallZ - 0.035, 0, d3SignMat);
    box('sf_d3_rules',   0.38, 0.52, 0.008, doorMid, 1.48, d3WallZ - 0.033, laminateWht, false);

    // Discussion Room 3 Interior: Long white conference table + 10 black padded chairs + North window shade
    box('sf_d3_conf_top', 4.10, 0.04, 1.12, -8.35, 0.74, 27.30, laminateWht, true);
    box('sf_d3_conf_lw',  0.04, 0.72, 0.90, -10.25, 0.36, 27.30, darkMetal, false);
    box('sf_d3_conf_le',  0.04, 0.72, 0.90, -6.45, 0.36, 27.30, darkMetal, false);
    for (let i = 0; i < 5; i++) {
      const cx = -9.90 + i * 0.78;
      addPaddedBlackChair(`d3_s_${i}`, cx, 26.58, Math.PI, root);
      addPaddedBlackChair(`d3_n_${i}`, cx, 28.02, 0, root);
    }
    box('sf_d3_n_shade', 5.80, 1.25, 0.04, -8.20, 1.65, Z_N_WALL - 0.06, rollerShade, false);
    box('sf_d3_wall_e',  0.08, CH, 29.01 - d3WallZ, d3X2, CH / 2, (d3WallZ + 29.01) / 2, amberWood, true);

    // (B) Glass OPAC Corner Bay + Blue Two-Tier OPAC Computer Desk & "SILENCE" (X = -5.10 -> -3.35, Video 1 00:12–00:13)
    const opX1 = -5.10;
    const opX2 = -3.35;
    const opMid = (opX1 + opX2) / 2; // -4.225
    box('sf_opac_bay_w', opX2 - opX1, 1.00, 0.08, opMid, 0.50, d3WallZ, amberWood, true);
    box('sf_opac_bay_g', opX2 - opX1, 1.40, 0.025, opMid, 1.70, d3WallZ, glassMat, true);
    box('sf_opac_bay_t', opX2 - opX1, 0.80, 0.08, opMid, 2.80, d3WallZ, amberWood, true);
    box('sf_opac_bay_e', 0.08, 1.56, 29.01 - d3WallZ, opX2, 0.78, (d3WallZ + 29.01) / 2, amberWood, true);
    box('sf_opac_in_tbl', 1.10, 0.74, 0.76, opMid, 0.37, 27.15, laminateWht, true);

    const opacMeta = {
      type: 'opac_kiosk',
      name: '2F OPAC Catalog Terminal',
      prompt: '[E] Search Library OPAC Catalog',
      position: new BABYLON.Vector3(opMid, FLOOR_HEIGHT + 1.0, 24.90),
    };
    const opDesk = box('sf_opac_desk', 0.92, 0.75, 0.56, opMid, 0.375, 25.12, blueLamMat, true);
    opDesk.metadata = opacMeta;
    const opTop  = box('sf_opac_top',  0.96, 0.03, 0.60, opMid, 0.76,  25.12, blueLamMat, true);
    opTop.metadata = opacMeta;
    box('sf_opac_hutch_l', 0.03, 0.55, 0.32, opMid - 0.44, 1.04, 25.24, chromeMat, false);
    box('sf_opac_hutch_r', 0.03, 0.55, 0.32, opMid + 0.44, 1.04, 25.24, chromeMat, false);
    box('sf_opac_hutch_t', 0.92, 0.025, 0.32, opMid, 1.32, 25.24, blueLamMat, false);
    const mon = box('sf_opac_mon', 0.48, 0.30, 0.03, opMid, 0.95, 25.22, matteBlack, false);
    mon.metadata = opacMeta;
    const dtOpac = new BABYLON.DynamicTexture('dt_sf_opac_scr', { width: 256, height: 160 }, scene, false);
    const oc = dtOpac.getContext();
    oc.fillStyle = '#3b0764'; oc.fillRect(0, 0, 256, 160);
    oc.fillStyle = '#f43f5e'; oc.fillRect(10, 10, 236, 30);
    oc.fillStyle = '#ffffff'; oc.font = 'bold 14px Arial, sans-serif'; oc.fillText('UB OPAC SEARCH 2F', 24, 30);
    oc.fillStyle = '#f8fafc'; oc.fillRect(22, 56, 212, 86);
    dtOpac.update();
    plane('sf_opac_scr', 0.44, 0.26, opMid, 0.95, 25.202, 0, makeUnlitSignMat('opac_2f', dtOpac));
    box('sf_opac_kb', 0.38, 0.015, 0.14, opMid, 0.785, 25.00, matteBlack, false);
    box('sf_opac_standee', 0.24, 0.34, 0.18, opMid + 0.62, 0.93, 25.12, laminateWht, false);
    addFacultyWireChair('sf_opac_ch', opMid, 24.48, 0, root);
    const silMat = makeRedHeaderSignMat('sf_silence_opac', 'SILENCE', { w: 256, h: 72, font: '900 40px Arial, sans-serif' });
    plane('sf_opac_silence', 0.38, 0.11, opMid, 1.40, 25.24, 0, silMat);

    // (C) NEW ACQUISITIONS Enclosed Amber-Wood & Glass Partition + Low Bookcase + Stacks (X = -3.35 -> +2.45, Video 1 00:14–00:15 & Video 2)
    const naX1 = -3.35;
    const naX2 =  2.45;
    const naZ  = 25.35;
    const naH  = 1.56;
    const gateW = 0.90;
    // Swinging gate at West (X = -3.25 -> -2.35), solid half-partition east (-2.35 -> +2.45)
    box('sf_na_gate_frame', gateW, 0.92, 0.06, -2.80, 0.46, naZ, amberWood, false);
    box('sf_na_gate_gls',   gateW - 0.10, 0.56, 0.02, -2.80, 1.22, naZ, glassMat, false);
    box('sf_na_gate_top',   gateW, 0.05, 0.07, -2.80, naH - 0.025, naZ, amberWood, false);

    const partSpan = naX2 - (-2.35);
    const partMid  = (-2.35 + naX2) / 2;
    box('sf_na_part_base', partSpan, 0.94, 0.08, partMid, 0.47, naZ, amberWood, true);
    box('sf_na_part_gls',  partSpan - 0.10, 0.56, 0.02, partMid, 1.24, naZ, glassMat, true);
    box('sf_na_part_top',  partSpan + 0.04, 0.06, 0.09, partMid, naH - 0.03, naZ, amberWood, false);
    for (const mx of [-3.30, -2.35, -0.75, 0.85, 2.45]) {
      box(`sf_na_post_${mx}`, 0.07, naH, 0.10, mx, naH / 2, naZ, darkWoodTrim, false);
    }
    // East return side of New Acquisitions enclosure (X = 2.45, Z = 25.35 -> 29.01)
    box('sf_na_east_base', 0.08, 0.94, 29.01 - naZ, naX2, 0.47, (naZ + 29.01) / 2, amberWood, true);
    box('sf_na_east_gls',  0.02, 0.56, 29.01 - naZ, naX2, 1.24, (naZ + 29.01) / 2, glassMat, true);
    box('sf_na_east_top',  0.09, 0.06, 29.01 - naZ, naX2, naH - 0.03, (naZ + 29.01) / 2, amberWood, false);

    // "NOTICE: PLEASE CHECK-OUT BOOKS AT THE CIRCULATION DESK..." poster on New Acquisitions glass (Video 2 00:01–00:03)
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
    plane('sf_na_notice_1', 0.34, 0.34, -1.65, 1.24, naZ - 0.018, 0, makeUnlitSignMat('na_notice', dtNotice));

    makeHangingSign('na_hang', 'NEW ACQUISITIONS', -2.65, 2.66, naZ, 0.62, 0);

    // Outward-Facing Low Mahogany Display Bookcase in front of New Acquisitions (X = -2.20 -> +2.35, Z = 25.10, Video 1 00:14–00:15)
    box('sf_na_low_bc', 4.50, 0.92, 0.34, 0.08, 0.46, naZ - 0.22, mahoganyWood, true);
    const naBookColors = [blueTentMat, maroonChair, oakWood, laminateWht, blueLamMat, amberWood];
    for (let tier = 0; tier < 2; tier++) {
      const by = 0.28 + tier * 0.36;
      for (let b = 0; b < 32; b++) {
        box(`sf_na_lb_${tier}_${b}`, 0.11, 0.25, 0.20, -2.06 + b * 0.135, by, naZ - 0.26, naBookColors[(b + tier) % naBookColors.length], false);
      }
    }

    // Inside NEW ACQUISITIONS: 2 Steel Book Stacks + Split AC + Venetian Blinds + Trash Bin (Video 2 00:00–00:04)
    for (const [idx, sx] of [[0, -0.95], [1, 0.95]]) {
      buildSteelBookRack(`na_stack_${idx}`, sx, 27.15, 2.15, 6, true, '2F New Acquisitions Bookshelf');
    }
    box('sf_na_split_ac', 1.18, 0.32, 0.26, 0.10, 2.64, Z_N_WALL - 0.20, warmWhite, false);
    box('sf_na_ac_louv',  1.06, 0.05, 0.02, 0.10, 2.53, Z_N_WALL - 0.33, matteBlack, false);
    box('sf_na_n_blinds', 5.20, 1.24, 0.04, -0.35, 1.68, Z_N_WALL - 0.06, rollerShade, false);
    cyl('sf_na_bin',      0.24, 0.19, 0.36, -3.05, 0.18, 28.55, matteBlack, false);

    // (D) CIRCULATION DESK & ROLLING PC CART (X = +2.65 -> +7.20, Z = 25.35, Video 1 00:15–00:17)
    // Rolling 3-tier Grey/Blue Metal PC Cart (X = +3.10, Z = 25.25)
    box('sf_pc_cart_base', 0.72, 0.03, 0.50, 3.10, 0.10, 25.25, steelGrey, true);
    box('sf_pc_cart_mid',  0.72, 0.03, 0.50, 3.10, 0.44, 25.25, steelGrey, false);
    box('sf_pc_cart_top',  0.72, 0.03, 0.50, 3.10, 0.78, 25.25, laminateWht, true);
    for (const [lx, lz] of [[-0.32, -0.22], [0.32, -0.22], [-0.32, 0.22], [0.32, 0.22]]) {
      cyl(`sf_pcc_lg_${lx}_${lz}`, 0.025, 0.025, 0.76, 3.10 + lx, 0.38, 25.25 + lz, steelGrey, false);
    }
    box('sf_pc_cart_mon', 0.46, 0.30, 0.03, 3.10, 0.96, 25.32, matteBlack, false);
    addFacultyWireChair('sf_pc_cart_ch', 3.10, 25.85, 0, root);

    // Two-Tier White Circulation Counter (X = +4.20 -> +6.60, Z = 25.35, Interactive Circulation Trigger!)
    const circMeta2F = {
      type: 'circulation_desk',
      name: '2F Circulation Desk',
      prompt: '[E] Borrow / Return Book at 2F Circulation Desk',
      position: new BABYLON.Vector3(5.40, FLOOR_HEIGHT + 1.0, 24.85),
    };
    const circBase = box('sf_circ_base', 2.40, 0.76, 0.72, 5.40, 0.38, 25.45, laminateWht, true);
    circBase.metadata = circMeta2F;
    const circTop  = box('sf_circ_top',  2.44, 0.04, 0.76, 5.40, 0.78, 25.45, oakWood, true);
    circTop.metadata = circMeta2F;
    box('sf_circ_riser',  2.40, 0.32, 0.26, 5.40, 0.94, 25.22, laminateWht, false);
    box('sf_circ_ledger', 0.36, 0.03, 0.28, 4.75, 1.11, 25.22, maroonChair, false);
    addPaddedBlackChair('sf_circ_ch1', 4.85, 26.25, 0, root);
    addPaddedBlackChair('sf_circ_ch2', 5.95, 26.25, 0, root);

    // North-East Fire Exit Doorway with Illuminated Green EXIT Sign (X = 13.50, Z = 28.90, Video 1 00:17 background)
    box('sf_ne_exit_fr',   1.02, 2.22, 0.08, 13.50, 1.11, Z_N_WALL - 0.05, darkWoodTrim, false);
    box('sf_ne_exit_door', 0.92, 2.16, 0.05, 13.50, 1.08, Z_N_WALL - 0.06, mahoganyWood, true);
    const dtExit = new BABYLON.DynamicTexture('dt_sf_exit', { width: 256, height: 110 }, scene, false);
    const ex = dtExit.getContext();
    ex.fillStyle = '#ffffff'; ex.fillRect(0, 0, 256, 110);
    ex.fillStyle = '#15803d'; ex.fillRect(10, 10, 236, 90);
    ex.fillStyle = '#ffffff'; ex.font = '900 54px Arial, sans-serif'; ex.textAlign = 'center'; ex.textBaseline = 'middle';
    ex.fillText('EXIT', 128, 56);
    dtExit.update();
    plane('sf_ne_exit_sign', 0.34, 0.14, 13.50, 2.38, Z_N_WALL - 0.08, 0, makeUnlitSignMat('ne_exit_2f', dtExit));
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
    m.emissiveColor  = new BABYLON.Color3(0.20, 0.20, 0.20);
    m.specularColor  = new BABYLON.Color3(0.12, 0.12, 0.12);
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

  function buildSteelBookRack(name, sx, sz, stLen, stackNum = null, interactive = false, shelfLabel = '2F General Circulation Stack', southNum = null) {
    const stH = 2.18;
    const stD = 0.50;
    const bays = Math.max(2, Math.round(stLen / 1.1));
    for (let p = 0; p <= bays; p++) {
      const pz = sz - stLen / 2 + p * (stLen / bays);
      box(`${name}_pl_${p}`, 0.04, stH, 0.04, sx - stD / 2, stH / 2, pz, steelGrey, true);
      box(`${name}_pr_${p}`, 0.04, stH, 0.04, sx + stD / 2, stH / 2, pz, steelGrey, true);
    }
    box(`${name}_topbar`, 0.05, 0.04, stLen + 0.04, sx, stH + 0.01, sz, steelGrey, false);

    if (stackNum !== null) {
      const nMat = makeBlueNumberCardMat(stackNum);
      box(`${name}_ncard_bg`, 0.28, 0.22, 0.02, sx, stH + 0.04, sz + stLen / 2 + 0.02, laminateWht, false);
      plane(`${name}_ncard_n`, 0.26, 0.20, sx, stH + 0.04, sz + stLen / 2 + 0.034, Math.PI, nMat);
      plane(`${name}_ncard_s`, 0.26, 0.20, sx, stH + 0.04, sz + stLen / 2 + 0.006, 0, nMat);
    }
    if (southNum !== null) {
      const sMat = makeBlueNumberCardMat(southNum);
      plane(`${name}_scard_s`, 0.26, 0.20, sx, stH + 0.04, sz - stLen / 2 - 0.02, 0, sMat);
    }

    const shelfMeta = interactive ? {
      type: 'bookshelf',
      shelfId: (stackNum && stackNum % 2 === 0) ? 'shelf_2_8' : 'shelf_2_4',
      name: shelfLabel,
      prompt: `[E] Browse ${shelfLabel}`,
      position: new BABYLON.Vector3(sx, FLOOR_HEIGHT + 1.0, sz),
    } : null;

    [0.18, 0.58, 0.98, 1.38, 1.78, 2.14].forEach((sy, tIdx) => {
      const sh = box(`${name}_sh_${tIdx}`, stD, 0.024, stLen, sx, sy, sz, steelGrey, false);
      if (shelfMeta && tIdx === 2) sh.metadata = shelfMeta;
      if (tIdx < 5) {
        const clusters = Math.max(2, Math.round(stLen / 0.85));
        const step = stLen / clusters;
        for (let cl = 0; cl < clusters; cl++) {
          const clZ = sz - stLen / 2 + step * (cl + 0.5);
          const clL = step * 0.86;
          const clH = 0.25 + ((tIdx + cl + (stackNum || 0)) % 3) * 0.022;
          const clD = stD - 0.08;
          const sMat = spineMats[(tIdx + cl + (stackNum || 0)) % spineMats.length];
          box(`${name}_bc_${tIdx}_${cl}`, clD, clH, clL, sx, sy + clH / 2 + 0.012, clZ, darkMetal, false);
          plane(`${name}_bw_${tIdx}_${cl}`, clL, clH, sx - clD / 2 - 0.002, sy + clH / 2 + 0.012, clZ,  Math.PI / 2, sMat);
          plane(`${name}_be_${tIdx}_${cl}`, clL, clH, sx + clD / 2 + 0.002, sy + clH / 2 + 0.012, clZ, -Math.PI / 2, sMat);
        }
      }
    });
  }

  buildNorthSuites();

  // ── 4. GENERAL CIRCULATION Numbered Steel Stacks 1..6 (Photo 1, Photo 2, Photo 3) ──
  // 6 long parallel North-South ranges (Z = 9.40 -> 18.20) numbered 1 (West) to 6 (East), plus South bays #7..12
  makeHangingSign('gen_circ_hang', 'GENERAL CIRCULATION', 0.25, 2.68, 18.48, 0.84, 0);
  const stackXs = [-4.00, -2.30, -0.60, 1.10, 2.80, 4.50];
  stackXs.forEach((sx, idx) => {
    const numNorth = idx + 1;       // 1..6 visible in Photo 2
    const numSouth = idx + 7;       // 7..12 visible in Photo 1
    buildSteelBookRack(`gc_stack_n_${numNorth}`, sx, 16.00, 4.00, numNorth, idx >= 4, `2F General Circulation Stack ${numNorth}`);
    buildSteelBookRack(`gc_stack_s_${numSouth}`, sx, 11.40, 4.00, null,     false,    `2F General Circulation Stack ${numSouth}`, numSouth);
  });

  // Low tilted warm-brown wooden atlas stand in front of Stack 5–6 (Photo 2 center-left)
  box('sf_atlas_stand', 0.72, 0.88, 0.56, 3.65, 0.44, 18.65, mahoganyWood, true);
  const atlasTop = box('sf_atlas_top', 0.76, 0.03, 0.62, 3.65, 0.90, 18.65, oakWood, false);
  atlasTop.rotation.x = 0.22;

  // ── 5. FACULTY AREA White Tables & Signage (Photo 1 Right & Photo 2 Left) ──
  makeHangingSign('faculty_hang', 'FACULTY AREA', 5.65, 2.68, 21.40, 0.76, 0);
  // Front-center white table with black wire-frame tan chairs (Photo 2 foreground & Video 1 00:02)
  buildStudyTable('fac_wire_fg', 3.45, 20.55, laminateWht, laminateWht, 'wire',   { w: 1.50, l: 2.05, rotY: Math.PI / 2, deskTent: false });
  // East column of 3 white FACULTY AREA tables with maroon chairs & blue desk tents (Photo 1 Right & Photo 2 Left)
  buildStudyTable('fac_wht_n',   6.85, 19.80, laminateWht, laminateWht, 'maroon', { w: 1.42, l: 2.50, rotY: 0,           deskTent: true });
  buildStudyTable('fac_wht_m',   6.85, 15.80, laminateWht, laminateWht, 'maroon', { w: 1.42, l: 2.50, rotY: 0,           deskTent: true });
  buildStudyTable('fac_wht_s',   6.85, 11.60, laminateWht, laminateWht, 'maroon', { w: 1.42, l: 2.50, rotY: 0,           deskTent: true });

  // ── 6. West Reading Wing: Study Carrels, Golden-Oak Tables & Control Desk (Photo 2 Right & Photo 3) ──
  const buildMahoganyCarrel = (name, cx, cz) => {
    const cW = 0.72; // depth East-West (facing West toward aisle & oak tables)
    const cD = 0.86; // width along Z
    const cH = 1.32;
    box(`${name}_side_s`, cW, cH, 0.032, cx, cH / 2, cz - cD / 2, mahoganyWood, true);
    box(`${name}_side_n`, cW, cH, 0.032, cx, cH / 2, cz + cD / 2, mahoganyWood, true);
    box(`${name}_back`,   0.032, cH, cD, cx + cW / 2, cH / 2, cz, mahoganyWood, true); // solid back on East (+X)
    box(`${name}_desk`,   cW - 0.04, 0.032, cD - 0.04, cx, 0.74, cz, mahoganyWood, false);
    addMaroonMonoblocChair(`${name}_ch`, cx - 0.24, cz, -Math.PI / 2, root);
  };
  // 2 Tandem columns of 10 reddish-mahogany study carrels (X = -6.00 & X = -7.35, Z = 9.80 -> 18.60)
  for (let i = 0; i < 10; i++) {
    const cz = 10.00 + i * 0.90;
    buildMahoganyCarrel(`carrel_e_${i}`, -6.00, cz);
    buildMahoganyCarrel(`carrel_w_${i}`, -7.35, cz);
  }
  // Row of Warm Golden-Oak Reading Tables with maroon chairs along West Window Wall (Photo 3 Right)
  for (const tz of [10.60, 14.00, 17.40]) {
    buildStudyTable(`west_oak_${tz}`, -9.55, tz, oakWood, oakWood, 'maroon', { w: 1.32, l: 2.40 });
  }
  // South-West Corner Green-Glass Control/Monitor Desk (X = -10.20, Z = 7.40 — Photo 3 Bottom-Left!)
  box('sf_sw_ctrl_body',  1.12, 0.74, 0.72, -10.20, 0.37, 7.40, oakWood, true);
  box('sf_sw_ctrl_glass', 1.18, 0.02, 0.78, -10.20, 0.75, 7.40, greenGlass, false);
  box('sf_sw_ctrl_mon',   0.46, 0.30, 0.03, -10.45, 0.94, 7.36, matteBlack, false);
  box('sf_sw_ctrl_kb',    0.36, 0.015, 0.14, -10.45, 0.77, 7.56, matteBlack, false);

  // ── 7. East Reading Wing: Golden-Oak Tables, East Window Wall & South Mahogany Double-Door Wall (Photo 1) ──
  // 2 Columns x 4 Rows = 8 Warm Golden-Oak 6-seat tables (X = +12.10 & +15.05, Photo 1 Left!)
  for (const tz of [8.20, 11.60, 15.00, 18.40]) {
    buildStudyTable(`east_oak_w_${tz}`, 12.10, tz, oakWood, oakWood, 'maroon', { w: 1.36, l: 2.42 });
    buildStudyTable(`east_oak_e_${tz}`, 15.05, tz, oakWood, oakWood, 'maroon', { w: 1.36, l: 2.42 });
  }

  // East Exterior Window Wall Features (X = +17.28: frosted roller shades, wall pilasters, window ACs & SILENCE sign — Photo 1 Left Wall!)
  const eWallX = X_E_WALL - 0.06; // 17.27
  box('sf_e_wall_low',  0.14, 1.02, 23.00, eWallX, 0.51, 16.00, creamWall, true);
  box('sf_e_wall_high', 0.14, 0.88, 23.00, eWallX, CH - 0.44, 16.00, creamWall, true);
  box('sf_e_win_shade', 0.05, 1.30, 22.80, eWallX - 0.02, 1.67, 16.00, rollerShade, false);
  for (const pz of [6.0, 9.8, 13.6, 17.4, 21.2, 25.0]) {
    box(`sf_e_pil_${pz}`, 0.24, CH, 0.30, eWallX - 0.08, CH / 2, pz, creamWall, true);
  }
  for (const acz of [7.8, 11.6, 15.4, 19.2]) {
    box(`sf_e_ac_fr_${acz}`, 0.18, 0.44, 0.62, eWallX - 0.08, 2.34, acz, steelGrey, false);
    box(`sf_e_ac_gr_${acz}`, 0.10, 0.36, 0.54, eWallX - 0.14, 2.34, acz, darkMetal, false);
  }
  const triMat = makeRedHeaderSignMat('sf_tri_sil', 'SILENCE', { w: 192, h: 128, font: '900 32px Arial, sans-serif' });
  plane('sf_e_silence_sign', 0.34, 0.22, eWallX - 0.16, 1.98, 15.00, Math.PI / 2, triMat);

  // Dark-Mahogany Paneled Double-Door Back Wall closing the South end of Photo 1 Aisle (Z = 5.30, X = +5.40 -> +17.28)
  const sWallZ = 5.30;
  const swSpan = 17.28 - 5.40;
  const swMid  = (5.40 + 17.28) / 2;
  box('sf_s_mahog_wall', swSpan, CH, 0.14, swMid, CH / 2, sWallZ, mahoganyWood, true);
  box('sf_s_mahog_base', swSpan, 0.12, 0.18, swMid, 0.06, sWallZ, darkWoodTrim, false);
  box('sf_s_mahog_crn',  swSpan, 0.14, 0.18, swMid, CH - 0.07, sWallZ, darkWoodTrim, false);
  for (const px of [5.8, 7.6, 8.8, 10.6, 12.6, 14.8, 16.8]) {
    box(`sf_s_pil_${px}`, 0.18, CH, 0.18, px, CH / 2, sWallZ + 0.03, darkWoodTrim, false);
  }
  // Twin dark wooden center doors + Exit sign (X = +9.70)
  box('sf_s_dbl_door', 1.60, 2.25, 0.18, 9.70, 1.125, sWallZ + 0.03, mahoganyWood, true);
  box('sf_s_dbl_seam', 0.03, 2.25, 0.20, 9.70, 1.125, sWallZ + 0.03, darkWoodTrim, false);
  const sExitMat = makeRedHeaderSignMat('sf_s_exit', 'EXIT', { w: 192, h: 84, font: '900 44px Arial, sans-serif' });
  plane('sf_s_exit_sign', 0.34, 0.14, 9.70, 2.40, sWallZ + 0.10, Math.PI, sExitMat);

  // ── 8. Ceiling Fluorescent Strip Lights & Oscillating Chrome Fans (Photos 1–3 & Video 1) ──
  for (const lx of [-8.80, -3.40, 2.00, 7.60, 13.40]) {
    for (const lz of [7.50, 12.00, 16.50, 21.00, 25.00]) {
      box(`sf_fl_base_${lx}_${lz}`, 0.18, 0.04, 1.32, lx, CH - 0.02, lz, warmWhite, false);
      box(`sf_fl_tube_${lx}_${lz}`, 0.12, 0.02, 1.24, lx, CH - 0.04, lz, trofferGlow, false);
    }
  }
  for (const [fx, fz] of [
    [-9.50, 14.20], [-9.50, 19.60], [-2.00, 14.20], [-2.00, 20.60],
    [ 5.60, 14.20], [ 5.60, 20.60], [12.40, 10.60], [12.40, 16.40], [12.40, 21.80],
  ]) {
    cyl(`sf_fan_rod_${fx}_${fz}`,  0.024, 0.024, 0.24, fx, CH - 0.12, fz, warmWhite, false);
    cyl(`sf_fan_cage_${fx}_${fz}`, 0.44,  0.40,  0.14, fx, CH - 0.28, fz, chromeMat, false);
  }

  return root;
}
