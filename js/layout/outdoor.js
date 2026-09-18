/**
 * outdoor.js — Outdoor courtyard ground plane, campus pavement,
 * and perimeter boundary colliders west of the library.
 */

import { BW, WD, CH, WEST_DOOR_Z } from './anchors.js';

export function buildOutdoorArea(scene) {
  const OUT_D = 18.0; // 18m deep courtyard for comfortable wide-angle viewing
  const thick = 0.4;
  const cx    = -(BW / 2 + OUT_D / 2);
  const zSouth = WEST_DOOR_Z - (WD + 6.0) / 2; // 1.10m (south courtyard edge)
  const zNorth = 36.0;                          // 36.0m (enclosing northern outdoor study pavilion)
  const spanZ  = zNorth - zSouth;               // 34.90m total span
  const cz     = (zSouth + zNorth) / 2;         // 18.55m center

  // 1. Campus Paved Courtyard Ground
  const ground = BABYLON.MeshBuilder.CreateGround(
    'outdoor_ground', { width: OUT_D, height: spanZ }, scene);
  ground.position        = new BABYLON.Vector3(cx, 0, cz);

  // Concrete pavement material
  const pavementMat = new BABYLON.StandardMaterial('mat_courtyard_pavement', scene);
  pavementMat.diffuseColor  = new BABYLON.Color3(0.72, 0.70, 0.66); // Warm asphalt / concrete
  pavementMat.specularColor = new BABYLON.Color3(0.12, 0.12, 0.12);
  ground.material           = pavementMat;
  ground.checkCollisions    = true;
  ground.receiveShadows     = true;

  // 2. Invisible Boundary Colliders around Courtyard Perimeter
  const bound = (name, w, h, d, pos) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.position        = pos;
    b.isVisible       = false;
    b.checkCollisions = true;
  };
  bound('ob_north', OUT_D, CH * 3, thick, new BABYLON.Vector3(cx, (CH * 3) / 2, zNorth + thick / 2));
  bound('ob_south', OUT_D, CH * 3, thick, new BABYLON.Vector3(cx, (CH * 3) / 2, zSouth - thick / 2));
  bound('ob_far',   thick, CH * 3, spanZ + thick * 2,
    new BABYLON.Vector3(-(BW / 2 + OUT_D + thick / 2), (CH * 3) / 2, cz));

  return ground;
}
