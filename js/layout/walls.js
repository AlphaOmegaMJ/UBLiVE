/**
 * walls.js — Shared material palette, material factory, and wall primitives.
 * All geometry-building modules import from here.
 *
 * Call initWallLabels(scene, parent) once before building to enable
 * automatic floating name labels on every hWall, vWall, and buildGlassPanel.
 * Toggle visibility with [ L ].
 */

import { CH } from './anchors.js';

export const C = {
  floor:   new BABYLON.Color3(0.78, 0.72, 0.62),
  ceiling: new BABYLON.Color3(0.92, 0.92, 0.90),
  wall:    new BABYLON.Color3(0.94, 0.94, 0.93),
  stair:   new BABYLON.Color3(0.62, 0.54, 0.44),
  marker:  new BABYLON.Color3(0.14, 0.55, 0.82),
};

// ── Label system ─────────────────────────────────────────────────────────────

let _labelRoot = null;

/**
 * Call once before any wall building to enable automatic wall labels.
 * Returns the root TransformNode so callers can toggle it externally.
 */
export function initWallLabels(scene, parent) {
  _labelRoot = new BABYLON.TransformNode('wallLabelsRoot', scene);
  _labelRoot.parent = parent;
  _labelRoot.setEnabled(false);

  scene.actionManager = scene.actionManager || new BABYLON.ActionManager(scene);
  scene.actionManager.registerAction(
    new BABYLON.ExecuteCodeAction(
      { trigger: BABYLON.ActionManager.OnKeyUpTrigger, parameter: 'l' },
      () => _labelRoot.setEnabled(!_labelRoot.isEnabled())
    )
  );

  return _labelRoot;
}

// accent = left-bar hex colour: cyan for solid walls, green for glass panels
function _mkWallLabel(scene, name, x, z, accent = '#44CCFF') {
  if (!_labelRoot) return;

  const W = 300, H = 52;
  const dt  = new BABYLON.DynamicTexture('dt_wl_' + name, { width: W, height: H }, scene, false);
  dt.hasAlpha = true;
  const ctx = dt.getContext();

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(8, 12, 24, 0.88)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 6, H);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 14, H / 2);
  dt.update();

  const mat = new BABYLON.StandardMaterial('mat_wl_' + name, scene);
  mat.diffuseTexture             = dt;
  mat.diffuseTexture.hasAlpha    = true;
  mat.useAlphaFromDiffuseTexture = true;
  mat.emissiveColor              = new BABYLON.Color3(1, 1, 1);
  mat.backFaceCulling            = false;
  mat.disableLighting            = true;

  const plane = BABYLON.MeshBuilder.CreatePlane('wl_' + name,
    { width: 1.4, height: 0.24 }, scene);
  plane.parent        = _labelRoot;
  plane.position      = new BABYLON.Vector3(x, 1.8, z);
  plane.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
  plane.isPickable    = false;
  plane.material      = mat;
}

// ── Material factory ──────────────────────────────────────────────────────────

export function mkMat(scene, color, name) {
  const mat = new BABYLON.StandardMaterial('mat_' + name, scene);
  mat.diffuseColor  = color;
  mat.specularColor = BABYLON.Color3.Black();
  return mat;
}

// ── Wall primitives ───────────────────────────────────────────────────────────

export function createWall(scene, parent, name, width, height, depth, position, material) {
  const wall = BABYLON.MeshBuilder.CreateBox(name, { width, height, depth }, scene);
  wall.parent        = parent;
  wall.position      = position;
  wall.material      = material;
  wall.checkCollisions = true;
  wall.receiveShadows  = true;
  return wall;
}

// Horizontal wall: runs along X at a fixed Z.  x1/x2 = west/east anchors.
export function hWall(scene, parent, name, x1, x2, z, mat, thick = 0.22) {
  const w = Math.abs(x2 - x1);
  _mkWallLabel(scene, name, (x1 + x2) / 2, z);
  return createWall(scene, parent, name, w, CH, thick,
    new BABYLON.Vector3((x1 + x2) / 2, CH / 2, z), mat);
}

