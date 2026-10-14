/**
 * roomDefs.js — All rooms as plain data objects.
 *
 * Each room:
 *   id      — unique string key
 *   varName — exported constant name in this file (for debug labels)
 *   label   — human display name
 *   x, z    — world-space centre (metres)
 *   width   — X span (east-west)
 *   depth   — Z span (south-north)
 *   doors   — array of { wall, width?, height?, offset? }
 *               wall   : 'north' | 'south' | 'east' | 'west'
 *               width  : door opening width  (default 1.0 m)
 *               height : door opening height (default 2.1 m)
 *               offset : shift from wall centre (default 0)
 *   skip    — walls NOT built here (perimeter / glass handled elsewhere)
 *
 * Tip: x1 = x - width/2,  x2 = x + width/2
 *      z1 = z - depth/2,  z2 = z + depth/2
 */

// -- West wing — north cluster ------------------------------------------------

export const NW_ROOM = {
  id: 'nw_room', varName: 'NW_ROOM', label: 'NW Room',
  x: -15.96, z: 26.61, width: 2.75, depth: 4.80,
  // x1=-17.33  x2=-14.58  z1=24.21  z2=29.01
  doors: [{ wall: 'east', width: 1.0, height: 2.1 }],
  skip:  ['north', 'west'],   // building perimeter
};

export const NORTH_ENTRY = {
  id: 'north_entry', varName: 'NORTH_ENTRY', label: 'North Entry Room',
  x: -15.96, z: 20.17, width: 2.75, depth: 5.00,
  // x1=-17.33  x2=-14.58  z1=17.67  z2=22.67
  // walls are custom glass — built by buildNorthEntryRoom()
  skip: ['north', 'south', 'east', 'west'],
};

// -- West wing — south cluster ------------------------------------------------

export const SW_ROOM = {
  id: 'sw_room', varName: 'SW_ROOM', label: 'SW Room',
  x: -15.96, z: 7.27, width: 2.75, depth: 4.24,
  // x1=-17.33  x2=-14.58  z1=5.15  z2=9.39
  doors: [{ wall: 'east', width: 1.0, height: 2.1 }],
  skip:  ['south', 'west'],   // building perimeter
};

export const DISCUSSION_ROOM_1 = {
  id: 'discussion_room_1', varName: 'DISCUSSION_ROOM_1', label: 'Discussion Room 1',
  x: -15.96, z: 11.89, width: 2.75, depth: 5.00,
  // x1=-17.33  x2=-14.58  z1=9.39  z2=14.39
  // walls are custom glass — built by buildDiscussionRoom1()
  skip: ['north', 'south', 'east', 'west'],
};

export const INTERNET_ROOM = {
  id: 'internet_room', varName: 'INTERNET_ROOM', label: 'Internet Room',
  x: -5.43, z: 7.90, width: 11.80, depth: 5.50,
  // x1=-11.33  x2=0.47  z1=5.15  z2=10.65
  // section trigger only — dedicated walls built in cyberStation & internetHallway
  skip: ['north', 'south', 'east', 'west'],
};

// -- North-east rooms ---------------------------------------------------------

export const NE_ROOM_1 = {
  id: 'ne_room_1', varName: 'NE_ROOM_1', label: 'Technical Room',
  x: 10.55, z: 23.96, width: 5.96, depth: 10.11,
  // x1=7.57  x2=13.53  z1=18.90  z2=29.01
  // walls built by buildNorthEastRooms()
  skip: ['north', 'south', 'east', 'west'],
};

export const NE_ROOM_2 = {
  id: 'ne_room_2', varName: 'NE_ROOM_2', label: 'NE Room 2',
  x: 15.43, z: 23.96, width: 3.80, depth: 10.11,
  // x1=13.53  x2=17.33  z1=18.90  z2=29.01
  skip: ['north', 'south', 'east', 'west'],
};

export const SE_CORNER_ROOM = {
  id: 'se_corner_room', varName: 'SE_CORNER_ROOM', label: 'SE Corner',
  x: 15.43, z: 17.18, width: 3.80, depth: 3.44,
  // x1=13.53  x2=17.33  z1=15.46  z2=18.90
  skip: ['north', 'south', 'east', 'west'],
};

export const GENERAL_REFERENCES = {
  id: 'section_reference', varName: 'GENERAL_REFERENCES', label: 'General References & Thesis',
  x: 7.00, z: 8.00, width: 12.00, depth: 10.00,
  skip: ['north', 'south', 'east', 'west'],
};

// -- Master list (used by debug overlay and scene wiring) ---------------------

export const ROOMS = [
  NW_ROOM, NORTH_ENTRY,
  SW_ROOM, DISCUSSION_ROOM_1, INTERNET_ROOM,
  NE_ROOM_1, NE_ROOM_2, SE_CORNER_ROOM,
  GENERAL_REFERENCES,
];
