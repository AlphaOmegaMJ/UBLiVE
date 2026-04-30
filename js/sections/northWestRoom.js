import { NW_ROOM }   from '../layout/roomDefs.js';
import { buildRoom } from '../layout/roomBuilder.js';

export function buildNorthWestRoom(scene, parent) {
  buildRoom(scene, parent, NW_ROOM);
}