// Vertical wall: runs along Z at a fixed X.  z1/z2 = south/north anchors.
export function vWall(scene, parent, name, x, z1, z2, mat, thick = 0.22) {
  const d = Math.abs(z2 - z1);
  _mkWallLabel(scene, name, x, (z1 + z2) / 2);
  return createWall(scene, parent, name, thick, CH, d,
    new BABYLON.Vector3(x, CH / 2, (z1 + z2) / 2), mat);
}

// Column: square box at (x, z), floor to ceiling.  size = cross-section width/depth.
export function createColumn(scene, parent, name, x, z, mat, size = 0.30) {
  return createWall(scene, parent, name, size, CH, size,
    new BABYLON.Vector3(x, CH / 2, z), mat);
}

// ── Glass panel ───────────────────────────────────────────────────────────────

const GP_THICK = 0.08;
const GP_POST  = 0.10;
const GP_RAIL  = 0.08;

/**
 * buildGlassPanel — glass wall segment with wood frame posts and rails.
 *
 * (x1,z1) → (x2,z2) define the two endpoints.
 *   vertical panel  : x1 === x2, runs along Z
 *   horizontal panel: z1 === z2, runs along X
 *
 * opts:
 *   glassAlpha     — glass transparency      (default 0.12)
 *   sillH          — wood sill height at base (default 0)
 *   mullionSpacing — post interval in metres  (default 1.2)
 */
