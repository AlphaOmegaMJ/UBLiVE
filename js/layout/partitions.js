/**
 * partitions.js — Glass partition wall, glass entry doors, and generic interior wall builder.
 */

import {
  BW, CH, FLOOR_HEIGHT,
  Z_PART_S, Z_N_WALL, Z_NWR_S,
  WEST_DOOR_Z, WEST_DOOR_W,
  BD_MAX, X_W_MID, V1X,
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

  const ewStart    = X_W_MID;
  const ewLen      = 11.8;
  const ewEnd      = ewStart + ewLen;
  const ewZ        = 9.0;
  const ewMullion  = 1.2;
  const ewDoorW    = 3.0;
  const doorStartX = -4.5;                      // Grand open entrance in central hallway
  const doorEndX   = doorStartX + ewDoorW;       // -1.5  east jamb (3.0 m wide entrance)
  const doorMidX   = (doorStartX + doorEndX) / 2;
  const ewDoorH    = 2.5;
  const ewLintelH  = CH - ewDoorH;               //  0.7 m
  const fwSt       = 0.06;
  const ewLeafW    = ewDoorW / 2;                //  1.5 m per leaf

  // Internet room solid wall
  const solidPart = BABYLON.MeshBuilder.CreateBox('gp_iroom_wall',
    { width: 0.22, height: CH, depth: INTERNET_ROOM_DEPTH }, scene);
  solidPart.parent   = parent;
  solidPart.position = new BABYLON.Vector3(px, CH / 2, Z_PART_S + INTERNET_ROOM_DEPTH / 2);
  solidPart.material = mkMat(scene, C.wall, 'gp_iroom');
  solidPart.checkCollisions = true;

  // Materials for door hardware
  const glassMat = new BABYLON.StandardMaterial('mat_glass_partition', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.specularColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
  glassMat.alpha           = 0.12;
  glassMat.backFaceCulling = false;

  const woodMat = new BABYLON.StandardMaterial('mat_wood_partition_frame', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  woodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  woodMat.specularPower = 16;

  const steelMat = new BABYLON.StandardMaterial('mat_ew_steel', scene);
  steelMat.diffuseColor  = new BABYLON.Color3(0.75, 0.75, 0.78);
  steelMat.specularColor = new BABYLON.Color3(0.95, 0.95, 0.95);
  steelMat.specularPower = 64;

  // Vertical glass panels (1 m mullion spacing)
  buildGlassPanel(scene, parent, 'gp_south', px, southEdge, px, ewZ);
  buildGlassPanel(scene, parent, 'gp_north', px, northEdge, px, Z_NWR_S);
  vWall(scene, parent, 'gp_north_solid', px, Z_NWR_S, Z_N_WALL, mkMat(scene, C.wall, 'gp_north_solid'));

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
    l.position      = new BABYLON.Vector3(px + halfW / 2, doorH / 2, cz);
    l.material      = glassMat;
    l.checkCollisions = false;
  };
  mkLeaf('glass_door_partition_north', northEdge);
  mkLeaf('glass_door_partition_south', southEdge);

  // EW glass wall — west and east sections either side of door
  buildGlassPanel(scene, parent, 'gp_ew_west', ewStart, ewZ, doorStartX, ewZ);
  buildGlassPanel(scene, parent, 'gp_ew_east', doorEndX, ewZ, ewEnd, ewZ);

  const mkSt = (stName, w, h, d, cx, cy, cz) => {
    const b = BABYLON.MeshBuilder.CreateBox(stName, { width: w, height: h, depth: d }, scene);
    b.parent   = parent;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = steelMat;
    b.checkCollisions = true;
    return b;
  };

  // Steel jambs (full height) and header at door height
  mkSt('gp_ew_jamb_w', fwSt, CH,       fwSt, doorStartX, CH / 2,    ewZ);
  mkSt('gp_ew_jamb_e', fwSt, CH,       fwSt, doorEndX,   CH / 2,    ewZ);
  mkSt('gp_ew_hdr',    ewDoorW + fwSt * 2, fwSt, fwSt, doorMidX, ewDoorH, ewZ);

  // Lintel glass above door opening
  const ewLint = BABYLON.MeshBuilder.CreateBox('gp_ew_lintel',
    { width: ewDoorW, height: ewLintelH, depth: pThick }, scene);
  ewLint.parent   = parent;
  ewLint.position = new BABYLON.Vector3(doorMidX, ewDoorH + ewLintelH / 2, ewZ);
  ewLint.material = glassMat;
  ewLint.checkCollisions = false;

  // Steel top rail over lintel
  mkSt('gp_ew_lint_top', ewDoorW, fwSt, fwSt, doorMidX, CH - fwSt / 2, ewZ);

  // Door leaves shown open — swung northward (+Z)
  const leafOpenZ = ewZ + ewLeafW / 2;

  const mkDoorLeaf = (leafName, pfx, hx) => {
    const g = BABYLON.MeshBuilder.CreateBox(leafName,
      { width: pThick, height: ewDoorH - fwSt * 2, depth: ewLeafW }, scene);
    g.parent   = parent;
    g.position = new BABYLON.Vector3(hx, ewDoorH / 2, leafOpenZ);
    g.material = glassMat;
    g.checkCollisions = false;

    // Steel stiles and rails on each leaf — checkCollisions = false so player walks through freely!
    mkSt(pfx + '_sh', fwSt, ewDoorH, fwSt, hx, ewDoorH / 2, ewZ + fwSt / 2).checkCollisions = false;
    mkSt(pfx + '_sf', fwSt, ewDoorH, fwSt, hx, ewDoorH / 2, ewZ + ewLeafW - fwSt / 2).checkCollisions = false;
    mkSt(pfx + '_rt', fwSt, fwSt, ewLeafW, hx, ewDoorH - fwSt / 2, leafOpenZ).checkCollisions = false;
    mkSt(pfx + '_rb', fwSt, fwSt, ewLeafW, hx, fwSt / 2,           leafOpenZ).checkCollisions = false;
  };

  mkDoorLeaf('gp_ew_leaf_w', 'gp_ew_wl', doorStartX);
  mkDoorLeaf('gp_ew_leaf_e', 'gp_ew_el', doorEndX);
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
