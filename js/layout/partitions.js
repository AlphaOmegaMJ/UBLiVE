/**
 * partitions.js — Glass partition wall, glass entry doors, and generic interior wall builder.
 */

import {
  BW, CH, FLOOR_HEIGHT,
  Z_PART_S, Z_N_WALL, Z_NWR_S,
  WEST_DOOR_Z, WEST_DOOR_W,
  BD_MAX, X_W_MID, X_E_ENTRY, V1X,
  INTERNET_ROOM_DEPTH,
} from './anchors.js';
import { C, mkMat, createWall, vWall, buildGlassPanel } from './walls.js';

export function buildGlassPartition(scene, parent) {
  const px     = X_W_MID;
  const pThick = 0.08;
  const postW  = 0.10;
  const railH  = 0.08;

  const doorCenterZ = BD_MAX - 10;
  const doorW       = 2.0;
  const doorH       = 2.5;
  const northEdge   = doorCenterZ + doorW / 2;
  const southEdge   = doorCenterZ - doorW / 2;
  const iRoomEnd    = Z_PART_S + INTERNET_ROOM_DEPTH;

  // EW glass wall enclosing Computer Lab from X_W_MID (-11.33) to East End (0.47)
  const ewStart    = X_W_MID; // -11.33 (stops at concrete wall, leaving stairs completely open)
  const ewLen      = 11.8;
  const ewEnd      = ewStart + ewLen; // 0.47
  const ewZ        = iRoomEnd; // 10.65 (aligned with Internet Room depth & East Rooms south wall)
  const ewMullion  = 1.2;
  const ewDoorW    = 3.0;
  const doorStartX = -4.5;
  const doorEndX   = doorStartX + ewDoorW;
  const doorMidX   = (doorStartX + doorEndX) / 2;
  const ewDoorH    = 2.5;
  const ewLintelH  = CH - ewDoorH;               // 0.7 m
  const fwSt       = 0.06;
  const ewLeafW    = ewDoorW / 2;

  // Materials for door hardware
  const glassMat = new BABYLON.StandardMaterial('mat_glass_partition', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.specularColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
  glassMat.alpha           = 0.12;
  glassMat.backFaceCulling = false;

  const woodMat = new BABYLON.StandardMaterial('mat_wood_partition_frame', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.35, 0.16, 0.08);
  woodMat.specularColor = new BABYLON.Color3(0.20, 0.12, 0.08);
  woodMat.specularPower = 32;

  const steelMat = new BABYLON.StandardMaterial('mat_ew_steel', scene);
  steelMat.diffuseColor  = new BABYLON.Color3(0.75, 0.75, 0.78);
  steelMat.specularColor = new BABYLON.Color3(0.95, 0.95, 0.95);
  steelMat.specularPower = 64;

  // Concrete Walls Beside Both Staircases & Corridor West Wall
  vWall(scene, parent, 'stair_concrete_wall_south', px, Z_PART_S, 10.75,    mkMat(scene, C.wall, 'stair_concrete_wall_south'));
  vWall(scene, parent, 'stair_wall_south_corridor', px, 10.75,    southEdge, mkMat(scene, C.wall, 'stair_wall_south_corridor'));

  // Authentic dark mahogany crown molding & double trim on corridor west wall (Photo 1)
  // Wall east face is at px + 0.11 = -11.22. Trims must protrude into corridor (X >= -11.20)
  const cZStart = 10.65;
  const cZEnd   = 15.65; // Authentic 5.00m corridor depth from groundfloor.png
  const cLen    = cZEnd - cZStart; // 5.00m
  const cMidZ   = (cZStart + cZEnd) / 2; // 13.15m
  const cFaceX  = px + 0.11; // -11.22

  // Dark mahogany crown molding along ceiling
  const cMolding = BABYLON.MeshBuilder.CreateBox('hw_w_crown_molding', { width: 0.10, height: 0.12, depth: cLen }, scene);
  cMolding.parent = parent;
  cMolding.position = new BABYLON.Vector3(cFaceX + 0.04, CH - 0.06, cMidZ);
  cMolding.material = woodMat;

  // Secondary decorative wood trim band ~30cm below ceiling
  const cBand = BABYLON.MeshBuilder.CreateBox('hw_w_band_trim', { width: 0.06, height: 0.04, depth: cLen }, scene);
  cBand.parent = parent;
  cBand.position = new BABYLON.Vector3(cFaceX + 0.02, CH - 0.35, cMidZ);
  cBand.material = woodTrimMat || woodMat;

  // Dark wood baseboard along bottom
  const cBase = BABYLON.MeshBuilder.CreateBox('hw_w_baseboard', { width: 0.08, height: 0.10, depth: cLen }, scene);
  cBase.parent = parent;
  cBase.position = new BABYLON.Vector3(cFaceX + 0.03, 0.05, cMidZ);
  cBase.material = woodMat;

  // Dark wood chair rail / sill at Y = 0.90m
  const cSill = BABYLON.MeshBuilder.CreateBox('hw_w_chair_rail', { width: 0.08, height: 0.04, depth: cLen }, scene);
  cSill.parent = parent;
  cSill.position = new BABYLON.Vector3(cFaceX + 0.03, 0.90, cMidZ);
  cSill.material = woodMat;

  // Authentic interior door on west corridor wall (Photo 1 background right)
  const drZ = 13.15;
  const drW = 1.00;
  const drH = 2.20;
  const drFrame = BABYLON.MeshBuilder.CreateBox('corridor_w_dr_frame', { width: 0.08, height: drH + 0.08, depth: drW + 0.12 }, scene);
  drFrame.parent = parent;
  drFrame.position = new BABYLON.Vector3(cFaceX + 0.03, drH / 2 + 0.04, drZ);
  drFrame.material = woodMat;

  const drLeaf = BABYLON.MeshBuilder.CreateBox('corridor_w_dr_leaf', { width: 0.04, height: drH, depth: drW }, scene);
  drLeaf.parent = parent;
  drLeaf.position = new BABYLON.Vector3(cFaceX + 0.02, drH / 2, drZ);
  drLeaf.material = mkMat(scene, new BABYLON.Color3(0.35, 0.15, 0.08), 'dr_leaf_wood');

  const drHandle = BABYLON.MeshBuilder.CreateBox('corridor_w_dr_handle', { width: 0.06, height: 0.03, depth: 0.14 }, scene);
  drHandle.parent = parent;
  drHandle.position = new BABYLON.Vector3(cFaceX + 0.06, 1.05, drZ - 0.35);
  drHandle.material = mkMat(scene, new BABYLON.Color3(0.85, 0.70, 0.25), 'dr_handle_brass');

  buildGlassPanel(scene, parent, 'gp_north',        px, northEdge, px, Z_NWR_S);
  vWall(scene, parent, 'stair_concrete_wall_north', px, Z_NWR_S,  Z_N_WALL, mkMat(scene, C.wall, 'stair_concrete_wall_north'));

  // Lintel glass above vertical door opening
  const lintelH = CH - doorH;
  const lintel  = BABYLON.MeshBuilder.CreateBox('glass_partition_lintel',
    { width: pThick, height: lintelH, depth: doorW }, scene);
  lintel.parent   = parent;
  lintel.position = new BABYLON.Vector3(px, doorH + lintelH / 2, doorCenterZ);
  lintel.material = glassMat;
  lintel.checkCollisions = true;

  // Wood header at door height and top rail over lintel
  const mkRail = (name, length, cz, y) => {
    const b = BABYLON.MeshBuilder.CreateBox(name,
      { width: postW, height: railH, depth: length }, scene);
    b.parent   = parent;
    b.position = new BABYLON.Vector3(px, y, cz);
    b.material = woodMat;
    b.checkCollisions = false;
  };
  mkRail('wp_door_header', doorW + postW * 2, doorCenterZ, doorH);
  mkRail('wp_top_lintel',  doorW, doorCenterZ, CH - railH / 2);

  // Door leaves (shown ajar — offset westward along X)
  const halfW = doorW / 2;
  const mkLeaf = (name, cz) => {
    const l = BABYLON.MeshBuilder.CreateBox(name,
      { width: halfW, height: doorH, depth: pThick }, scene);
    l.parent        = parent;
    l.position      = new BABYLON.Vector3(px - halfW / 2, doorH / 2, cz);
    l.material      = glassMat;
    l.checkCollisions = false;
  };
  mkLeaf('glass_door_partition_north', northEdge);
  mkLeaf('glass_door_partition_south', southEdge);

  // Computer Room entrance and back partition wall (Z = 10.65) are authentically built in internetHallway.js
}

export function buildGlassDoor(scene, parent) {
  const glassMat = new BABYLON.StandardMaterial('mat_glass_door', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.specularColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
  glassMat.alpha           = 0.15;
  glassMat.backFaceCulling = false;

  const steelMat = new BABYLON.StandardMaterial('mat_entry_steel', scene);
  steelMat.diffuseColor  = new BABYLON.Color3(0.75, 0.75, 0.78);
  steelMat.specularColor = new BABYLON.Color3(0.95, 0.95, 0.95);
  steelMat.specularPower = 64;

  const DOOR_H = 2.6;
  const panelW = WEST_DOOR_W / 2;
  const glassT = 0.06;
  const frameD = 0.06;
  const wallT  = 0.40;
  const hingeX = -BW / 2;
  const frameX = hingeX - wallT / 2;
  const dStart = WEST_DOOR_Z - WEST_DOOR_W / 2;
  const dEnd   = WEST_DOOR_Z + WEST_DOOR_W / 2;

  const mkSteel = (name, w, h, d, pos) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.parent   = parent;
    b.position = pos;
    b.material = steelMat;
    b.checkCollisions = true;
  };
  mkSteel('entry_jamb_north', wallT, DOOR_H, frameD,
    new BABYLON.Vector3(frameX, DOOR_H / 2, dEnd + frameD / 2));
  mkSteel('entry_jamb_south', wallT, DOOR_H, frameD,
    new BABYLON.Vector3(frameX, DOOR_H / 2, dStart - frameD / 2));
  mkSteel('entry_top_bar', wallT, frameD, WEST_DOOR_W + frameD * 2,
    new BABYLON.Vector3(frameX, DOOR_H + frameD / 2, WEST_DOOR_Z));

  const roomMidX        = -BW / 2 + 2.75 / 2;
  const zSouthPartition = WEST_DOOR_Z - WEST_DOOR_W / 2 - 0.5;
  const zNorthPartition = WEST_DOOR_Z + WEST_DOOR_W / 2 + 0.5;
  const gapW            = zNorthPartition - zSouthPartition;
  const gapMidZ         = (zSouthPartition + zNorthPartition) / 2;

  const fw = 0.08;

  const metalMat = new BABYLON.StandardMaterial('mat_door_metal', scene);
  metalMat.diffuseColor  = new BABYLON.Color3(0.78, 0.79, 0.82);
  metalMat.specularColor = new BABYLON.Color3(0.90, 0.90, 0.92);
  metalMat.specularPower = 64;

  const mkMetal = (name, w, h, d, cx, cy, cz) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.parent = parent;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = metalMat;
    b.checkCollisions = true;
    return b;
  };

  const lintWoodMat = new BABYLON.StandardMaterial('mat_pf_wood', scene);
  lintWoodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  lintWoodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  lintWoodMat.specularPower = 16;

  const mkWoodF = (name, w, h, d, cx, cy, cz) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.parent = parent;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = lintWoodMat;
    b.checkCollisions = false;
    return b;
  };

  mkMetal('pf_jamb_s', fw, DOOR_H, fw, roomMidX, DOOR_H / 2, zSouthPartition + fw / 2);
  mkMetal('pf_jamb_n', fw, DOOR_H, fw, roomMidX, DOOR_H / 2, zNorthPartition - fw / 2);
  mkMetal('pf_header', fw, fw, gapW, roomMidX, DOOR_H - fw / 2, gapMidZ);

  const lintH = CH - DOOR_H;
  mkWoodF('pf_lint_post_s', fw, lintH, fw, roomMidX, DOOR_H + lintH / 2, zSouthPartition + fw / 2);
  mkWoodF('pf_lint_post_n', fw, lintH, fw, roomMidX, DOOR_H + lintH / 2, zNorthPartition - fw / 2);
  mkWoodF('pf_lint_top',    fw, fw, gapW, roomMidX, CH - fw / 2, gapMidZ);

  const lintGlass = BABYLON.MeshBuilder.CreateBox('pf_lintel_glass',
    { width: glassT, height: lintH - fw, depth: gapW - fw * 2 }, scene);
  lintGlass.parent   = parent;
  lintGlass.position = new BABYLON.Vector3(roomMidX, DOOR_H + (lintH - fw) / 2, gapMidZ);
  lintGlass.material = glassMat;
  lintGlass.checkCollisions = false;

  const clearance   = 0.40;
  const zSouthHinge = zSouthPartition + clearance;
  const zNorthHinge = zNorthPartition - clearance;
  const leafCX      = roomMidX - panelW / 2;

  const mkDoorLeaf = (glassName, pfx, hingeZ) => {
    const g = BABYLON.MeshBuilder.CreateBox(glassName, { width: panelW, height: DOOR_H, depth: glassT }, scene);
    g.parent = parent;
    g.position = new BABYLON.Vector3(leafCX, DOOR_H / 2, hingeZ);
    g.material = glassMat;
    g.checkCollisions = false;

    mkMetal(pfx + '_stile_e', fw, DOOR_H, fw, roomMidX - fw / 2,          DOOR_H / 2, hingeZ);
    mkMetal(pfx + '_stile_w', fw, DOOR_H, fw, roomMidX - panelW + fw / 2, DOOR_H / 2, hingeZ);
    mkMetal(pfx + '_rail_t', panelW, fw, fw, leafCX, DOOR_H - fw / 2, hingeZ).checkCollisions = false;
    mkMetal(pfx + '_rail_b', panelW, fw, fw, leafCX, fw / 2,           hingeZ).checkCollisions = false;
  };

  mkDoorLeaf('glass_door_south', 'df_s', zSouthHinge);
  mkDoorLeaf('glass_door_north', 'df_n', zNorthHinge);
}

