/**
 * floors.js — Floor shells (ground slab + ceiling + perimeter walls) and inter-floor slab band.
 */

import {
  BW, WD, ED, CH, FLOOR_HEIGHT,
  S1, S2, S3, S4, S5,
  V1X, V3X, BD_MAX,
  WEST_DOOR_Z, WEST_DOOR_W,
} from './anchors.js';
import { C, mkMat, createWall } from './walls.js';

export function buildFloorShell(scene, parent, suffix, hasDoor = true, wallParent = null) {
  const wp      = wallParent || parent;
  const thick      = 0.40;
  const wallMat    = mkMat(scene, C.wall, 'wall_' + suffix);
  const extWallMat = mkMat(scene, new BABYLON.Color3(0.76, 0.52, 0.38), 'ext_wall_' + suffix);
  const ceilMat    = mkMat(scene, C.ceiling, 'ceil_'  + suffix);
  ceilMat.diffuseColor  = C.ceiling;
  ceilMat.emissiveColor = new BABYLON.Color3(0.52, 0.52, 0.50);
  ceilMat.specularColor = new BABYLON.Color3(0.04, 0.04, 0.04);

  function mkGridFloorMat(panelId, uTiles, vTiles) {
    const res = 256;
    const tex = new BABYLON.DynamicTexture(`gridTex_${suffix}_${panelId}`, { width: res, height: res }, scene, false);
    const ctx = tex.getContext();
    // High-gloss polished porcelain tile surface (Photo 1)
    ctx.fillStyle = '#f3f4f7';
    ctx.fillRect(0, 0, res, res);
    // Subtle ceramic tile inner body
    ctx.fillStyle = '#fbfbfe';
    ctx.fillRect(2, 2, res - 4, res - 4);
    // Authentic ceramic tile grout lines (clean distinct gray seams)
    ctx.fillStyle = '#a4a7ae';
    ctx.fillRect(0, 0, res, 2);         // top edge line
    ctx.fillRect(0, 0, 2, res);         // left edge line
    ctx.fillRect(res - 2, 0, 2, res);   // right edge line
    ctx.fillRect(0, res - 2, res, 2);   // bottom edge line
    tex.update();
    // Realistic 0.6m x 0.6m ceramic tile scale
    tex.uScale = uTiles * 1.6;
    tex.vScale = vTiles * 1.6;
    tex.wrapU  = BABYLON.Texture.WRAP_ADDRESSMODE;
    tex.wrapV  = BABYLON.Texture.WRAP_ADDRESSMODE;
    const mat = new BABYLON.StandardMaterial(`gridFloorMat_${suffix}_${panelId}`, scene);
    mat.diffuseTexture = tex;
    mat.diffuseColor   = new BABYLON.Color3(0.95, 0.95, 0.96);
    mat.emissiveColor  = new BABYLON.Color3(0.28, 0.28, 0.27);
    mat.specularColor  = new BABYLON.Color3(0.16, 0.16, 0.18);
    mat.specularPower  = 24;
    mat.maxSimultaneousLights = 4;
    return mat;
  }

  function mkGround(name, w, d, cx, cz, mat) {
    const g = BABYLON.MeshBuilder.CreateGround(name, { width: w, height: d }, scene);
    g.parent = parent;
    g.position = new BABYLON.Vector3(cx, 0, cz);
    g.material = mat;
    g.checkCollisions = true;
    g.receiveShadows  = true;
    return g;
  }
  function mkCeiling(name, w, d, cx, cz) {
    const g = BABYLON.MeshBuilder.CreateGround(name, { width: w, height: d }, scene);
    g.parent = parent;
    g.position = new BABYLON.Vector3(cx, CH, cz);
    g.rotation.x = Math.PI;
    g.material = ceilMat;
  }

  const f1 = mkGround('floor_w_' + suffix, S1, WD,     (-BW / 2 + V3X) / 2, BD_MAX - WD  / 2, mkGridFloorMat('w', S1, WD));
  const f2 = mkGround('floor_m_' + suffix, S3, BD_MAX, (V3X + V1X)     / 2, BD_MAX       / 2, mkGridFloorMat('m', S3, BD_MAX));
  const f3 = mkGround('floor_e_' + suffix, S5, ED,     (V1X + BW / 2)  / 2, BD_MAX - ED  / 2, mkGridFloorMat('e', S5, ED));

  mkCeiling('ceil_w_' + suffix, S1, WD,     (-BW / 2 + V3X) / 2, BD_MAX - WD     / 2);
  mkCeiling('ceil_m_' + suffix, S3, BD_MAX, (V3X + V1X)     / 2, BD_MAX           / 2);
  mkCeiling('ceil_e_' + suffix, S5, ED,     (V1X + BW / 2)  / 2, BD_MAX - ED      / 2);

  const X_WEST_END = -BW / 2; // -17.33
  const X_WALL_EXT = 0.50;    // Extends past rightmost computer row (-0.53)
  const SW_H_W     = X_WALL_EXT - X_WEST_END; // 17.83m
  const SW_H_CX    = (X_WEST_END + X_WALL_EXT) / 2; // -8.415m
  const S_W        = V1X - X_WALL_EXT;

  createWall(scene, wp, 'north_' + suffix, BW,    CH, thick, new BABYLON.Vector3(0,                        CH / 2, BD_MAX + thick / 2),                   wallMat);
  createWall(scene, wp, 'east_'  + suffix, thick, CH, ED,    new BABYLON.Vector3( BW / 2 + thick / 2,      CH / 2, BD_MAX - ED / 2),                       wallMat);
  createWall(scene, wp, 'se_h_'  + suffix, S5,    CH, thick, new BABYLON.Vector3((V1X + BW / 2) / 2,       CH / 2, BD_MAX - ED - thick / 2),                wallMat);
  createWall(scene, wp, 'se_v_'  + suffix, thick, CH, S4,    new BABYLON.Vector3( V1X + thick / 2,         CH / 2, BD_MAX - ED - S4 / 2),                   wallMat);
  createWall(scene, wp, 'south_' + suffix, S_W,   CH, thick, new BABYLON.Vector3((X_WALL_EXT + V1X) / 2,   CH / 2, BD_MAX - ED - S4 - thick / 2),           wallMat);
  createWall(scene, wp, 'sw_v_'  + suffix, thick, CH, S2,    new BABYLON.Vector3( X_WALL_EXT - thick / 2,  CH / 2, BD_MAX - (WD + ED + S4) / 2),            wallMat);
  createWall(scene, wp, 'sw_h_'  + suffix, SW_H_W,CH, thick, new BABYLON.Vector3(SW_H_CX,                 CH / 2, BD_MAX - WD - thick / 2),                wallMat);

  if (hasDoor) {
    const DOOR_H = 2.6;
    const lintH  = CH - DOOR_H;
    const wStart = BD_MAX - WD;
    const dStart = WEST_DOOR_Z - WEST_DOOR_W / 2;
    const dEnd   = WEST_DOOR_Z + WEST_DOOR_W / 2;
    const sideA  = dStart - wStart;
    const sideB  = BD_MAX - dEnd;
    createWall(scene, wp, 'west_A_'      + suffix, thick, CH,    sideA,       new BABYLON.Vector3(-BW / 2 - thick / 2, CH / 2,             (wStart + dStart) / 2), extWallMat);
    createWall(scene, wp, 'west_B_'      + suffix, thick, CH,    sideB,       new BABYLON.Vector3(-BW / 2 - thick / 2, CH / 2,             (dEnd + BD_MAX)   / 2), extWallMat);
    createWall(scene, wp, 'west_lintel_' + suffix, thick, lintH, WEST_DOOR_W, new BABYLON.Vector3(-BW / 2 - thick / 2, DOOR_H + lintH / 2, WEST_DOOR_Z),          extWallMat);
  } else if (suffix !== 'sf') {
    // West second floor wall is built authoritatively by exteriorFacade.js (facade_upper_wall from Y=3.2 to 7.2)
    createWall(scene, wp, 'west_' + suffix, thick, CH, WD,
      new BABYLON.Vector3(-BW / 2 - thick / 2, CH / 2, BD_MAX - WD / 2), extWallMat);
  }


  return [f1, f2, f3];
}

