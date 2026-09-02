/**
 * tables.js — 2×4 grid of library tables with chairs.
 * Rows at z=18.21 (south) and z=22.21 (north), columns going east from x=−6.33.
 * Column spacing 3.47 m puts col 3 at x≈4.08, ~3.5 m west of ne_w_glass (x=7.57).
 * Each table has 3 chairs on each side (6 total).
 */

const START_X     = -6.33;
const COL_SPACING =  3.47;
const ROW_Z       = [19.21, 22.21];   // [south row, north row]
const COLS        = 4;

const CHAIR_X_OFFSETS = [-0.5, 0, 0.5];  // 3 chairs per side
const CHAIR_Z_OFFSET  =  0.65;            // distance from table centre to chair row

export async function buildTables(scene, parent) {
  // Tables and chairs removed as requested
  return;
}
