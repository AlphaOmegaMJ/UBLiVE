/**
 * staircase.js — 8-step staircase with floor-change trigger zones.
 */

import { FLOOR_HEIGHT, Z_N_WALL, Z_PART_S } from './anchors.js';
import { C, mkMat } from './walls.js';

export function buildStaircase(scene, gfNode, sfNode, x, zBase) {
  const stairMat  = mkMat(scene, C.stair, 'stair');
  const stepCount = 8;

  for (let i = 0; i < stepCount; i++) {
    const step = BABYLON.MeshBuilder.CreateBox('stairStep_' + i, { width: 2.4, height: 0.18, depth: 0.32 }, scene);
    step.parent   = gfNode;
    step.position = new BABYLON.Vector3(x, i * 0.18 + 0.09, zBase - i * 0.32);
    step.material = stairMat;
    // Legacy hidden staircase kept non-colliding so invisible steps NEVER block the 1F Study Area / Technical Room corridor!
    step.checkCollisions = false;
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

export function buildLibraryStairs(scene, gfNode, sfNode) {
  const stairW  = 1.55;
  const xCenter = -11.33 - stairW / 2;  // east face flush with X_W_MID wall → -12.105

  const riserH    = 0.18;
  const going     = 0.28;
  const stepCount = 12;                 // 12 steps ascending southward
  const run       = stepCount * going;  // 3.36 m

  const stairMat = new BABYLON.StandardMaterial('mat_lib_stair_cream', scene);
  stairMat.diffuseColor  = new BABYLON.Color3(0.89, 0.83, 0.73); // Warm cream/beige steps (Video 00:06-00:07)
  stairMat.specularColor = new BABYLON.Color3(0.18, 0.16, 0.14);

  const nosingMat = new BABYLON.StandardMaterial('mat_lib_stair_nosing', scene);
  nosingMat.diffuseColor  = new BABYLON.Color3(0.10, 0.10, 0.11); // Black non-slip stair nosing strip
  nosingMat.specularColor = new BABYLON.Color3(0.20, 0.20, 0.20);

  const railWoodMat = new BABYLON.StandardMaterial('mat_lib_stair_wood', scene);
  railWoodMat.diffuseColor  = new BABYLON.Color3(0.36, 0.18, 0.09);
  railWoodMat.specularColor = new BABYLON.Color3(0.22, 0.14, 0.08);

  function mkStep(prefix, i, z, isSouth = false) {
    const stepH = (i + 1) * riserH;
    const step = BABYLON.MeshBuilder.CreateBox(`${prefix}_${i}`, {
      width: stairW, height: stepH, depth: going,
    }, scene);
    step.parent   = gfNode;
    step.position = new BABYLON.Vector3(xCenter, stepH / 2, z);
    step.material = stairMat;
    step.checkCollisions = true;

    // Black non-slip nosing strip on front edge of each step (Video 00:06-00:07)
    const nosingZ = isSouth ? (z + going / 2 - 0.018) : (z - going / 2 + 0.018);
    const nosing = BABYLON.MeshBuilder.CreateBox(`${prefix}_nosing_${i}`, {
      width: stairW - 0.02, height: 0.022, depth: 0.038,
    }, scene);
    nosing.parent   = gfNode;
    nosing.position = new BABYLON.Vector3(xCenter, stepH + 0.005, nosingZ);
    nosing.material = nosingMat;
    nosing.checkCollisions = false;
  }

  function mkTrigger(name, z, parent) {
    const t = BABYLON.MeshBuilder.CreateBox(name, {
      width: stairW + 0.2, height: 2.8, depth: 1.2,
    }, scene);
    t.parent          = parent;
    t.position        = new BABYLON.Vector3(xCenter, 1.4, z);
    t.isVisible       = false;
    t.checkCollisions = false;
    return t;
  }

  // ── North staircase (Video 2 00:04-00:05) ────────────────────────────────
  // Ascending northward from z=25.15 (just north of Depository & EXIT soffit beam)
  const nEntry = 25.15;
  const railX  = xCenter - stairW / 2 - 0.04; // West balustrade line (-12.92)
  for (let i = 0; i < stepCount; i++) {
    const nz = nEntry + i * going + going / 2;
    mkStep('libN', i, nz, false);

    // Stepped side stringer / balustrade wall & black iron balusters on West side of North stairs
    const stepTopY = (i + 1) * riserH;
    const stringer = BABYLON.MeshBuilder.CreateBox(`libN_str_${i}`, {
      width: 0.08, height: stepTopY + 0.18, depth: going + 0.01,
    }, scene);
    stringer.parent   = gfNode;
    stringer.position = new BABYLON.Vector3(railX, (stepTopY + 0.18) / 2, nz);
    stringer.material = stairMat;
    stringer.checkCollisions = true;

    const baluster = BABYLON.MeshBuilder.CreateBox(`libN_bal_${i}`, {
      width: 0.025, height: 0.72, depth: 0.025,
    }, scene);
    baluster.parent   = gfNode;
    baluster.position = new BABYLON.Vector3(railX, stepTopY + 0.44, nz);
    baluster.material = nosingMat;
    baluster.checkCollisions = false;
  }

  // Wooden newel post at foot of North stairs + sloped wooden handrail (Video 2 00:05)
  const nNewelPost = BABYLON.MeshBuilder.CreateBox('libN_newel_post', {
    width: 0.09, height: 1.02, depth: 0.09,
  }, scene);
  nNewelPost.parent   = gfNode;
  nNewelPost.position = new BABYLON.Vector3(railX, 0.51, nEntry + 0.04);
  nNewelPost.material = railWoodMat;
  nNewelPost.checkCollisions = true;

  const slopeLen = Math.hypot(run, stepCount * riserH);
  const slopeAng = Math.atan2(stepCount * riserH, run);
  const nHandrail = BABYLON.MeshBuilder.CreateBox('libN_handrail', {
    width: 0.07, height: 0.05, depth: slopeLen + 0.15,
  }, scene);
  nHandrail.parent     = gfNode;
  nHandrail.position   = new BABYLON.Vector3(railX, (stepCount * riserH) / 2 + 0.88, nEntry + run / 2);
  nHandrail.rotation.x = -slopeAng;
  nHandrail.material   = railWoodMat;
  nHandrail.checkCollisions = false;

  const nUp   = mkTrigger('libNTriggerUp',   nEntry - 0.5, gfNode);
  const nDown = mkTrigger('libNTriggerDown', Z_N_WALL - 0.55, sfNode);

  // ── South staircase (Video 1 00:06-00:07) ──────────────────────────────────
  // Ascending southward from z=8.85 (just south of the HANDLING COMPLAINTS easel)
  const sEntry = 8.85;
  for (let i = 0; i < stepCount; i++) {
    const sz = sEntry - i * going - going / 2;
    mkStep('libS', i, sz, true);

    // Stepped side stringer / balustrade wall & black iron balusters on West side of stairs
    const stepTopY = (i + 1) * riserH;
    const stringer = BABYLON.MeshBuilder.CreateBox(`libS_str_${i}`, {
      width: 0.08, height: stepTopY + 0.18, depth: going + 0.01,
    }, scene);
    stringer.parent   = gfNode;
    stringer.position = new BABYLON.Vector3(railX, (stepTopY + 0.18) / 2, sz);
    stringer.material = stairMat;
    stringer.checkCollisions = true;

    const baluster = BABYLON.MeshBuilder.CreateBox(`libS_bal_${i}`, {
      width: 0.025, height: 0.72, depth: 0.025,
    }, scene);
    baluster.parent   = gfNode;
    baluster.position = new BABYLON.Vector3(railX, stepTopY + 0.44, sz);
    baluster.material = nosingMat;
    baluster.checkCollisions = false;
  }

  // Wooden newel post at foot of stairs + sloped wooden handrail (Video 1 00:06-00:07)
  const newelPost = BABYLON.MeshBuilder.CreateBox('libS_newel_post', {
    width: 0.09, height: 1.02, depth: 0.09,
  }, scene);
  newelPost.parent   = gfNode;
  newelPost.position = new BABYLON.Vector3(railX, 0.51, sEntry - 0.04);
  newelPost.material = railWoodMat;
  newelPost.checkCollisions = true;

  const handrail = BABYLON.MeshBuilder.CreateBox('libS_handrail', {
    width: 0.07, height: 0.05, depth: slopeLen + 0.15,
  }, scene);
  handrail.parent     = gfNode;
  handrail.position   = new BABYLON.Vector3(railX, (stepCount * riserH) / 2 + 0.88, sEntry - run / 2);
  handrail.rotation.x = slopeAng;
  handrail.material   = railWoodMat;
  handrail.checkCollisions = false;

  const sUp   = mkTrigger('libSTriggerUp',  sEntry + 0.5, gfNode);
  const sDown = mkTrigger('libSTriggerDown', Z_PART_S + 0.50, sfNode);

  // Both Ground-Floor staircases land inside the enclosed 2F Entrance Landing Box Room facing dead-straight (Yaw = 90°)
  // through the open South ENTRANCE leaf (Z = 22.95..24.08) directly toward the aligned far-East EXIT door!
  const sfBoxSpawn  = new BABYLON.Vector3(-10.88, FLOOR_HEIGHT + 1.55, 23.52);
  const sfBoxTarget = new BABYLON.Vector3( 13.00, FLOOR_HEIGHT + 1.55, 23.52);

  return [
    {
      stairTriggerUp: nUp, stairTriggerDown: nDown,
      upDest:     sfBoxSpawn.clone(),
      upTarget:   sfBoxTarget.clone(),
      downDest:   new BABYLON.Vector3(xCenter, 1.7, 23.40),
      downTarget: new BABYLON.Vector3(xCenter, 1.5, 20.00),
    },
    {
      stairTriggerUp: sUp, stairTriggerDown: sDown,
      upDest:     sfBoxSpawn.clone(),
      upTarget:   sfBoxTarget.clone(),
      downDest:   new BABYLON.Vector3(xCenter, 1.7, 10.65),
      downTarget: new BABYLON.Vector3(xCenter, 1.5, 14.00),
    },
  ];
}