/**
 * Generic interior partition wall builder.
 * @param {Array} partitions — Array of { name, orientation, position:{x,z}, length, doorWidth?, doorHeight?, doorOffset?, height?, material? }
 */
export function buildInteriorWalls(scene, parent, suffix, partitions, wallMat, wallHeight = null) {
  const thick         = 0.40;
  const defaultHeight = wallHeight || (FLOOR_HEIGHT * 0.4);

  if (!wallMat) wallMat = mkMat(scene, C.wall, 'interior_' + suffix);

  const walls = [];

  partitions.forEach((partition) => {
    const {
      name, orientation, position, length,
      doorWidth  = 0,
      doorHeight = 2.6,
      doorOffset = 0,
      height,
      material = wallMat,
    } = partition;

    const h    = height || defaultHeight;
    const posY = h / 2;

    if (doorWidth >= length) {
      console.warn(`Door width too large for partition ${name}`);
      return;
    }

    const wallName = `interior_${name}_${suffix}`;
    const lintHeight = h - doorHeight;

    if (orientation === 'horizontal') {
      if (doorWidth > 0) {
        const leftLength  = length / 2 - doorWidth / 2 + doorOffset;
        const rightLength = length / 2 - doorWidth / 2 - doorOffset;
        walls.push(createWall(scene, parent, `${wallName}_left`,
          leftLength, h, thick,
          new BABYLON.Vector3(position.x - (rightLength + doorWidth) / 2, posY, position.z), wallMat));
        walls.push(createWall(scene, parent, `${wallName}_right`,
          rightLength, h, thick,
          new BABYLON.Vector3(position.x + (leftLength + doorWidth) / 2, posY, position.z), wallMat));
        walls.push(createWall(scene, parent, `${wallName}_lintel`,
          doorWidth, lintHeight, thick,
          new BABYLON.Vector3(position.x + doorOffset, doorHeight + lintHeight / 2, position.z), wallMat));
      } else {
        walls.push(createWall(scene, parent, wallName, length, h, thick,
          new BABYLON.Vector3(position.x, posY, position.z), wallMat));
      }
    } else if (orientation === 'vertical') {
      if (doorWidth > 0) {
        const frontLength = length / 2 - doorWidth / 2 - doorOffset;
        const backLength  = length / 2 - doorWidth / 2 + doorOffset;
        walls.push(createWall(scene, parent, `${wallName}_front`,
          thick, h, frontLength,
          new BABYLON.Vector3(position.x, posY, position.z - (backLength + doorWidth) / 2), wallMat));
        walls.push(createWall(scene, parent, `${wallName}_back`,
          thick, h, backLength,
          new BABYLON.Vector3(position.x, posY, position.z + (frontLength + doorWidth) / 2), wallMat));
        walls.push(createWall(scene, parent, `${wallName}_lintel`,
          thick, lintHeight, doorWidth,
          new BABYLON.Vector3(position.x, doorHeight + lintHeight / 2, position.z + doorOffset), wallMat));
      } else {
        walls.push(createWall(scene, parent, wallName, thick, h, length,
          new BABYLON.Vector3(position.x, posY, position.z), wallMat));
      }
    }
  });

  return walls;
}

