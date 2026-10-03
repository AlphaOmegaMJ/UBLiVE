/**
 * northEastRooms.js — Two north-east rooms + small SE corner room.
 * Derived from GF WIRE.png: 10.11 m from north, rooms split 5.96 | 4.51,
 * with a 3.44 m deep corner room below the right room.
 *
 * ne_w_wall is split at z=24.21:
 *   z=24.21 to 29.01  solid wall
 *   z=18.90 to 24.21  glass with wood frame (1 m mullion spacing)
 */

import { BW, V1X, Z_N_WALL, Z_NWR_S } from '../layout/anchors.js';
import { C, mkMat, hWall, vWall, buildGlassPanel } from '../layout/walls.js';
import { buildTechnicalRoom } from './technicalRoom.js';

const X_E_WALL = BW / 2;            //  17.33
const X_NE_W   = V1X;               //   7.57  west edge of NE zone
const X_NE_DIV = V1X + 5.96;        //  13.53  divider: room 1 | room 2
const Z_NE_S   = Z_N_WALL - 10.11;  //  18.90  south face of NE rooms
const Z_SE_S   = Z_NE_S  - 3.44;    //  15.46  south face of small SE corner room
const Z_SPLIT  = Z_NWR_S;           //  24.21  solid / glass split

export function buildNorthEastRooms(scene, parent) {
  const wallMat = mkMat(scene, C.wall, 'ne_rooms');

  // Solid wall from north wall down to split point
  vWall(scene, parent, 'ne_w_wall_solid', X_NE_W, Z_SPLIT, Z_N_WALL, wallMat);

  // Technical Room (formerly NE Room 1): storefront, door with sign, interior & furniture
  buildTechnicalRoom(scene, parent);

  // Remaining walls for Room 2 and SE corner room
  buildGlassPanel(scene, parent, 'ne_s_wall', X_NE_DIV, Z_NE_S, X_E_WALL, Z_NE_S);
  vWall(scene, parent, 'ne_div',    X_NE_DIV, Z_NE_S,   Z_N_WALL, wallMat);
  hWall(scene, parent, 'se_rm_s',   X_NE_DIV, X_E_WALL,  Z_SE_S,  wallMat);
  vWall(scene, parent, 'se_rm_w',   X_NE_DIV, Z_SE_S,   Z_NE_S,  wallMat);
}
