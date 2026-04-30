/**
 * partitions.js — Glass partition wall, glass entry doors, and generic interior wall builder.
 */

import {
  BW, CH, FLOOR_HEIGHT,
  Z_PART_S, Z_N_WALL,
  WEST_DOOR_Z, WEST_DOOR_W,
  BD_MAX, X_W_MID, V1X,
  INTERNET_ROOM_DEPTH,
} from './anchors.js';
import { C, mkMat, createWall } from './walls.js';

export function buildGlassPartition(scene, parent) {
  const glassMat = new BABYLON.StandardMaterial('mat_glass_partition', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.specularColor   = new BABYLON.Color3(0.9, 0.9, 0.9);
  glassMat.alpha           = 0.12;
  glassMat.backFaceCulling = false;

  const woodMat = new BABYLON.StandardMaterial('mat_wood_partition_frame', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  woodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  woodMat.specularPower = 16;

  const px     = X_W_MID;   // -11.33 — partition X
  const pThick = 0.08;
  const postW  = 0.10;
  const postD  = 0.10;
  const railH  = 0.08;

  const doorCenterZ = BD_MAX - 10;              // 19.01
  const doorW       = 2.0;
  const doorH       = 2.5;
  const northEdge   = doorCenterZ + doorW / 2;  // 20.01
  const southEdge   = doorCenterZ - doorW / 2;  // 18.01

  const mkGlass = (name, depth, centerZ) => {
    const m = BABYLON.MeshBuilder.CreateBox(name, { width: pThick, height: CH, depth }, scene);
    m.parent   = parent;
    m.position = new BABYLON.Vector3(px, CH / 2, centerZ);
    m.material = glassMat;
    m.checkCollisions = true;
    return m;
  };

  // North glass panel
  const northLen = Z_N_WALL - northEdge;
  mkGlass('glass_partition_north', northLen, northEdge + northLen / 2);

  // Internet room solid wall — south 5.5 m of partition
  const iRoomEnd = Z_PART_S + INTERNET_ROOM_DEPTH;  // 10.65
  const solidPart = BABYLON.MeshBuilder.CreateBox('gp_iroom_wall',
    { width: 0.22, height: CH, depth: INTERNET_ROOM_DEPTH }, scene);
  solidPart.parent   = parent;
  solidPart.position = new BABYLON.Vector3(px, CH / 2, Z_PART_S + INTERNET_ROOM_DEPTH / 2);
  solidPart.material = mkMat(scene, C.wall, 'gp_iroom');
  solidPart.checkCollisions = true;

  // ── East-west glass wall (11.8 m, bays 3–4 = double door) ──────────────────
  const ewStart = X_W_MID;           //  -11.33  solid wall junction
  const ewLen   = 11.8;
  const ewEnd   = ewStart + ewLen;   //    0.47
  const ewZ     = iRoomEnd;          //   10.65
  const bayW    = 1.5;

  // Door spans the 3rd and 4th bay (offset 3.0–6.0 m from ewStart)
  const doorStartX = ewStart + 2 * bayW;          //  -8.33
  const doorEndX   = ewStart + 4 * bayW;          //  -5.33
  const doorMidX   = (doorStartX + doorEndX) / 2; //  -6.83
  const ewDoorW    = 3.0;
  const ewDoorH    = 2.5;
  const ewLintelH  = CH - ewDoorH;                //   0.7 m
  const fw         = 0.06;
  const ewLeafW    = ewDoorW / 2;                 //   1.5 m per leaf

  const steelMat = new BABYLON.StandardMaterial('mat_ew_steel', scene);
  steelMat.diffuseColor  = new BABYLON.Color3(0.75, 0.75, 0.78);
  steelMat.specularColor = new BABYLON.Color3(0.95, 0.95, 0.95);
  steelMat.specularPower = 64;

  const mkEwGlass = (name, w, cx) => {
    const g = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: CH, depth: pThick }, scene);
    g.parent = parent;
    g.position = new BABYLON.Vector3(cx, CH / 2, ewZ);
    g.material = glassMat;
    g.checkCollisions = true;
  };
  const mkEwPost = (name, x) => {
    const b = BABYLON.MeshBuilder.CreateCylinder(name, { diameter: postW, height: CH, tessellation: 8 }, scene);
    b.parent = parent;
    b.position = new BABYLON.Vector3(x, CH / 2, ewZ);
    b.material = woodMat;
    b.checkCollisions = true;
  };
  const mkEwRail = (name, w, cx, y) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: railH, depth: postW }, scene);
    b.parent = parent;
    b.position = new BABYLON.Vector3(cx, y, ewZ);
    b.material = woodMat;
    b.checkCollisions = false;
  };
  const mkSt = (name, w, h, d, cx, cy, cz) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.parent = parent;
    b.position = new BABYLON.Vector3(cx, cy, cz);
    b.material = steelMat;
    b.checkCollisions = true;
    return b;
  };

  // Glass bays 1–2 (west of door)
  mkEwGlass('gp_ew_g0', bayW, ewStart + bayW * 0.5);
  mkEwGlass('gp_ew_g1', bayW, ewStart + bayW * 1.5);
  mkEwPost('gp_ew_p0', ewStart);
  mkEwPost('gp_ew_p1', ewStart + bayW);
  const preLen  = doorStartX - ewStart;
  mkEwRail('gp_ew_rt_pre', preLen, ewStart + preLen / 2, CH - railH / 2);
  mkEwRail('gp_ew_rb_pre', preLen, ewStart + preLen / 2, railH / 2);

  // Glass bays 5–8 (east of door)
  const b7end = doorEndX + 3 * bayW;
  mkEwGlass('gp_ew_g4', bayW, doorEndX + bayW * 0.5);
  mkEwGlass('gp_ew_g5', bayW, doorEndX + bayW * 1.5);
  mkEwGlass('gp_ew_g6', bayW, doorEndX + bayW * 2.5);
  const lastW = ewEnd - b7end;
  mkEwGlass('gp_ew_g7', lastW, b7end + lastW / 2);
  mkEwPost('gp_ew_p4', doorEndX + bayW);
  mkEwPost('gp_ew_p5', doorEndX + 2 * bayW);
  mkEwPost('gp_ew_p6', b7end);
  mkEwPost('gp_ew_p7', ewEnd);
  const postSecLen  = ewEnd - doorEndX;
  mkEwRail('gp_ew_rt_post', postSecLen, doorEndX + postSecLen / 2, CH - railH / 2);
  mkEwRail('gp_ew_rb_post', postSecLen, doorEndX + postSecLen / 2, railH / 2);

  // ── Double glass door with stainless frame (bays 3–4) ────────────────────
  // Glass lintel above door (doorH → CH)
  const ewLint = BABYLON.MeshBuilder.CreateBox('gp_ew_lintel',
    { width: ewDoorW, height: ewLintelH, depth: pThick }, scene);
  ewLint.parent   = parent;
  ewLint.position = new BABYLON.Vector3(doorMidX, ewDoorH + ewLintelH / 2, ewZ);
  ewLint.material = glassMat;
  ewLint.checkCollisions = true;

  // Stainless jambs (full CH height) and header at door height
  mkSt('gp_ew_jamb_w', fw, CH, fw, doorStartX, CH / 2, ewZ);
  mkSt('gp_ew_jamb_e', fw, CH, fw, doorEndX,   CH / 2, ewZ);
  mkSt('gp_ew_hdr',    ewDoorW + fw * 2, fw, fw, doorMidX, ewDoorH, ewZ);
  mkEwRail('gp_ew_rt_lint', ewDoorW, doorMidX, CH - railH / 2);

  // Two leaves shown open — swung northward (+Z from wall face)
  const leafOpenZ = ewZ + ewLeafW / 2;  // 10.65 + 0.75 = 11.40

  const mkDoorLeaf = (glassName, pfx, hx) => {
    const g = BABYLON.MeshBuilder.CreateBox(glassName,
      { width: pThick, height: ewDoorH - fw * 2, depth: ewLeafW }, scene);
    g.parent   = parent;
    g.position = new BABYLON.Vector3(hx, ewDoorH / 2, leafOpenZ);
    g.material = glassMat;
    g.checkCollisions = false;

    // Stainless stiles at hinge-end and free-end z
    mkSt(`${pfx}_sh`, fw, ewDoorH, fw, hx, ewDoorH / 2, ewZ + fw / 2);
    mkSt(`${pfx}_sf`, fw, ewDoorH, fw, hx, ewDoorH / 2, ewZ + ewLeafW - fw / 2);
    // Stainless rails top and bottom
    mkSt(`${pfx}_rt`, fw, fw, ewLeafW, hx, ewDoorH - fw / 2, leafOpenZ).checkCollisions = false;
    mkSt(`${pfx}_rb`, fw, fw, ewLeafW, hx, fw / 2,           leafOpenZ).checkCollisions = false;
  };

  mkDoorLeaf('gp_ew_leaf_w', 'gp_ew_w', doorStartX);  // west leaf, hinged at -8.33
  mkDoorLeaf('gp_ew_leaf_e', 'gp_ew_e', doorEndX);    // east leaf, hinged at -5.33

  // South glass panel: iRoomEnd → southEdge
  const southLen = southEdge - iRoomEnd;
  mkGlass('glass_partition_south', southLen, iRoomEnd + southLen / 2);

  // Lintel glass above door opening
  const lintelH = CH - doorH;
  const lintel = BABYLON.MeshBuilder.CreateBox('glass_partition_lintel',
    { width: pThick, height: lintelH, depth: doorW }, scene);
  lintel.parent   = parent;
  lintel.position = new BABYLON.Vector3(px, doorH + lintelH / 2, doorCenterZ);
  lintel.material = glassMat;
  lintel.checkCollisions = true;

  const mkPost = (name, z, h = CH, yBase = 0) => {
    const b = BABYLON.MeshBuilder.CreateCylinder(name, { diameter: postW, height: h, tessellation: 8 }, scene);
    b.parent   = parent;
    b.position = new BABYLON.Vector3(px, yBase + h / 2, z);
    b.material = woodMat;
    b.checkCollisions = true;
  };
  const mkRail = (name, length, centerZ, y) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: postW, height: railH, depth: length }, scene);
    b.parent   = parent;
    b.position = new BABYLON.Vector3(px, y, centerZ);
    b.material = woodMat;
    b.checkCollisions = false;
  };

  mkPost('wp_end_north',  Z_N_WALL);
  mkPost('wp_iroom_end',  iRoomEnd);
  mkPost('wp_jamb_south', southEdge);
  mkPost('wp_jamb_north', northEdge);
  mkRail('wp_door_header', doorW + postD * 2, doorCenterZ, doorH);

  for (let z = iRoomEnd + 1.5; z < southEdge; z += 1.5) {
    mkPost(`wp_mullion_s_${Math.round((z - iRoomEnd) * 10) / 10}`, z);
  }
  for (let z = northEdge + 1.5; z < Z_N_WALL; z += 1.5) {
    mkPost(`wp_mullion_n_${Math.round((z - northEdge) * 10) / 10}`, z);
  }

  mkRail('wp_top_south',  southLen, iRoomEnd + southLen / 2,   CH - railH / 2);
  mkRail('wp_bot_south',  southLen, iRoomEnd + southLen / 2,   railH / 2);
  mkRail('wp_top_north',  northLen, northEdge + northLen / 2,  CH - railH / 2);
  mkRail('wp_bot_north',  northLen, northEdge + northLen / 2,  railH / 2);
  mkRail('wp_top_lintel', doorW,    doorCenterZ,               CH - railH / 2);

  const halfW = doorW / 2;
  const mkLeaf = (name, cz) => {
    const l = BABYLON.MeshBuilder.CreateBox(name, { width: halfW, height: doorH, depth: pThick }, scene);
    l.parent        = parent;
    l.position      = new BABYLON.Vector3(px + halfW / 2, doorH / 2, cz);
    l.material      = glassMat;
    l.checkCollisions = true;
  };
  mkLeaf('glass_door_partition_north', northEdge);
  mkLeaf('glass_door_partition_south', southEdge);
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
 * width of the middle section (X_W_MID → V1X) at Z = 18.90.
 * Matches the yellow line in GF WIRE.png.
 */
