/**
 * internetRoom.js — Internet Room section trigger.
 */

import { X_W_MID, X_W_WALL, Z_PART_S, INTERNET_ROOM_DEPTH } from '../layout/anchors.js';

export function buildInternetRoom(scene, parent) {
  // Spacious Internet Room center: X: -4.43, Z: 7.15 (13.80m x 7.00m)
  const cx = -4.43;
  const cz =  7.15;

  const trigger = BABYLON.MeshBuilder.CreateBox('section_internet_room',
    { width: 13.5, height: 2.5, depth: 6.8 }, scene);
  trigger.parent          = parent;
  trigger.position        = new BABYLON.Vector3(cx, 1.25, cz);
  trigger.isVisible       = false;
  trigger.checkCollisions = false;
  trigger.metadata        = { type: 'section', id: 'internet_room', label: 'Internet Room' };

  return trigger;
}
