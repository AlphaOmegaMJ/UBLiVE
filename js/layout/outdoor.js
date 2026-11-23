/**
 * outdoor.js — Outdoor courtyard ground plane, campus pavement,
 * and perimeter boundary colliders west of the library.
 */

import { BW, CH } from './anchors.js';

export function buildOutdoorArea(scene) {
  const OUT_D = 18.0; // 18m deep courtyard for comfortable wide-angle viewing
  const thick = 0.4;
  const cx    = -(BW / 2 + OUT_D / 2);
  const zSouth = -4.50;                         // Encloses south outdoor study commons & garden
  const zNorth = 31.0;                          // Encloses north facade corner & garden
  const spanZ  = zNorth - zSouth;               // 35.50m total span
  const cz     = (zSouth + zNorth) / 2;         // 13.25m center

  // 1. Campus Paved Courtyard Ground
  const ground = BABYLON.MeshBuilder.CreateGround(
    'outdoor_ground', { width: OUT_D, height: spanZ }, scene);
  ground.position        = new BABYLON.Vector3(cx, 0, cz);

  // Concrete pavement material
  const pavementMat = new BABYLON.StandardMaterial('mat_courtyard_pavement', scene);
  pavementMat.diffuseColor  = new BABYLON.Color3(0.72, 0.70, 0.66); // Warm asphalt / concrete
  pavementMat.emissiveColor = new BABYLON.Color3(0.22, 0.21, 0.20);
  pavementMat.specularColor = new BABYLON.Color3(0.10, 0.10, 0.10);
  pavementMat.specularPower = 24;
  pavementMat.maxSimultaneousLights = 4;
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
