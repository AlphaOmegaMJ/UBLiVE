/**
 * staircase.js — 8-step staircase with floor-change trigger zones.
 */

import { CH } from './anchors.js';
import { C, mkMat } from './walls.js';

export function buildStaircase(scene, gfNode, sfNode, x, zBase) {
  const stairMat  = mkMat(scene, C.stair, 'stair');
  const stepCount = 8;

  for (let i = 0; i < stepCount; i++) {
    const step = BABYLON.MeshBuilder.CreateBox('stairStep_' + i, { width: 2.4, height: 0.18, depth: 0.32 }, scene);
    step.parent   = gfNode;
    step.position = new BABYLON.Vector3(x, i * 0.18 + 0.09, zBase - i * 0.32);
    step.material = stairMat;
    step.checkCollisions = true;
    step.isVisible = false;
  }

  const markerUp = BABYLON.MeshBuilder.CreateDisc('markerUp', { radius: 0.9, tessellation: 32 }, scene);
  markerUp.parent     = gfNode;
  markerUp.position   = new BABYLON.Vector3(x, 0.02, zBase + 1.0);
  markerUp.rotation.x = Math.PI / 2;
  markerUp.material   = mkMat(scene, C.marker, 'marker_up');
  markerUp.isVisible  = false;

  const stairTriggerUp = BABYLON.MeshBuilder.CreateBox('stairTriggerUp', { width: 2.6, height: 2.8, depth: 3.6 }, scene);
  stairTriggerUp.parent          = gfNode;
  stairTriggerUp.position        = new BABYLON.Vector3(x, 1.4, zBase);
  stairTriggerUp.isVisible       = false;
  stairTriggerUp.checkCollisions = false;

  const markerDown = BABYLON.MeshBuilder.CreateDisc('markerDown', { radius: 0.9, tessellation: 32 }, scene);
  markerDown.parent     = sfNode;
  markerDown.position   = new BABYLON.Vector3(x, 0.02, zBase + 1.0);
  markerDown.rotation.x = Math.PI / 2;
  markerDown.material   = mkMat(scene, C.marker, 'marker_down');
  markerDown.isVisible  = false;

  const stairTriggerDown = BABYLON.MeshBuilder.CreateBox('stairTriggerDown', { width: 2.6, height: 2.8, depth: 3.6 }, scene);
  stairTriggerDown.parent          = sfNode;
  stairTriggerDown.position        = new BABYLON.Vector3(x, 1.4, zBase);
  stairTriggerDown.isVisible       = false;
  stairTriggerDown.checkCollisions = false;

  return { stairTriggerUp, stairTriggerDown };
}
