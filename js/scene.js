/**
 * scene.js — Minimal two-floor open world with robust boundaries
 */

const BW = 23.86;
const BD = 34.66;
const CH = 3.2;
const FLOOR_HEIGHT = 4.0;

const C = {
  floor: new BABYLON.Color3(0.78, 0.72, 0.62),
  ceiling: new BABYLON.Color3(0.92, 0.90, 0.86),
  wall: new BABYLON.Color3(0.80, 0.78, 0.70),
  stair: new BABYLON.Color3(0.62, 0.54, 0.44),
  marker: new BABYLON.Color3(0.14, 0.55, 0.82),
};

function mkMat(scene, color, name) {
  const mat = new BABYLON.StandardMaterial('mat_' + name, scene);
  mat.diffuseColor = color;
  mat.specularColor = BABYLON.Color3.Black();
  return mat;
}

export async function createScene(engine, canvas) {
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.52, 0.60, 0.72, 1);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP;
  scene.fogColor = new BABYLON.Color3(0.85, 0.82, 0.76);
  scene.fogDensity = 0.008;
  scene.gravity = new BABYLON.Vector3(0, -0.5, 0);
  scene.collisionsEnabled = true;

  const preview = new BABYLON.FreeCamera('previewCam', new BABYLON.Vector3(0, 1.7, 8), scene);
  preview.setTarget(new BABYLON.Vector3(0, 1.5, 15));
  preview.attachControl(canvas, true);
  scene.activeCamera = preview;

  buildLighting(scene);

  const groundFloor = new BABYLON.TransformNode('groundFloor', scene);
  buildFloorShell(scene, groundFloor, 'gf');
  buildInternalWalls(scene, groundFloor, 'gf');

  const secondFloor = new BABYLON.TransformNode('secondFloor', scene);
  secondFloor.position.y = FLOOR_HEIGHT;
  secondFloor.setEnabled(false);
  buildFloorShell(scene, secondFloor, 'sf');
  buildInternalWalls(scene, secondFloor, 'sf');

  const { stairTriggerUp, stairTriggerDown } = buildStaircase(scene, groundFloor, secondFloor);

  scene._groundFloor = groundFloor;
  scene._secondFloor = secondFloor;
  scene._onFloor = 0;

  return { scene, stairTriggerUp, stairTriggerDown };
}

