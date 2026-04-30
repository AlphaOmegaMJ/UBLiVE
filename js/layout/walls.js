/**
 * walls.js — Shared material palette, material factory, and wall primitives.
 * All geometry-building modules import from here.
 */

import { CH } from './anchors.js';

export const C = {
  floor:   new BABYLON.Color3(0.78, 0.72, 0.62),
  ceiling: new BABYLON.Color3(1.0, 1.0, 1.0),
  wall:    new BABYLON.Color3(0.80, 0.78, 0.70),
  stair:   new BABYLON.Color3(0.62, 0.54, 0.44),
  marker:  new BABYLON.Color3(0.14, 0.55, 0.82),
};

export function mkMat(scene, color, name) {
  const mat = new BABYLON.StandardMaterial('mat_' + name, scene);
  mat.diffuseColor  = color;
  mat.specularColor = BABYLON.Color3.Black();
  return mat;
}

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
  return createWall(scene, parent, name, w, CH, thick,
    new BABYLON.Vector3((x1 + x2) / 2, CH / 2, z), mat);
}

// Vertical wall: runs along Z at a fixed X.  z1/z2 = south/north anchors.
export function vWall(scene, parent, name, x, z1, z2, mat, thick = 0.22) {
  const d = Math.abs(z2 - z1);
  return createWall(scene, parent, name, thick, CH, d,
    new BABYLON.Vector3(x, CH / 2, (z1 + z2) / 2), mat);
}

// Column: square box at (x, z), floor to ceiling.  size = cross-section width/depth.
export function createColumn(scene, parent, name, x, z, mat, size = 0.30) {
  return createWall(scene, parent, name, size, CH, size,
    new BABYLON.Vector3(x, CH / 2, z), mat);
}
