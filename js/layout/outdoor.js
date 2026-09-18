/**
 * outdoor.js — Outdoor courtyard ground plane, campus pavement,
 * adjacent university wing, and perimeter boundary colliders west of the library.
 */

import { BW, WD, CH, FLOOR_HEIGHT, BD_MAX, WEST_DOOR_Z } from './anchors.js';
import { mkMat } from './walls.js';

export function buildOutdoorArea(scene) {
  const OUT_D = 18.0; // 18m deep courtyard for comfortable wide-angle viewing
  const OUT_W = WD + 6.0; // 29.86m span
  const thick = 0.4;
  const cx    = -(BW / 2 + OUT_D / 2);
  const cz    = WEST_DOOR_Z;

  // 1. Campus Paved Courtyard Ground
  const ground = BABYLON.MeshBuilder.CreateGround(
    'outdoor_ground', { width: OUT_D, height: OUT_W }, scene);
  ground.position        = new BABYLON.Vector3(cx, 0, cz);

  // Concrete pavement material
  const pavementMat = new BABYLON.StandardMaterial('mat_courtyard_pavement', scene);
  pavementMat.diffuseColor  = new BABYLON.Color3(0.72, 0.70, 0.66); // Warm asphalt / concrete
  pavementMat.specularColor = new BABYLON.Color3(0.12, 0.12, 0.12);
  ground.material           = pavementMat;
  ground.checkCollisions    = true;
  ground.receiveShadows     = true;

  // 2. Adjacent Campus Building Wing (Left / South Side of Courtyard, as seen in photo)
  const leftWingRoot = new BABYLON.TransformNode('adjacent_south_wing', scene);
  const wingZ = cz - OUT_W / 2 + 1.2;

  // 3-story concrete classroom facade
  const wingH = 11.0;
  const wingMat = new BABYLON.StandardMaterial('adjacent_wing_mat', scene);
  wingMat.diffuseColor = new BABYLON.Color3(0.74, 0.50, 0.36); // Matching warm campus terracotta tone

  const wingWall = BABYLON.MeshBuilder.CreateBox('wing_wall', {
    width: OUT_D,
    height: wingH,
    depth: 4.0,
  }, scene);
  wingWall.parent = leftWingRoot;
  wingWall.position = new BABYLON.Vector3(cx, wingH / 2, wingZ - 2.0);
  wingWall.material = wingMat;
  wingWall.checkCollisions = true;

  // Horizontal floor slabs & white balcony railings
  const railingMat = new BABYLON.StandardMaterial('wing_rail_mat', scene);
  railingMat.diffuseColor = new BABYLON.Color3(0.92, 0.90, 0.85);

  [3.6, 7.2, 10.8].forEach((fy, idx) => {
    const slab = BABYLON.MeshBuilder.CreateBox(`wing_slab_${idx}`, {
      width: OUT_D + 0.4,
      height: 0.28,
      depth: 1.2,
    }, scene);
    slab.parent = leftWingRoot;
    slab.position = new BABYLON.Vector3(cx, fy, wingZ + 0.4);
    slab.material = railingMat;
    slab.checkCollisions = true;

    // Window band beneath slab
    if (idx < 2) {
      const winBand = BABYLON.MeshBuilder.CreateBox(`wing_win_${idx}`, {
        width: OUT_D - 2.0,
        height: 1.6,
        depth: 0.1,
      }, scene);
      winBand.parent = leftWingRoot;
      winBand.position = new BABYLON.Vector3(cx, fy + 1.2, wingZ - 0.05);
      const wMat = new BABYLON.StandardMaterial(`wing_win_mat_${idx}`, scene);
      wMat.diffuseColor = new BABYLON.Color3(0.12, 0.16, 0.22);
      winBand.material = wMat;
    }
  });

  // 3. Invisible Boundary Colliders around Courtyard Perimeter
  const bound = (name, w, h, d, pos) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.position        = pos;
    b.isVisible       = false;
    b.checkCollisions = true;
  };
  bound('ob_north', OUT_D, CH * 3, thick, new BABYLON.Vector3(cx, (CH * 3) / 2, cz + OUT_W / 2 + thick / 2));
  bound('ob_south', OUT_D, CH * 3, thick, new BABYLON.Vector3(cx, (CH * 3) / 2, cz - OUT_W / 2 - thick / 2));
  bound('ob_far',   thick, CH * 3, OUT_W + thick * 2,
    new BABYLON.Vector3(-(BW / 2 + OUT_D + thick / 2), (CH * 3) / 2, cz));

  return ground;
}