export function buildSlabBand(scene, parent) {
  const GAP   = FLOOR_HEIGHT - CH;
  const thick = 0.40;
  const mat   = mkMat(scene, C.wall, 'slab_band');
  const cy    = -GAP / 2;

  const X_WEST_END = -BW / 2;
  const X_WALL_EXT = 0.50;
  const SW_H_W     = X_WALL_EXT - X_WEST_END;
  const SW_H_CX    = (X_WEST_END + X_WALL_EXT) / 2;
  const S_W        = V1X - X_WALL_EXT;

  createWall(scene, parent, 'slab_north',  BW,    GAP, thick, new BABYLON.Vector3(0,                    cy, BD_MAX + thick / 2),         mat);
  createWall(scene, parent, 'slab_east',   thick, GAP, ED,    new BABYLON.Vector3( BW / 2 + thick / 2,  cy, BD_MAX - ED / 2),             mat);
  createWall(scene, parent, 'slab_se_h',   S5,    GAP, thick, new BABYLON.Vector3((V1X + BW / 2) / 2,   cy, BD_MAX - ED - thick / 2),     mat);
  createWall(scene, parent, 'slab_se_v',   thick, GAP, S4,    new BABYLON.Vector3( V1X + thick / 2,     cy, BD_MAX - ED - S4 / 2),        mat);
  createWall(scene, parent, 'slab_south',  S_W,   GAP, thick, new BABYLON.Vector3((X_WALL_EXT + V1X) / 2,cy, BD_MAX - ED - S4 - thick / 2), mat);
  createWall(scene, parent, 'slab_sw_v',   thick, GAP, S2,    new BABYLON.Vector3( X_WALL_EXT - thick / 2,  cy, BD_MAX - (WD + ED + S4) / 2), mat);
  createWall(scene, parent, 'slab_sw_h',   SW_H_W,GAP, thick, new BABYLON.Vector3(SW_H_CX,             cy, BD_MAX - WD - thick / 2),     mat);
  // Note: slab_west is intentionally omitted here because exteriorFacade.js provides the seamless
  // terracotta facade_upper_wall covering Y = 3.2m to 7.2m, completely eliminating the coplanar z-fighting band.
}