export function buildYellowPartition(scene, parent) {
  const woodH  = 1.20;
  const glassH = 0.30;
  const z      = BD_MAX - 4.8;         // 24.21  (4.8 m from north wall)
  const xStart = X_W_MID;             // -11.33
  const xEnd   = V1X;                 //   7.57
  const len    = xEnd - xStart;       //  18.90 m
  const midX   = (xStart + xEnd) / 2;
  const thick  = 0.10;

  const woodMat = new BABYLON.StandardMaterial('mat_yp_wood', scene);
  woodMat.diffuseColor  = new BABYLON.Color3(0.55, 0.35, 0.18);
  woodMat.specularColor = new BABYLON.Color3(0.10, 0.08, 0.05);
  woodMat.specularPower = 16;

  const glassMat = new BABYLON.StandardMaterial('mat_yp_glass', scene);
  glassMat.diffuseColor    = new BABYLON.Color3(0.9, 0.95, 1.0);
  glassMat.alpha           = 0.25;
  glassMat.backFaceCulling = false;

  const wood = BABYLON.MeshBuilder.CreateBox('yp_wood',
    { width: len, height: woodH, depth: thick }, scene);
  wood.parent   = parent;
  wood.position = new BABYLON.Vector3(midX, woodH / 2, z);
  wood.material = woodMat;
  wood.checkCollisions = true;

  const glass = BABYLON.MeshBuilder.CreateBox('yp_glass',
    { width: len, height: glassH, depth: thick }, scene);
  glass.parent   = parent;
  glass.position = new BABYLON.Vector3(midX, woodH + glassH / 2, z);
  glass.material = glassMat;
  glass.checkCollisions = true;
}