/**
 * Half-height wood partition with 1ft glass panel above, running the full
 * width of the middle section (X_W_MID to V1X) at Z = 24.21.
 * Matches the yellow line in GF WIRE.png.
 */
export function buildYellowPartition(scene, parent) {
  const woodH  = 1.20;
  const glassH = 0.30;
  const z      = BD_MAX - 4.8;         // 24.21  (4.8 m from north wall)
  const xStart = X_W_MID;             // -11.33
  const xEnd   = V1X;                 //   7.57
  const midX   = (xStart + xEnd) / 2; //  -1.88
  const thick  = 0.10;

  const doorW  = 1.0;                 // 1 m gap at centre
  const gapX1  = midX - doorW / 2;   //  -2.38
  const gapX2  = midX + doorW / 2;   //  -1.38

  const leftLen   = gapX1 - xStart;  //   8.95 m
  const rightLen  = xEnd  - gapX2;   //   8.95 m
  const leftMidX  = xStart + leftLen  / 2;
  const rightMidX = gapX2  + rightLen / 2;

  const woodMat = new BABYLON.StandardMaterial('mat_yp_wood', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  woodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  woodMat.specularPower = 16;

  const glassMat = new BABYLON.StandardMaterial('mat_yp_glass', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.alpha           = 0.25;
  glassMat.backFaceCulling = false;

  const mkWood = (name, w, cx) => {
    const m = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: woodH, depth: thick }, scene);
    m.parent = parent;
    m.position = new BABYLON.Vector3(cx, woodH / 2, z);
    m.material = woodMat;
    m.checkCollisions = true;
  };
  const mkGlass = (name, w, cx) => {
    const m = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: glassH, depth: thick }, scene);
    m.parent = parent;
    m.position = new BABYLON.Vector3(cx, woodH + glassH / 2, z);
    m.material = glassMat;
    m.checkCollisions = true;
  };

  mkWood ('yp_wood_l',  leftLen,  leftMidX);
  mkWood ('yp_wood_r',  rightLen, rightMidX);
  mkGlass('yp_glass_l', leftLen,  leftMidX);
  mkGlass('yp_glass_r', rightLen, rightMidX);
}
