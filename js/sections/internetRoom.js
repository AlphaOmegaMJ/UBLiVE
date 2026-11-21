/**
 * internetRoom.js — Internet Room section trigger.
 */

import { X_W_MID, X_W_WALL, Z_PART_S, INTERNET_ROOM_DEPTH } from '../layout/anchors.js';

export function buildInternetRoom(scene, parent) {
  const cx = -5.43;
  const cz =  7.90;

  const trigger = BABYLON.MeshBuilder.CreateBox('section_internet_room',
    { width: 11.5, height: 2.5, depth: 5.3 }, scene);
  trigger.parent          = parent;
  trigger.position        = new BABYLON.Vector3(cx, 1.25, cz);
  trigger.isVisible       = false;
  trigger.checkCollisions = false;
  trigger.metadata        = {
    type: 'section',
    id: 'internet_room',
    label: 'Internet Room',
    bounds: {
      minX: -11.20,
      maxX: 0.45,
      minZ: 5.20,
      maxZ: 10.60,
      minY: -0.5,
      maxY: 3.2,
    },
  };

  return trigger;
}