export function buildGlassPanel(scene, parent, name, x1, z1, x2, z2, {
  glassAlpha     = 0.12,
  sillH          = 0,
  mullionSpacing = 1.2,
} = {}) {
  const isV  = Math.abs(x1 - x2) < 0.001;
  const len  = isV ? Math.abs(z2 - z1) : Math.abs(x2 - x1);
  const midX = (x1 + x2) / 2;
  const midZ = (z1 + z2) / 2;

  _mkWallLabel(scene, name, midX, midZ, '#44FF99');

  const glassMat = new BABYLON.StandardMaterial('mat_' + name + '_g', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.specularColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
  glassMat.alpha           = glassAlpha;
  glassMat.backFaceCulling = false;

  const woodMat = new BABYLON.StandardMaterial('mat_' + name + '_w', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  woodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  woodMat.specularPower = 16;

  // optional wood sill at base
  if (sillH > 0) {
    const sill = BABYLON.MeshBuilder.CreateBox(name + '_sill',
      isV ? { width: GP_THICK + 0.04, height: sillH, depth: len }
          : { width: len, height: sillH, depth: GP_THICK + 0.04 }, scene);
    sill.parent   = parent;
    sill.position = new BABYLON.Vector3(midX, sillH / 2, midZ);
    sill.material = woodMat;
    sill.checkCollisions = true;
  }

  // glass panel
  const glassH = CH - sillH;
  const glass  = BABYLON.MeshBuilder.CreateBox(name + '_glass',
    isV ? { width: GP_THICK, height: glassH, depth: len }
        : { width: len, height: glassH, depth: GP_THICK }, scene);
  glass.parent   = parent;
  glass.position = new BABYLON.Vector3(midX, sillH + glassH / 2, midZ);
  glass.material = glassMat;
  glass.checkCollisions = true;

  // posts at both ends + mullions every mullionSpacing metres
  let pi = 0;
  const mkPost = (px, pz) => {
    const b = BABYLON.MeshBuilder.CreateCylinder(name + '_p' + (pi++),
      { diameter: GP_POST, height: CH, tessellation: 8 }, scene);
    b.parent   = parent;
    b.position = new BABYLON.Vector3(px, CH / 2, pz);
    b.material = woodMat;
    b.checkCollisions = true;
  };

  if (isV) {
    const zMin = Math.min(z1, z2);
    const zMax = Math.max(z1, z2);
    mkPost(x1, zMin);
    for (let z = zMin + mullionSpacing; z < zMax - 0.01; z += mullionSpacing) mkPost(x1, z);
    mkPost(x1, zMax);
  } else {
    const xMin = Math.min(x1, x2);
    const xMax = Math.max(x1, x2);
    mkPost(xMin, z1);
    for (let x = xMin + mullionSpacing; x < xMax - 0.01; x += mullionSpacing) mkPost(x, z1);
    mkPost(xMax, z1);
  }

  // top rail + bottom/sill rail
  const mkRail = (rname, y) => {
    const b = BABYLON.MeshBuilder.CreateBox(rname,
      isV ? { width: GP_POST, height: GP_RAIL, depth: len }
          : { width: len, height: GP_RAIL, depth: GP_POST }, scene);
    b.parent   = parent;
    b.position = new BABYLON.Vector3(midX, y, midZ);
    b.material = woodMat;
    b.checkCollisions = false;
  };

  mkRail(name + '_rtop', CH - GP_RAIL / 2);
  mkRail(name + '_rbot', sillH > 0 ? sillH - GP_RAIL / 2 : GP_RAIL / 2);
}

// ── Unified wall builder ──────────────────────────────────────────────────────

/**
 * mkWall — single-call builder for any wall or glass partition,
 * with an optional door cutout.
 *
 * x1,z1 → x2,z2  two endpoints of the wall
 *   x1 === x2  → vertical wall, runs along Z
 *   z1 === z2  → horizontal wall, runs along X
 *
 * opts:
 *   type           'solid' | 'glass'         (default 'solid')
 *   thick          solid wall thickness       (default 0.22)
 *   mat            BABYLON material           (solid only; auto-created if omitted)
 *   glassAlpha     glass transparency         (default 0.12)
 *   sillH          wood sill height           (glass only; default 0 = no sill)
 *   mullionSpacing post interval in metres    (glass only; default 1.2)
 *   door: {
 *     width        opening width              (required)
 *     height       opening height             (default 2.5)
 *     offset       signed offset from centre  (default 0)
 *     frame        'wood' | 'steel'           (default 'wood')
 *   }
 *
 * Examples:
 *   mkWall(scene, parent, 'my_wall', -5, 10, -5, 20)
 *   mkWall(scene, parent, 'my_glass', -5, 10, -5, 20, { type:'glass' })
 *   mkWall(scene, parent, 'lobby', -5, 10, -5, 20, { type:'glass', door:{ width:1.2, frame:'steel' } })
 *   mkWall(scene, parent, 'rm_wall', -5, 10, 5, 10, { door:{ width:1.0, offset:2 } })
 */
export function mkWall(scene, parent, name, x1, z1, x2, z2, {
  type           = 'solid',
  thick          = 0.22,
  mat            = null,
  glassAlpha     = 0.12,
  sillH          = 0,
  mullionSpacing = 1.2,
  door           = null,
} = {}) {
  const isV  = Math.abs(x1 - x2) < 0.001;
  const midX = (x1 + x2) / 2;
  const midZ = (z1 + z2) / 2;

  // Door split coordinates
  let dW = 0, dH = 2.5, dS = null, dN = null, dMid = null;
  if (door) {
    dW        = door.width;
    dH        = door.height ?? 2.5;
    const off = door.offset ?? 0;
    const dc  = (isV ? midZ : midX) + off;
    dS        = dc - dW / 2;
    dN        = dc + dW / 2;
    dMid      = dc;
  }

  // ── Solid ───────────────────────────────────────────────────────────────
  if (type === 'solid') {
    const wMat = mat ?? mkMat(scene, C.wall, name);
    if (!door) {
      return isV
        ? vWall(scene, parent, name, x1, z1, z2, wMat, thick)
        : hWall(scene, parent, name, x1, x2, z1, wMat, thick);
    }
    const lH = CH - dH;
    if (isV) {
      const z0 = Math.min(z1, z2), z9 = Math.max(z1, z2);
      if (dS > z0 + 0.01) vWall(scene, parent, name + '_s', x1, z0, dS,  wMat, thick);
      if (dN < z9 - 0.01) vWall(scene, parent, name + '_n', x1, dN, z9,  wMat, thick);
      createWall(scene, parent, name + '_lintel', thick, lH, dW,
        new BABYLON.Vector3(x1, dH + lH / 2, dMid), wMat);
    } else {
      const x0 = Math.min(x1, x2), x9 = Math.max(x1, x2);
      if (dS > x0 + 0.01) hWall(scene, parent, name + '_w', x0,  dS,  z1, wMat, thick);
      if (dN < x9 - 0.01) hWall(scene, parent, name + '_e', dN,  x9,  z1, wMat, thick);
      createWall(scene, parent, name + '_lintel', dW, lH, thick,
        new BABYLON.Vector3(dMid, dH + lH / 2, z1), wMat);
    }
    return;
  }

  // ── Glass ───────────────────────────────────────────────────────────────
  const panelOpts = { glassAlpha, sillH, mullionSpacing };

  if (!door) {
    buildGlassPanel(scene, parent, name, x1, z1, x2, z2, panelOpts);
    return;
  }

  // Split panel into two segments around the door opening
  if (isV) {
    const z0 = Math.min(z1, z2), z9 = Math.max(z1, z2);
    if (dS - z0 > 0.1) buildGlassPanel(scene, parent, name + '_s', x1, z0, x1, dS, panelOpts);
    if (z9 - dN > 0.1) buildGlassPanel(scene, parent, name + '_n', x1, dN, x1, z9, panelOpts);
  } else {
    const x0 = Math.min(x1, x2), x9 = Math.max(x1, x2);
    if (dS - x0 > 0.1) buildGlassPanel(scene, parent, name + '_w', x0, z1, dS, z1, panelOpts);
    if (x9 - dN > 0.1) buildGlassPanel(scene, parent, name + '_e', dN, z1, x9, z1, panelOpts);
  }

  // Lintel glass above door opening
  const lH   = CH - dH;
  const lMat = new BABYLON.StandardMaterial('mat_' + name + '_lg', scene);
  lMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  lMat.specularColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
  lMat.alpha           = glassAlpha;
  lMat.backFaceCulling = false;

  const lBox = BABYLON.MeshBuilder.CreateBox(name + '_lintel', isV
    ? { width: GP_THICK, height: lH, depth: dW }
    : { width: dW, height: lH, depth: GP_THICK }, scene);
  lBox.parent   = parent;
  lBox.position = new BABYLON.Vector3(isV ? x1 : dMid, dH + lH / 2, isV ? dMid : z1);
  lBox.material = lMat;
  lBox.checkCollisions = true;

  const frame = door.frame ?? 'wood';

  if (frame === 'steel') {
    // ── Steel door frame + glass leaves ──────────────────────────────────
    const fw    = 0.06;
    const stMat = new BABYLON.StandardMaterial('mat_' + name + '_st', scene);
    stMat.diffuseColor  = new BABYLON.Color3(0.75, 0.75, 0.78);
    stMat.specularColor = new BABYLON.Color3(0.95, 0.95, 0.95);
    stMat.specularPower = 64;

    const mkSt = (n, w, h, d, cx, cy, cz) => {
      const b = BABYLON.MeshBuilder.CreateBox(n, { width: w, height: h, depth: d }, scene);
      b.parent = parent;
      b.position = new BABYLON.Vector3(cx, cy, cz);
      b.material = stMat;
      b.checkCollisions = true;
      return b;
    };

    if (isV) {
      mkSt(name + '_jS',   fw, CH, fw,          x1, CH / 2,      dS);
      mkSt(name + '_jN',   fw, CH, fw,          x1, CH / 2,      dN);
      mkSt(name + '_hdr',  fw, fw, dW + fw * 2, x1, dH,          dMid);
      mkSt(name + '_rTop', fw, fw, dW,          x1, CH - fw / 2, dMid).checkCollisions = false;
    } else {
      mkSt(name + '_jW',   fw, CH, fw,          dS,   CH / 2,      z1);
      mkSt(name + '_jE',   fw, CH, fw,          dN,   CH / 2,      z1);
      mkSt(name + '_hdr',  dW + fw * 2, fw, fw, dMid, dH,          z1);
      mkSt(name + '_rTop', dW, fw, fw,          dMid, CH - fw / 2, z1).checkCollisions = false;
    }

    // Glass leaves shown open (swung perpendicular to wall face)
    const leafLen = dW / 2;
    const mkLeaf  = (lName, hingeCoord) => {
      const g = BABYLON.MeshBuilder.CreateBox(lName, isV
        ? { width: leafLen, height: dH - fw * 2, depth: GP_THICK }
        : { width: GP_THICK, height: dH - fw * 2, depth: leafLen }, scene);
      g.parent   = parent;
      g.position = new BABYLON.Vector3(
        isV ? x1 + leafLen / 2 : hingeCoord,
        dH / 2,
        isV ? hingeCoord       : z1 + leafLen / 2
      );
      g.material        = lMat;
      g.checkCollisions = false;

      if (isV) {
        mkSt(lName + '_sH', fw, dH, fw,     x1,            dH / 2,      hingeCoord);
        mkSt(lName + '_sF', fw, dH, fw,     x1 + leafLen,  dH / 2,      hingeCoord);
        mkSt(lName + '_rT', leafLen, fw, fw, x1 + leafLen / 2, dH - fw / 2, hingeCoord).checkCollisions = false;
        mkSt(lName + '_rB', leafLen, fw, fw, x1 + leafLen / 2, fw / 2,      hingeCoord).checkCollisions = false;
      } else {
        mkSt(lName + '_sH', fw, dH, fw,     hingeCoord, dH / 2,      z1 + fw / 2);
        mkSt(lName + '_sF', fw, dH, fw,     hingeCoord, dH / 2,      z1 + leafLen - fw / 2);
        mkSt(lName + '_rT', fw, fw, leafLen, hingeCoord, dH - fw / 2, z1 + leafLen / 2).checkCollisions = false;
        mkSt(lName + '_rB', fw, fw, leafLen, hingeCoord, fw / 2,      z1 + leafLen / 2).checkCollisions = false;
      }
    };

    mkLeaf(name + '_leaf_s', dS);
    mkLeaf(name + '_leaf_n', dN);

  } else {
    // ── Wood door frame ───────────────────────────────────────────────────
    // buildGlassPanel segment endpoints already place wood posts at the door
    // edges (jambs). Add only: header rail at dH and top rail over lintel.
    const wMat = new BABYLON.StandardMaterial('mat_' + name + '_dw', scene);
    wMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
    wMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
    wMat.specularPower = 16;

    const mkBeam = (bName, w, d, y) => {
      const b = BABYLON.MeshBuilder.CreateBox(bName,
        { width: w, height: GP_RAIL, depth: d }, scene);
      b.parent   = parent;
      b.position = new BABYLON.Vector3(isV ? x1 : dMid, y, isV ? dMid : z1);
      b.material = wMat;
      b.checkCollisions = false;
    };

    mkBeam(name + '_door_hdr',   isV ? GP_POST : dW + GP_POST * 2,
                                 isV ? dW + GP_POST * 2 : GP_POST,  dH);
    mkBeam(name + '_lintel_top', isV ? GP_POST : dW,
                                 isV ? dW      : GP_POST,            CH - GP_RAIL / 2);
  }
}
