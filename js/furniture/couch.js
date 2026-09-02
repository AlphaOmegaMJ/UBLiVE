/**
 * couch.js — Modular 3D Couch and Lounge Furniture Builder
 * Builds high-quality couches, armchairs, and complete lounge sets (1 front + 2 sides + coffee table).
 */

export function buildCouch(scene, parent, position, rotationY = 0, options = {}) {
  const width = options.width || 2.0;      // Total width
  const depth = options.depth || 0.85;     // Total depth
  const height = options.height || 0.75;   // Total height
  const seatHeight = options.seatHeight || 0.40;
  const isArmchair = options.isArmchair || false;

  const couchRoot = new BABYLON.TransformNode('couchRoot_' + Math.random().toString(36).substr(2, 6), scene);
  couchRoot.parent = parent;
  couchRoot.position = position.clone ? position.clone() : new BABYLON.Vector3(position.x, position.y, position.z);
  couchRoot.rotation = new BABYLON.Vector3(0, rotationY, 0);

  // Materials
  const fabricMat = new BABYLON.StandardMaterial('mat_couch_fabric', scene);
  fabricMat.diffuseColor = options.fabricColor || new BABYLON.Color3(0.22, 0.28, 0.38); // Modern slate navy
  fabricMat.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);

  const cushionMat = new BABYLON.StandardMaterial('mat_couch_cushion', scene);
  cushionMat.diffuseColor = options.cushionColor || new BABYLON.Color3(0.26, 0.32, 0.42); // Slightly lighter cushion tone
  cushionMat.specularColor = new BABYLON.Color3(0.12, 0.12, 0.12);

  const legMat = new BABYLON.StandardMaterial('mat_couch_leg', scene);
  legMat.diffuseColor = new BABYLON.Color3(0.42, 0.26, 0.14); // Warm wood
  legMat.specularColor = new BABYLON.Color3(0.15, 0.15, 0.15);

  const armWidth = 0.16;
  const backDepth = 0.18;
  const legHeight = 0.12;
  const seatWidth = width - (armWidth * 2);
  const seatDepth = depth - backDepth;

  // 1. Base frame
  const base = BABYLON.MeshBuilder.CreateBox('couch_base', {
    width: width,
    height: 0.10,
    depth: depth
  }, scene);
  base.parent = couchRoot;
  base.material = fabricMat;
  base.position = new BABYLON.Vector3(0, legHeight + 0.05, 0);
  base.checkCollisions = true;

  // 2. Backrest
  const backrest = BABYLON.MeshBuilder.CreateBox('couch_back', {
    width: width,
    height: height - (legHeight + 0.10),
    depth: backDepth
  }, scene);
  backrest.parent = couchRoot;
  backrest.material = fabricMat;
  backrest.position = new BABYLON.Vector3(0, legHeight + 0.10 + (height - legHeight - 0.10) / 2, -(depth / 2 - backDepth / 2));
  backrest.checkCollisions = true;

  // 3. Armrests (Left & Right)
  const armHeight = 0.26;
  const leftArm = BABYLON.MeshBuilder.CreateBox('couch_arm_l', {
    width: armWidth,
    height: armHeight,
    depth: depth
  }, scene);
  leftArm.parent = couchRoot;
  leftArm.material = fabricMat;
  leftArm.position = new BABYLON.Vector3(-(width / 2 - armWidth / 2), legHeight + 0.10 + armHeight / 2, 0);
  leftArm.checkCollisions = true;

  const rightArm = BABYLON.MeshBuilder.CreateBox('couch_arm_r', {
    width: armWidth,
    height: armHeight,
    depth: depth
  }, scene);
  rightArm.parent = couchRoot;
  rightArm.material = fabricMat;
  rightArm.position = new BABYLON.Vector3((width / 2 - armWidth / 2), legHeight + 0.10 + armHeight / 2, 0);
  rightArm.checkCollisions = true;

  // 4. Seat Cushions
  const cushionCount = isArmchair ? 1 : Math.max(2, Math.round(seatWidth / 0.7));
  const singleCushionW = seatWidth / cushionCount;
  for (let i = 0; i < cushionCount; i++) {
    const cushion = BABYLON.MeshBuilder.CreateBox(`couch_cushion_${i}`, {
      width: singleCushionW - 0.02,
      height: 0.12,
      depth: seatDepth - 0.02
    }, scene);
    cushion.parent = couchRoot;
    cushion.material = cushionMat;
    const cX = -(seatWidth / 2) + singleCushionW * (i + 0.5);
    cushion.position = new BABYLON.Vector3(cX, legHeight + 0.10 + 0.06, backDepth / 2);
    cushion.checkCollisions = true;
  }

  // 5. Four Wooden Legs
  const legOffsets = [
    [-(width / 2 - 0.08), -(depth / 2 - 0.08)],
    [(width / 2 - 0.08), -(depth / 2 - 0.08)],
    [-(width / 2 - 0.08), (depth / 2 - 0.08)],
    [(width / 2 - 0.08), (depth / 2 - 0.08)],
  ];
  legOffsets.forEach(([lx, lz], idx) => {
    const leg = BABYLON.MeshBuilder.CreateCylinder(`couch_leg_${idx}`, {
      diameterTop: 0.06,
      diameterBottom: 0.04,
      height: legHeight,
      tessellation: 8
    }, scene);
    leg.parent = couchRoot;
    leg.material = legMat;
    leg.position = new BABYLON.Vector3(lx, legHeight / 2, lz);
    leg.checkCollisions = false;
  });

  return couchRoot;
}

