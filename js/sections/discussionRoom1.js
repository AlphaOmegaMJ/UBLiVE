/**
 * discussionRoom1.js — Discussion Room 1 (south of west entrance).
 */

import { CH, X_W_WALL, X_E_ENTRY, Z_ENTR_S } from '../layout/anchors.js';
import { C, mkMat, createWall } from '../layout/walls.js';

export function buildDiscussionRoom1(scene, parent) {
  const thick  = 0.22;
  const pThick = 0.08;
  const sillH  = 1.0;
  const glassH = CH - sillH;

  const woodMat = new BABYLON.StandardMaterial('mat_er_wood', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  woodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  woodMat.specularPower = 16;

  const glassMat = new BABYLON.StandardMaterial('mat_er_glass', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.specularColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
  glassMat.alpha           = 0.20;
  glassMat.backFaceCulling = false;

  const solidMat = mkMat(scene, C.wall, 'er_solid');

  const x_w = X_W_WALL;       // -17.33
  const x_e = X_E_ENTRY;      // -14.58
  const z_n = Z_ENTR_S;       //  14.39
  const z_s = Z_ENTR_S - 5.0; //   9.39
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

  // Section trigger
  const trigger = BABYLON.MeshBuilder.CreateBox('section_discussion_room_1',
    { width: 2.0, height: 2.0, depth: 3.0 }, scene);
  trigger.parent          = parent;
  trigger.position        = new BABYLON.Vector3(midX, 1.0, midZ);
  trigger.isVisible       = false;
  trigger.checkCollisions = false;
  trigger.metadata        = { type: 'section', id: 'discussion_room_1', label: 'Discussion Room 1' };

  // Back wall (south, solid)
  createWall(scene, parent, 'er_back', 2.75 + thick, CH, thick,
    new BABYLON.Vector3(midX, CH / 2, z_s - thick / 2), solidMat);

  // North partition — fully glazed
  box('er_n_sill',  2.75, sillH,  thick,  midX, sillH / 2,          z_n, woodMat);
  box('er_n_glass', 2.75, glassH, pThick, midX, sillH + glassH / 2, z_n, glassMat);
  for (const [nm, x] of [['nfp_w', x_w], ['nfp_m', midX], ['nfp_e', x_e]]) {
    cyl(`er_${nm}`, x, z_n);
  }
  box('er_n_rail', 2.75, 0.08, 0.10, midX, CH - 0.04, z_n, woodMat, false);

  // East partition — 5 m with centred 1 m doorway
  const doorW = 1.0;
  const dS    = midZ - doorW / 2;
  const dN    = midZ + doorW / 2;
  const segS  = dS - z_s;
  const segN  = z_n - dN;
  const lintH = CH - 2.2;

  box('er_e_sill_s',  thick,  sillH,  segS, x_e, sillH / 2,          z_s + segS / 2, woodMat);
  box('er_e_sill_n',  thick,  sillH,  segN, x_e, sillH / 2,          dN  + segN / 2, woodMat);
  box('er_e_glass_s', pThick, glassH, segS, x_e, sillH + glassH / 2, z_s + segS / 2, glassMat);
  box('er_e_glass_n', pThick, glassH, segN, x_e, sillH + glassH / 2, dN  + segN / 2, glassMat);
  box('er_e_lintel',  pThick, lintH,  doorW, x_e, 2.2 + lintH / 2,  midZ, glassMat);

  for (const [nm, z] of [
    ['efp_s',  z_s],
    ['efp_sm', z_s + segS / 2],
    ['efp_ds', dS],
    ['efp_dn', dN],
    ['efp_nm', dN + segN / 2],
    ['efp_n',  z_n],
  ]) {
    cyl(`er_${nm}`, x_e, z);
  }
  box('er_e_rail', 0.10, 0.08, 5.0, x_e, CH - 0.04, midZ, woodMat, false);
}
