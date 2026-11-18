/**
 * northEntryRoom.js — North entry room (north of west entrance).
 */

import { CH, X_W_WALL, X_E_ENTRY, Z_ENTR_N } from '../layout/anchors.js';
import { C, mkMat, createWall, buildGlassPanel } from '../layout/walls.js';

export function buildNorthEntryRoom(scene, parent) {
  const x_w  = X_W_WALL;        // -17.33
  const x_e  = X_E_ENTRY;       // -14.58
  const z_s  = 17.65;           //  17.65 (flush with north jamb of West entrance)
  const z_n  = 24.21;           //  24.21 (flush with NW room south wall)
  const midX = (x_w + x_e) / 2;
  const midZ = (z_s + z_n) / 2;

  const solidMat = mkMat(scene, C.wall, 'ern_solid');

  // Back wall (north, solid)
  createWall(scene, parent, 'ern_back', 2.75 + 0.22, CH, 0.22,
    new BABYLON.Vector3(midX, CH / 2, z_n + 0.11), solidMat);

  // South partition — sill + glass with 1 m mullions
  buildGlassPanel(scene, parent, 'ern_s', x_w, z_s, x_e, z_s,
    { sillH: 1.0, glassAlpha: 0.20 });

  // East partition — two glass segments around 1 m doorway at midZ
  const doorW = 1.0;
  const dS    = midZ - doorW / 2;
  const dN    = midZ + doorW / 2;
  const lintH = CH - 2.2;

  buildGlassPanel(scene, parent, 'ern_e_s', x_e, z_s, x_e, dS,
    { sillH: 1.0, glassAlpha: 0.20 });
  buildGlassPanel(scene, parent, 'ern_e_n', x_e, dN, x_e, z_n,
    { sillH: 1.0, glassAlpha: 0.20 });

  // Lintel glass above door opening
  const glassMat = new BABYLON.StandardMaterial('mat_ern_lintel_glass', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.specularColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
  glassMat.alpha           = 0.20;
  glassMat.backFaceCulling = false;

  const lintel = BABYLON.MeshBuilder.CreateBox('ern_e_lintel',
    { width: 0.08, height: lintH, depth: doorW }, scene);
  lintel.parent   = parent;
  lintel.position = new BABYLON.Vector3(x_e, 2.2 + lintH / 2, midZ);
  lintel.material = glassMat;
  lintel.checkCollisions = true;
}