function buildLighting(scene) {
  const hemi = new BABYLON.HemisphericLight('hemi', new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity = 0.7;
  hemi.diffuse = new BABYLON.Color3(0.96, 0.92, 0.88);
  hemi.groundColor = new BABYLON.Color3(0.45, 0.42, 0.38);

  const sun = new BABYLON.DirectionalLight('sun', new BABYLON.Vector3(0.2, -1, 0.3), scene);
  sun.position = new BABYLON.Vector3(0, 14, 0);
  sun.intensity = 0.55;
}

function buildFloorShell(scene, parent, suffix) {
  const floor = BABYLON.MeshBuilder.CreateGround('floor_' + suffix, { width: BW, height: BD }, scene);
  floor.parent = parent;
  floor.position = new BABYLON.Vector3(0, 0, BD / 2);
  floor.material = mkMat(scene, C.floor, 'floor_' + suffix);
  floor.checkCollisions = true;
  floor.receiveShadows = true;

  const ceiling = BABYLON.MeshBuilder.CreateGround('ceiling_' + suffix, { width: BW, height: BD }, scene);
  ceiling.parent = parent;
  ceiling.position = new BABYLON.Vector3(0, CH, BD / 2);
  ceiling.rotation.x = Math.PI;
  ceiling.material = mkMat(scene, C.ceiling, 'ceiling_' + suffix);

  const wallMaterial = mkMat(scene, C.wall, 'wall_' + suffix);
  const thick = 0.40;

  createWall(scene, parent, 'north_' + suffix, BW, CH, thick, new BABYLON.Vector3(0, CH / 2, -thick / 2), wallMaterial);
  createWall(scene, parent, 'south_' + suffix, BW, CH, thick, new BABYLON.Vector3(0, CH / 2, BD + thick / 2), wallMaterial);
  createWall(scene, parent, 'west_' + suffix, thick, CH, BD, new BABYLON.Vector3(-BW / 2 - thick / 2, CH / 2, BD / 2), wallMaterial);
  createWall(scene, parent, 'east_' + suffix, thick, CH, BD, new BABYLON.Vector3(BW / 2 + thick / 2, CH / 2, BD / 2), wallMaterial);
}

function createWall(scene, parent, name, width, height, depth, position, material) {
  const wall = BABYLON.MeshBuilder.CreateBox(name, { width, height, depth }, scene);
  wall.parent = parent;
  wall.position = position;
  wall.material = material;
  wall.checkCollisions = true;
  wall.receiveShadows = true;
}

function buildInternalWalls(scene, parent, suffix) {
  const wallMaterial = mkMat(scene, C.wall, 'internal_wall_' + suffix);
  const thick = 0.20; // Thinner internal walls
  const doorWidth = 2.0; // Width of door openings

  // Front zone divider (separates front zone from central core) with door
  const frontDividerZ = 10;
  const frontWallLength = BW;
  const leftWallWidth = (frontWallLength - doorWidth) / 2;
  // Left part of front wall
  createWall(scene, parent, 'front_divider_left_' + suffix, leftWallWidth, CH, thick, new BABYLON.Vector3(-leftWallWidth/2 - doorWidth/2, CH / 2, frontDividerZ), wallMaterial);
  // Right part of front wall
  createWall(scene, parent, 'front_divider_right_' + suffix, leftWallWidth, CH, thick, new BABYLON.Vector3(leftWallWidth/2 + doorWidth/2, CH / 2, frontDividerZ), wallMaterial);

  // Left wing divider with door
  const leftDividerX = -5;
  const leftWallDepth = frontDividerZ - (-BD / 2);
  const leftDoorPos = (frontDividerZ + (-BD / 2)) / 2;
  const upperWallDepth = leftWallDepth - doorWidth;
  // Upper part
  createWall(scene, parent, 'left_divider_upper_' + suffix, thick, CH, upperWallDepth / 2 + doorWidth / 2, new BABYLON.Vector3(leftDividerX, CH / 2, leftDoorPos + upperWallDepth / 4 + doorWidth / 4), wallMaterial);
  // Lower part
  createWall(scene, parent, 'left_divider_lower_' + suffix, thick, CH, upperWallDepth / 2 + doorWidth / 2, new BABYLON.Vector3(leftDividerX, CH / 2, leftDoorPos - upperWallDepth / 4 - doorWidth / 4), wallMaterial);

  // Right wing divider with door
  const rightDividerX = 5;
  // Upper part
  createWall(scene, parent, 'right_divider_upper_' + suffix, thick, CH, upperWallDepth / 2 + doorWidth / 2, new BABYLON.Vector3(rightDividerX, CH / 2, leftDoorPos + upperWallDepth / 4 + doorWidth / 4), wallMaterial);
  // Lower part
  createWall(scene, parent, 'right_divider_lower_' + suffix, thick, CH, upperWallDepth / 2 + doorWidth / 2, new BABYLON.Vector3(rightDividerX, CH / 2, leftDoorPos - upperWallDepth / 4 - doorWidth / 4), wallMaterial);

  // Staff facilities partition with door
  const staffWallX = -10;
  const staffWallZ = -5;
  const staffWallLength = 3;
  const staffLeftWidth = (staffWallLength - doorWidth) / 2;
  createWall(scene, parent, 'staff_wall_left_' + suffix, staffLeftWidth, CH, thick, new BABYLON.Vector3(staffWallX - staffLeftWidth/2 - doorWidth/2, CH / 2, staffWallZ), wallMaterial);
  createWall(scene, parent, 'staff_wall_right_' + suffix, staffLeftWidth, CH, thick, new BABYLON.Vector3(staffWallX + staffLeftWidth/2 + doorWidth/2, CH / 2, staffWallZ), wallMaterial);
}

function buildStaircase(scene, gfNode, sfNode) {
  const stairMat = mkMat(scene, C.stair, 'stair');
  const x = BW / 2 - 3.5;
  const zBase = 3.0;
  const stepCount = 8;

  for (let i = 0; i < stepCount; i++) {
    const step = BABYLON.MeshBuilder.CreateBox('stairStep_' + i, { width: 2.4, height: 0.18, depth: 0.32 }, scene);
    step.parent = gfNode;
    step.position = new BABYLON.Vector3(x, i * 0.18 + 0.09, zBase - i * 0.32);
    step.material = stairMat;
    step.checkCollisions = true;
  }

  const markerUp = BABYLON.MeshBuilder.CreateDisc('markerUp', { radius: 0.9, tessellation: 32 }, scene);
  markerUp.parent = gfNode;
  markerUp.position = new BABYLON.Vector3(x, 0.02, zBase + 1.0);
  markerUp.rotation.x = Math.PI / 2;
  markerUp.material = mkMat(scene, C.marker, 'marker_up');

  const stairTriggerUp = BABYLON.MeshBuilder.CreateBox('stairTriggerUp', { width: 2.6, height: 2.8, depth: 3.6 }, scene);
  stairTriggerUp.parent = gfNode;
  stairTriggerUp.position = new BABYLON.Vector3(x, 1.4, zBase);
  stairTriggerUp.isVisible = false;
  stairTriggerUp.checkCollisions = false;

  const markerDown = BABYLON.MeshBuilder.CreateDisc('markerDown', { radius: 0.9, tessellation: 32 }, scene);
  markerDown.parent = sfNode;
  markerDown.position = new BABYLON.Vector3(x, 0.02, zBase + 1.0);
  markerDown.rotation.x = Math.PI / 2;
  markerDown.material = mkMat(scene, C.marker, 'marker_down');

  const stairTriggerDown = BABYLON.MeshBuilder.CreateBox('stairTriggerDown', { width: 2.6, height: 2.8, depth: 3.6 }, scene);
  stairTriggerDown.parent = sfNode;
  stairTriggerDown.position = new BABYLON.Vector3(x, 1.4, zBase);
  stairTriggerDown.isVisible = false;
  stairTriggerDown.checkCollisions = false;

  return { stairTriggerUp, stairTriggerDown };
}
