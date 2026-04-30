/**
 * northEastRooms.js — Two north-east rooms + small SE corner room.
 * Derived from GF WIRE.png: 10.11 m from north, rooms split 5.96 | 4.51,
 * with a 3.44 m deep corner room below the right room.
 */

import { BW, V1X, Z_N_WALL } from '../layout/anchors.js';
import { C, mkMat, hWall, vWall } from '../layout/walls.js';

const X_E_WALL = BW / 2;            //  17.33
const X_NE_W   = V1X;               //   7.57  west edge of NE zone
const X_NE_DIV = V1X + 5.96;        //  13.53  divider: room 1 | room 2
const Z_NE_S   = Z_N_WALL - 10.11;  //  18.90  south face of NE rooms
const Z_SE_S   = Z_NE_S  - 3.44;    //  15.46  south face of small SE corner room

export function buildNorthEastRooms(scene, parent) {
  const wallMat = mkMat(scene, C.wall, 'ne_rooms');

  vWall(scene, parent, 'ne_w_wall', X_NE_W,   Z_NE_S,  Z_N_WALL, wallMat);
  hWall(scene, parent, 'ne_s_wall', X_NE_W,   X_E_WALL, Z_NE_S,  wallMat);
  vWall(scene, parent, 'ne_div',    X_NE_DIV, Z_NE_S,  Z_N_WALL, wallMat);
  hWall(scene, parent, 'se_rm_s',   X_NE_DIV, X_E_WALL, Z_SE_S,  wallMat);
  vWall(scene, parent, 'se_rm_w',   X_NE_DIV, Z_SE_S,  Z_NE_S,  wallMat);
}
