/**
 * anchors.js — Single source of truth for all building dimensions and zone constants.
 * Import from here instead of repeating numbers across modules.
 */

// ── Core building dimensions ──────────────────────────────────────────────────
export const BW          = 34.66;   // total building width  (X span)
export const WD          = 23.86;   // west-wing depth       (Z span)
export const ED          = 25.77;   // east-wing depth       (Z span)
export const CH          = 3.2;     // ceiling height per floor
export const FLOOR_HEIGHT = 4.0;   // floor-to-floor height (includes slab gap)

// ── South wall step segments (west → east) ───────────────────────────────────
export const S1 = 16.00;
export const S2 =  5.15;
export const S3 =  8.90;
export const S4 =  3.25;
export const S5 =  9.76;

// ── Derived step vertices ─────────────────────────────────────────────────────
export const V1X    = BW / 2 - S5;        //  7.57
export const V3X    = BW / 2 - S5 - S3;   // -1.33
export const BD_MAX = WD + S2;             // 29.01  (north perimeter z)

// ── West entrance door ────────────────────────────────────────────────────────
export const WEST_DOOR_N = 11.84;
export const WEST_DOOR_W = 2.28;
export const WEST_DOOR_Z = BD_MAX - (WEST_DOOR_N + WEST_DOOR_W / 2);  // 16.03

// ── X column anchors (west → east) ───────────────────────────────────────────
export const X_W_WALL  = -BW / 2;          // -17.33  west perimeter wall
export const X_E_ENTRY = X_W_WALL + 2.75;  // -14.58  east edge of entry rooms
export const X_W_MID   = X_W_WALL + 6.00;  // -11.33  main glass partition
export const X_STEP_W  = V3X;              //  -1.33  western step vertex
export const X_STEP_E  = V1X;              //   7.57  eastern step vertex
export const X_E_WALL  = BW / 2;           //  17.33  east perimeter wall

// ── Z row anchors (south → north) ────────────────────────────────────────────
export const Z_PART_S = BD_MAX - WD;                           //  5.15  partition / west-wing south wall
export const Z_ENTR_S = 13.00;                                 // 13.00  south face of entrance gap (Discussion Room 1)
export const Z_ENTR   = WEST_DOOR_Z;                          // 16.03  entrance centre-line
export const Z_ENTR_N = 19.00;                                 // 19.00  north face of entrance gap (North Entry Room)
export const Z_N_WALL = BD_MAX;                                // 29.01  north perimeter wall

// ── Room-specific dimensions ──────────────────────────────────────────────────
export const ENTRY_ROOM_WIDTH = 2.75;   // X span of each entry room
export const ENTRY_ROOM_DEPTH = 4.0;    // Z depth of each entry room
export const INTERNET_ROOM_DEPTH = 5.5; // Z depth of internet room (solid wall on glass partition)
export const Z_NWR_S = BD_MAX - 4.8;                       // 24.21  south face of NW room (4.8 m from north wall)
export const Z_SWR_N = Z_ENTR_S - ENTRY_ROOM_DEPTH;        //  9.00  north face of SW room (clears south entry room)
