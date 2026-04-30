/**
 * northWestRoom.js — Zone A1: northernmost room in the west wing.
 * X: −17.33 → −11.33 (6 m wide), Z: 24.21 → 29.01 (4.8 m deep).
 * South wall at Z = 24.21 with a centered wood door.
 */

import { CH, X_W_WALL, X_W_MID, Z_N_WALL } from '../layout/anchors.js';
import { C, mkMat, createWall } from '../layout/walls.js';

const Z_NWR_S  = Z_N_WALL - 4.8;              // 24.21 — south face
const THICK    = 0.22;
const DOOR_W   = 1.0;
const DOOR_H   = 2.1;

export function buildNorthWestRoom(scene, parent) {
  const wallMat = mkMat(scene, C.wall, 'nwr');

  const woodMat = new BABYLON.StandardMaterial('mat_nwr_wood', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  woodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  woodMat.specularPower = 16;

  const roomW      = X_W_MID - X_W_WALL;       //  6.0 m
  const doorCenterX = (X_W_WALL + X_W_MID) / 2; // -14.33 — centred in south wall
  const lintH      = CH - DOOR_H;               //  1.1 m

  const leftLen  = doorCenterX - DOOR_W / 2 - X_W_WALL;  // 2.5 m
  const rightLen = X_W_MID - (doorCenterX + DOOR_W / 2);  // 2.5 m

  // South wall — left segment
  createWall(scene, parent, 'nwr_s_left', leftLen, CH, THICK,
    new BABYLON.Vector3(X_W_WALL + leftLen / 2, CH / 2, Z_NWR_S - THICK / 2), wallMat);

  // South wall — right segment
  createWall(scene, parent, 'nwr_s_right', rightLen, CH, THICK,
    new BABYLON.Vector3(X_W_MID - rightLen / 2, CH / 2, Z_NWR_S - THICK / 2), wallMat);

  // South wall — lintel above door
  createWall(scene, parent, 'nwr_s_lintel', DOOR_W, lintH, THICK,
    new BABYLON.Vector3(doorCenterX, DOOR_H + lintH / 2, Z_NWR_S - THICK / 2), wallMat);

  // Wood door fill (shown in closed position)
  const door = BABYLON.MeshBuilder.CreateBox('nwr_door',
    { width: DOOR_W, height: DOOR_H, depth: THICK / 2 }, scene);
  door.parent   = parent;
  door.position = new BABYLON.Vector3(doorCenterX, DOOR_H / 2, Z_NWR_S - THICK / 2);
  door.material = woodMat;
  door.checkCollisions = true;
}
