/**
 * roomBuilder.js — Converts room definitions into Babylon.js wall geometry.
 *
 * createWall(scene, parent, name, startX, startZ, endX, endZ, wallMat, woodMat, door?)
 *   Builds one wall segment between two anchor points.
 *   Horizontal wall: startZ === endZ  →  runs along X axis
 *   Vertical wall:   startX === endX  →  runs along Z axis
 *   door = { width, height, offset }  (all optional, sensible defaults)
 *
 * buildRoom(scene, parent, roomDef)
 *   Builds all four walls for a room definition from roomDefs.js.
 *   Skips walls listed in roomDef.skip (perimeter / glass handled elsewhere).
 */

import { CH } from './anchors.js';
import { C, mkMat } from './walls.js';

const THICK = 0.22;   // standard interior wall thickness

// ── internal primitive ────────────────────────────────────────────────────────

function _box(scene, parent, name, w, h, d, cx, cy, cz, mat, collide = true) {
  const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
  b.parent         = parent;
  b.position       = new BABYLON.Vector3(cx, cy, cz);
  b.material       = mat;
  b.checkCollisions = collide;
  return b;
}

// ── public API ────────────────────────────────────────────────────────────────

/**
 * createWall — one wall segment, with optional centred door opening.
 *
 * @param {string} name        mesh name prefix
 * @param {number} startX/Z    one end of the wall in world space
 * @param {number} endX/Z      other end of the wall in world space
 * @param {object|null} door   { width?, height?, offset? }  null = solid wall
 */
export function createWall(scene, parent, name, startX, startZ, endX, endZ, wallMat, woodMat, door = null) {
  const isH  = Math.abs(endX - startX) >= Math.abs(endZ - startZ);
  const len  = isH ? Math.abs(endX - startX) : Math.abs(endZ - startZ);
  const midX = (startX + endX) / 2;
  const midZ = (startZ + endZ) / 2;

  // ── solid wall ──────────────────────────────────────────────────────────────
  if (!door) {
    return isH
      ? _box(scene, parent, name, len, CH, THICK, midX, CH / 2, midZ, wallMat)
      : _box(scene, parent, name, THICK, CH, len, midX, CH / 2, midZ, wallMat);
  }

  // ── wall with door opening ──────────────────────────────────────────────────
  const dW    = door.width  ?? 1.0;
  const dH    = door.height ?? 2.1;
  const dOff  = door.offset ?? 0;
  const lintH = CH - dH;
  const dCen  = isH ? midX + dOff : midZ + dOff;

  if (isH) {
    // horizontal wall — door splits it east-west
    const segA = dCen - dW / 2 - startX;
    const segB = endX - (dCen + dW / 2);
    if (segA > 0.01) _box(scene, parent, name + '_a', segA, CH, THICK, startX + segA / 2, CH / 2, midZ, wallMat);
    if (segB > 0.01) _box(scene, parent, name + '_b', segB, CH, THICK, endX - segB / 2,   CH / 2, midZ, wallMat);
    if (lintH > 0)   _box(scene, parent, name + '_l', dW, lintH, THICK, dCen, dH + lintH / 2, midZ, wallMat);
    _box(scene, parent, name + '_d', dW, dH, THICK / 2, dCen, dH / 2, midZ, woodMat);
  } else {
    // vertical wall — door splits it south-north
    const segA = dCen - dW / 2 - startZ;
    const segB = endZ - (dCen + dW / 2);
    if (segA > 0.01) _box(scene, parent, name + '_a', THICK, CH, segA, midX, CH / 2, startZ + segA / 2, wallMat);
    if (segB > 0.01) _box(scene, parent, name + '_b', THICK, CH, segB, midX, CH / 2, endZ - segB / 2,   wallMat);
    if (lintH > 0)   _box(scene, parent, name + '_l', THICK, lintH, dW, midX, dH + lintH / 2, dCen, wallMat);
    _box(scene, parent, name + '_d', THICK / 2, dH, dW, midX, dH / 2, dCen, woodMat);
  }
}

/**
 * buildRoom — build all four walls from a roomDef (see roomDefs.js).
 *
 * Example:
 *   import { NW_ROOM } from '../layout/roomDefs.js';
 *   buildRoom(scene, groundFloor, NW_ROOM);
 */
export function buildRoom(scene, parent, roomDef) {
  const { id, x, z, width, depth, doors = [], skip = [] } = roomDef;

  const x1 = x - width / 2;
  const x2 = x + width / 2;
  const z1 = z - depth / 2;
  const z2 = z + depth / 2;

  const wallMat = mkMat(scene, C.wall, id);
  const woodMat = new BABYLON.StandardMaterial('mat_' + id + '_wood', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  woodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  woodMat.specularPower = 16;

  // index doors by wall name for quick lookup
  const dMap = {};
  for (const d of doors) dMap[d.wall] = d;

  if (!skip.includes('south')) createWall(scene, parent, id + '_s', x1, z1, x2, z1, wallMat, woodMat, dMap.south ?? null);
  if (!skip.includes('north')) createWall(scene, parent, id + '_n', x1, z2, x2, z2, wallMat, woodMat, dMap.north ?? null);
  if (!skip.includes('west'))  createWall(scene, parent, id + '_w', x1, z1, x1, z2, wallMat, woodMat, dMap.west  ?? null);
  if (!skip.includes('east'))  createWall(scene, parent, id + '_e', x2, z1, x2, z2, wallMat, woodMat, dMap.east  ?? null);
}
