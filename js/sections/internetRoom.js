/**
 * internetRoom.js — Internet Room section trigger.
 */

import { X_W_MID, X_W_WALL, Z_PART_S, INTERNET_ROOM_DEPTH } from '../layout/anchors.js';

export function buildInternetRoom(scene, parent) {
  const cx = (X_W_MID + (X_W_MID + 11.8)) / 2;     // -5.43  centre of authentic Internet Room
  const cz = Z_PART_S + INTERNET_ROOM_DEPTH / 2;   //  7.90  centre of internet room depth

  const trigger = BABYLON.MeshBuilder.CreateBox('section_internet_room',
    { width: 11.5, height: 2.0, depth: 5.2 }, scene);
  trigger.parent          = parent;
  trigger.position        = new BABYLON.Vector3(cx, 1.0, cz);
  trigger.isVisible       = false;
  trigger.checkCollisions = false;
  trigger.metadata        = { type: 'section', id: 'internet_room', label: 'Internet Room' };

  return trigger;
}
