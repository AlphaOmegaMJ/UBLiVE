/**
 * outdoor.js — Outdoor ground plane and invisible boundary walls west of the building.
 */

import { BW, WD, CH, WEST_DOOR_Z } from './anchors.js';
import { mkMat } from './walls.js';

export function buildOutdoorArea(scene) {
  const OUT_D = 8;
  const OUT_W = WD + 4;
  const thick = 0.4;
  const cx    = -(BW / 2 + OUT_D / 2);
  const cz    =   WEST_DOOR_Z;

  const ground = BABYLON.MeshBuilder.CreateGround(
    'outdoor_ground', { width: OUT_D, height: OUT_W }, scene);
  ground.position       = new BABYLON.Vector3(cx, 0, cz);
  ground.material       = mkMat(scene, new BABYLON.Color3(0.52, 0.57, 0.44), 'outdoor');
  ground.checkCollisions = true;
  ground.receiveShadows  = true;

  const bound = (name, w, h, d, pos) => {
    const b = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    b.position        = pos;
    b.isVisible       = false;
    b.checkCollisions = true;
  };
  bound('ob_north', OUT_D, CH, thick, new BABYLON.Vector3(cx, CH / 2, cz - OUT_W / 2 - thick / 2));
  bound('ob_south', OUT_D, CH, thick, new BABYLON.Vector3(cx, CH / 2, cz + OUT_W / 2 + thick / 2));
  bound('ob_far',   thick, CH, OUT_W + thick * 2,
    new BABYLON.Vector3(-(BW / 2 + OUT_D + thick / 2), CH / 2, cz));

  return ground;
}
