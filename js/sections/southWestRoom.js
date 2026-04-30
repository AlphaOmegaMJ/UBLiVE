import { SW_ROOM }   from '../layout/roomDefs.js';
import { buildRoom } from '../layout/roomBuilder.js';

export function buildSouthWestRoom(scene, parent) {
  buildRoom(scene, parent, SW_ROOM);
}