/**
 * Builds a complete 3-piece lounge set:
 * - 1 Main Couch in front
 * - 2 Side Couches (Left & Right facing inward)
 * - 1 Center Coffee Table
 */
export function buildLoungeSet(scene, parent, centerPos, rotationY = 0) {
  const setRoot = new BABYLON.TransformNode('loungeSetRoot_' + Math.random().toString(36).substr(2, 6), scene);
  setRoot.parent = parent;
  setRoot.position = centerPos.clone ? centerPos.clone() : new BABYLON.Vector3(centerPos.x, centerPos.y, centerPos.z);
  setRoot.rotation = new BABYLON.Vector3(0, rotationY, 0);

  // 1. Front / Main 3-Seater Couch (proportioned cleanly)
  buildCouch(scene, setRoot, new BABYLON.Vector3(0, 0, 1.15), Math.PI, {
    width: 2.0,
    depth: 0.80,
    isArmchair: false
  });

  // 2. Left Side Couch / Armchair (facing east toward center)
  buildCouch(scene, setRoot, new BABYLON.Vector3(-1.35, 0, 0), Math.PI / 2, {
    width: 0.90,
    depth: 0.78,
    isArmchair: true
  });

  // 3. Right Side Couch / Armchair (facing west toward center)
  buildCouch(scene, setRoot, new BABYLON.Vector3(1.35, 0, 0), -Math.PI / 2, {
    width: 0.90,
    depth: 0.78,
    isArmchair: true
  });

  // 4. Center Modern Glass Coffee Table
  buildGlassTable(scene, setRoot, new BABYLON.Vector3(0, 0, 0), 0, {
    width: 1.15,
    depth: 0.65,
    height: 0.40
  });

  return setRoot;
}

/**
 * Builds a modern Glass Table with clear glass top and metal frame/legs.
 */
export function buildGlassTable(scene, parent, position, rotationY = 0, options = {}) {
  const width = options.width || 1.3;
  const depth = options.depth || 0.75;
  const height = options.height || 0.42;

  const tableRoot = new BABYLON.TransformNode('glassTableRoot_' + Math.random().toString(36).substr(2, 6), scene);
  tableRoot.parent = parent;
  tableRoot.position = position.clone ? position.clone() : new BABYLON.Vector3(position.x, position.y, position.z);
  tableRoot.rotation = new BABYLON.Vector3(0, rotationY, 0);

  // Materials
  const glassMat = new BABYLON.StandardMaterial('mat_table_glass', scene);
  glassMat.diffuseColor = new BABYLON.Color3(0.88, 0.94, 1.0);
  glassMat.specularColor = new BABYLON.Color3(1.0, 1.0, 1.0);
  glassMat.specularPower = 64;
  glassMat.alpha = 0.32;
  glassMat.backFaceCulling = false;

  const metalFrameMat = new BABYLON.StandardMaterial('mat_table_metal', scene);
  metalFrameMat.diffuseColor = new BABYLON.Color3(0.18, 0.18, 0.20); // Matte charcoal / steel
  metalFrameMat.specularColor = new BABYLON.Color3(0.6, 0.6, 0.6);
  metalFrameMat.specularPower = 32;

  const woodShelfMat = new BABYLON.StandardMaterial('mat_table_lower_shelf', scene);
  woodShelfMat.diffuseColor = new BABYLON.Color3(0.40, 0.26, 0.16); // Walnut lower shelf

  // 1. Transparent Glass Top Slab
  const glassTop = BABYLON.MeshBuilder.CreateBox('glass_table_top', {
    width: width,
    height: 0.025,
    depth: depth
  }, scene);
  glassTop.parent = tableRoot;
  glassTop.material = glassMat;
  glassTop.position = new BABYLON.Vector3(0, height - 0.0125, 0);
  glassTop.checkCollisions = true;

  // 2. Outer Metal Support Rim
  const frameThick = 0.03;
  const topFrame = BABYLON.MeshBuilder.CreateBox('glass_table_frame', {
    width: width + 0.02,
    height: 0.03,
    depth: depth + 0.02
  }, scene);
  topFrame.parent = tableRoot;
  topFrame.material = metalFrameMat;
  topFrame.position = new BABYLON.Vector3(0, height - 0.04, 0);
  topFrame.checkCollisions = true;

  // 3. Lower Magazine / Book Shelf
  const lowerShelf = BABYLON.MeshBuilder.CreateBox('glass_table_shelf', {
    width: width - 0.16,
    height: 0.02,
    depth: depth - 0.16
  }, scene);
  lowerShelf.parent = tableRoot;
  lowerShelf.material = woodShelfMat;
  lowerShelf.position = new BABYLON.Vector3(0, 0.15, 0);
  lowerShelf.checkCollisions = false;

  // 4. Four Metallic Legs
  const legOffsetX = (width / 2) - 0.05;
  const legOffsetZ = (depth / 2) - 0.05;
  const legPositions = [
    [-legOffsetX, -legOffsetZ],
    [legOffsetX, -legOffsetZ],
    [-legOffsetX, legOffsetZ],
    [legOffsetX, legOffsetZ],
  ];

  legPositions.forEach(([lx, lz], idx) => {
    const leg = BABYLON.MeshBuilder.CreateCylinder(`glass_leg_${idx}`, {
      diameter: 0.035,
      height: height - 0.025,
      tessellation: 12
    }, scene);
    leg.parent = tableRoot;
    leg.material = metalFrameMat;
    leg.position = new BABYLON.Vector3(lx, (height - 0.025) / 2, lz);
    leg.checkCollisions = false;
  });

  return tableRoot;
}
