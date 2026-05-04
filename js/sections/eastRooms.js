/**
 * eastRooms.js — Two glass-walled rooms east of the EW corridor door.
 * South wall is the existing EW east glass panel (gp_ew_east, z=10.65).
 * West wall connects to the east steel jamb of the EW door (x=-6.93).
 * East wall at x=0.47 (east end of EW glass wall).
 * North wall at z=15.65 with a centred door opening per sub-room.
 */

import { CH, X_W_MID, Z_PART_S, INTERNET_ROOM_DEPTH } from '../layout/anchors.js';
import { C, mkMat, buildGlassPanel, vWall } from '../layout/walls.js';

const EW_MULLION = 1.2;
const X_W   = X_W_MID + 2 * EW_MULLION + 2.0;  // -6.93  east jamb of EW door
const X_E   = X_W_MID + 11.8;                    //  0.47  east end of EW wall
const Z_S   = Z_PART_S + INTERNET_ROOM_DEPTH;    // 10.65  south (EW wall, already built)
const Z_N   = 15.65;                              // north wall
const X_DIV = (X_W + X_E) / 2;                   // -3.23  centre divider
const DOOR_W = 1.0;
const DOOR_H = 2.2;

export function buildEastRooms(scene, parent) {
  const divMat  = mkMat(scene, C.wall, 'er_div');

  // West wall — vertical glass, connects to east jamb of EW door
  buildGlassPanel(scene, parent, 'er_w', X_W, Z_S, X_W, Z_N);

  // East wall — vertical glass at x=0.47
  buildGlassPanel(scene, parent, 'er_e', X_E, Z_S, X_E, Z_N);

  // Centre divider — solid wall, north-south
  vWall(scene, parent, 'er_div', X_DIV, Z_S, Z_N, divMat);

  // North wall — sub-room 1 (west half), glass either side of centred door
  const c1 = (X_W + X_DIV) / 2;                  // -5.08
  buildGlassPanel(scene, parent, 'er_n1_w', X_W,              Z_N, c1 - DOOR_W / 2, Z_N);
  buildGlassPanel(scene, parent, 'er_n1_e', c1 + DOOR_W / 2,  Z_N, X_DIV,           Z_N);

  // North wall — sub-room 2 (east half), glass either side of centred door
  const c2 = (X_DIV + X_E) / 2;                  // -1.38
  buildGlassPanel(scene, parent, 'er_n2_w', X_DIV,             Z_N, c2 - DOOR_W / 2, Z_N);
  buildGlassPanel(scene, parent, 'er_n2_e', c2 + DOOR_W / 2,  Z_N, X_E,             Z_N);

  // Glass lintels above the two north door openings
  const lintelH = CH - DOOR_H;
  const glassMat = new BABYLON.StandardMaterial('mat_er_lintel', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.alpha           = 0.15;
  glassMat.backFaceCulling = false;

  const mkLintel = (name, cx) => {
    const l = BABYLON.MeshBuilder.CreateBox(name, {
      width: DOOR_W, height: lintelH, depth: 0.08,
    }, scene);
    l.parent   = parent;
    l.position = new BABYLON.Vector3(cx, DOOR_H + lintelH / 2, Z_N);
    l.material = glassMat;
    l.checkCollisions = true;
  };
  mkLintel('er_n1_lintel', c1);
  mkLintel('er_n2_lintel', c2);
}
