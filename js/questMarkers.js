/**
 * questMarkers.js — Boilerplate for RPG quest markers and direction arrow
 *
 * HOW TO ADD A FLOATING ! MARKER
 * ───────────────────────────────
 * Call addExclamation(scene, parent, x, z) to place a yellow ! billboard above a spot.
 * parent = groundFloor or secondFloor TransformNode (auto-hides with the floor).
 * Returns the plane mesh so you can hide it later: marker.isVisible = false
 *
 *   const myMarker = addExclamation(scene, groundFloor, 2.5, 10);
 *
 *
 * HOW TO ADD A FLOOR DIRECTION ARROW
 * ────────────────────────────────────
 * Call addArrow(scene, parent) once per floor. Move and rotate it each frame or on a timer.
 *
 *   const arrow = addArrow(scene, groundFloor);
 *   arrow.position.set(playerX, 0.05, playerZ);
 *   arrow.rotation.y = Math.atan2(targetX - playerX, targetZ - playerZ);
 */

export function addExclamation(scene, parent, x, z) {
  const dt = new BABYLON.DynamicTexture('dt_excl_' + x + '_' + z, { width: 64, height: 64 }, scene, false);
  dt.hasAlpha = true;
  const ctx = dt.getContext();
  ctx.clearRect(0, 0, 64, 64);
  // Dark circle
  ctx.fillStyle = 'rgba(10,10,10,0.72)';
  ctx.beginPath(); ctx.arc(32, 32, 28, 0, Math.PI * 2); ctx.fill();
  // Yellow ring
  ctx.strokeStyle = '#FFD700'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(32, 32, 26, 0, Math.PI * 2); ctx.stroke();
  // Yellow !
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 40px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('!', 32, 33);
  dt.update();

  const mat = new BABYLON.StandardMaterial('mat_excl_' + x + '_' + z, scene);
  mat.diffuseTexture = dt;
  mat.diffuseTexture.hasAlpha = true;
  mat.useAlphaFromDiffuseTexture = true;
  mat.emissiveColor = new BABYLON.Color3(1, 1, 1);
  mat.backFaceCulling = false;
  mat.disableLighting = true;

  const plane = BABYLON.MeshBuilder.CreatePlane('excl_' + x + '_' + z, { width: 0.55, height: 0.55 }, scene);
  plane.parent = parent;
  plane.position = new BABYLON.Vector3(x, 2.65, z);
  plane.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
  plane.isPickable = false;
  plane.material = mat;

  // Pulse animation
  scene.onBeforeRenderObservable.add(() => {
    if (plane.isVisible) {
      const s = 1 + 0.08 * Math.sin(Date.now() / 1000 * 3);
      plane.scaling.setAll(s);
    }
  });

  return plane;
}

export function addArrow(scene, parent) {
  const dt = new BABYLON.DynamicTexture('dt_arrow_' + parent.name, { width: 64, height: 64 }, scene, false);
  dt.hasAlpha = true;
  const ctx = dt.getContext();
  ctx.clearRect(0, 0, 64, 64);
  ctx.fillStyle = '#2ec4b6';
  ctx.beginPath();
  ctx.moveTo(32, 4);
  ctx.lineTo(56, 54);
  ctx.lineTo(32, 42);
  ctx.lineTo(8, 54);
  ctx.closePath();
  ctx.fill();
  dt.update();

  const mat = new BABYLON.StandardMaterial('mat_arrow_' + parent.name, scene);
  mat.diffuseTexture = dt;
  mat.diffuseTexture.hasAlpha = true;
  mat.useAlphaFromDiffuseTexture = true;
  mat.emissiveColor = new BABYLON.Color3(1, 1, 1);
  mat.backFaceCulling = false;
  mat.disableLighting = true;

  const plane = BABYLON.MeshBuilder.CreatePlane('arrow_' + parent.name, { width: 0.85, height: 0.85 }, scene);
  plane.parent = parent;
  plane.rotation.x = Math.PI / 2;
  plane.isPickable = false;
  plane.isVisible = false; // show it when ready: arrow.isVisible = true
  plane.material = mat;

  return plane;
}
