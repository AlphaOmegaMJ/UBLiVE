/**
 * northEntryRoom.js — North entry room (north of west entrance).
 */

import { CH, X_W_WALL, X_E_ENTRY, Z_ENTR_N } from '../layout/anchors.js';
import { C, mkMat, createWall } from '../layout/walls.js';

export function buildNorthEntryRoom(scene, parent) {
  const thick  = 0.22;
  const pThick = 0.08;
  const sillH  = 1.0;
  const glassH = CH - sillH;

  const woodMat = new BABYLON.StandardMaterial('mat_ern_wood', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  woodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  woodMat.specularPower = 16;

  const glassMat = new BABYLON.StandardMaterial('mat_ern_glass', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.specularColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
  glassMat.alpha           = 0.20;
  glassMat.backFaceCulling = false;

  const solidMat = mkMat(scene, C.wall, 'ern_solid');

  const x_w = X_W_WALL;        // -17.33
  const x_e = X_E_ENTRY;       // -14.58
  const z_s = Z_ENTR_N;        //  17.67
  const z_n = Z_ENTR_N + 5.0;  //  22.67
  const midX = (x_w + x_e) / 2;
  const midZ = (z_s + z_n) / 2;

  const box = (name, w, h, d, cx, cy, cz, mat, collision = true) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.parent = parent;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = mat;
    b.checkCollisions = collision;
    return b;
  };
  const cyl = (name, cx, cz) => {
    const b = BABYLON.MeshBuilder.CreateCylinder(name, { diameter: 0.10, height: glassH, tessellation: 8 }, scene);
    b.parent = parent;
    b.position = new BABYLON.Vector3(cx, sillH + glassH / 2, cz);
    b.material = woodMat;
    b.checkCollisions = true;
    return b;
  };

  // Back wall (north, solid)
  createWall(scene, parent, 'ern_back', 2.75 + thick, CH, thick,
    new BABYLON.Vector3(midX, CH / 2, z_n + thick / 2), solidMat);

  // South partition — fully glazed
  box('ern_s_sill',  2.75, sillH,  thick,  midX, sillH / 2,          z_s, woodMat);
  box('ern_s_glass', 2.75, glassH, pThick, midX, sillH + glassH / 2, z_s, glassMat);
  for (const [nm, x] of [['sfp_w', x_w], ['sfp_m', midX], ['sfp_e', x_e]]) {
    cyl(`ern_${nm}`, x, z_s);
  }
  box('ern_s_rail', 2.75, 0.08, 0.10, midX, CH - 0.04, z_s, woodMat, false);

  // East partition — 5 m with centred 1 m doorway
  const doorW = 1.0;
  const dS    = midZ - doorW / 2;
  const dN    = midZ + doorW / 2;
  const segS  = dS - z_s;
  const segN  = z_n - dN;
  const lintH = CH - 2.2;

  box('ern_e_sill_s',  thick,  sillH,  segS, x_e, sillH / 2,          z_s + segS / 2, woodMat);
  box('ern_e_sill_n',  thick,  sillH,  segN, x_e, sillH / 2,          dN  + segN / 2, woodMat);
  box('ern_e_glass_s', pThick, glassH, segS, x_e, sillH + glassH / 2, z_s + segS / 2, glassMat);
  box('ern_e_glass_n', pThick, glassH, segN, x_e, sillH + glassH / 2, dN  + segN / 2, glassMat);
  box('ern_e_lintel',  pThick, lintH,  doorW, x_e, 2.2 + lintH / 2,  midZ, glassMat);

  for (const [nm, z] of [
    ['efp_s',  z_s],
    ['efp_sm', z_s + segS / 2],
    ['efp_ds', dS],
    ['efp_dn', dN],
    ['efp_nm', dN + segN / 2],
    ['efp_n',  z_n],
  ]) {
    cyl(`ern_${nm}`, x_e, z);
  }
  box('ern_e_rail', 0.10, 0.08, 5.0, x_e, CH - 0.04, midZ, woodMat, false);
}
