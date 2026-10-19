// worldGridOverlay.js — Draws coordinate grid overlays with numbers for world editing
// Supports both Ground Floor and Second Floor with automatic floor-aware visibility,
// distance-based label culling for maximum performance, and keyboard toggle [ G ].

import { BW, BD_MAX, FLOOR_HEIGHT } from '../layout/anchors.js';

export function addWorldGridOverlay(scene, options = {}) {
  // Guard against duplicate overlays if called more than once on the same scene
  if (scene._worldGridOverlayAdded) return;
  scene._worldGridOverlayAdded = true;

  const player = options.player || null;
  const gridStep = options.gridStep || 2;
  const gridColor = options.gridColor || new BABYLON.Color3(0.85, 0.75, 0.35);
  const textColor = options.textColor || '#ffd97d';
  const fontSize = options.fontSize || 12;

  // Snap grid start and end to clean integer multiples of gridStep covering the full building
  const xStart = Math.ceil(-BW / 2 / gridStep) * gridStep;  // -18
  const xEnd   = Math.floor( BW / 2 / gridStep) * gridStep; // 18
  const zStart = 4;
  const zEnd   = Math.ceil(BD_MAX / gridStep) * gridStep;   // 30

  const advancedTexture = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI('gridOverlayUI');

  const gfMeshes = [];
  const gfLabels = [];
  const sfMeshes = [];
  const sfLabels = [];

  function buildGridForFloor(baseY, targetMeshes, targetLabels, floorSuffix) {
    // Draw grid lines along X
    for (let xi = xStart; xi <= xEnd; xi += gridStep) {
      const points = [
        new BABYLON.Vector3(xi, baseY + 0.02, zStart),
        new BABYLON.Vector3(xi, baseY + 0.02, zEnd)
      ];
      const grid = BABYLON.MeshBuilder.CreateLines(`gridX_${floorSuffix}_${xi}`, { points }, scene);
      grid.color = gridColor;
      grid.alpha = 0.45;
      grid.isPickable = false;
      targetMeshes.push(grid);
    }
    // Draw grid lines along Z
    for (let zi = zStart; zi <= zEnd; zi += gridStep) {
      const points = [
        new BABYLON.Vector3(xStart, baseY + 0.02, zi),
        new BABYLON.Vector3(xEnd,   baseY + 0.02, zi)
      ];
      const grid = BABYLON.MeshBuilder.CreateLines(`gridZ_${floorSuffix}_${zi}`, { points }, scene);
      grid.color = gridColor;
      grid.alpha = 0.45;
      grid.isPickable = false;
      targetMeshes.push(grid);
    }

    // Add coordinate labels at each intersection
    for (let xi = xStart; xi <= xEnd; xi += gridStep) {
      for (let zi = zStart; zi <= zEnd; zi += gridStep) {
        const rect = new BABYLON.GUI.Rectangle();
        rect.width = '52px';
        rect.height = '20px';
        rect.cornerRadius = 3;
        rect.color = 'rgba(255, 217, 125, 0.4)';
        rect.thickness = 1;
        rect.background = 'rgba(10, 12, 20, 0.75)';

        const text = new BABYLON.GUI.TextBlock();
        text.text = `${xi},${zi}`;
        text.color = textColor;
        text.fontSize = fontSize;
        text.fontFamily = 'monospace';
        rect.addControl(text);
        advancedTexture.addControl(rect);

        const anchor = BABYLON.MeshBuilder.CreateBox(`gridLabel_${floorSuffix}_${xi}_${zi}`, { size: 0.05 }, scene);
        anchor.position = new BABYLON.Vector3(xi, baseY + 0.03, zi);
        anchor.isPickable = false;
        targetMeshes.push(anchor);

        rect.linkWithMesh(anchor);
        rect.linkOffsetY = -10;

        targetLabels.push({ rect, anchor, x: xi, z: zi, y: baseY });
      }
    }
  }

  // Build Ground Floor at Y=0 and Second Floor at Y=FLOOR_HEIGHT
  buildGridForFloor(0, gfMeshes, gfLabels, 'gf');
  buildGridForFloor(FLOOR_HEIGHT, sfMeshes, sfLabels, 'sf');

  let gridMasterEnabled = true;

  function updateGridToggle(enabled) {
    gridMasterEnabled = enabled;
    const btn = document.getElementById('toggle-grid-btn');
    if (btn) btn.textContent = gridMasterEnabled ? 'Grid: ON' : 'Grid: OFF';
  }

  const toggleBtn = document.getElementById('toggle-grid-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      updateGridToggle(!gridMasterEnabled);
    });
  }

  // Synchronize visibility and distance-based label culling every frame
  scene.onBeforeRenderObservable.add(() => {
    const gfActive = gridMasterEnabled && Boolean(scene._groundFloor && scene._groundFloor.isEnabled(true));
    const sfActive = gridMasterEnabled && Boolean(scene._secondFloor && scene._secondFloor.isEnabled(true));

    // Get current camera position & forward vector for distance/frustum culling & HUD readout
    const cam = scene.activeCamera;
    const camPos = cam ? cam.position : null;
    const isOnSecondFloor = camPos ? (camPos.y > 3.2) : (scene._onFloor === 1);
    const showGf = gfActive && !isOnSecondFloor;
    const showSf = sfActive && isOnSecondFloor;

    for (let i = 0; i < gfMeshes.length; i++) gfMeshes[i].setEnabled(showGf);
    for (let i = 0; i < sfMeshes.length; i++) sfMeshes[i].setEnabled(showSf);

    let fwdX = 0, fwdZ = 1;
    if (cam && cam.rotation) {
      fwdX = Math.sin(cam.rotation.y);
      fwdZ = Math.cos(cam.rotation.y);
    }

    if (showGf && camPos) {
      for (let i = 0; i < gfLabels.length; i++) {
        const item = gfLabels[i];
        const dx = item.x - camPos.x;
        const dz = item.z - camPos.z;
        const distSq = dx * dx + dz * dz;
        const dot = dx * fwdX + dz * fwdZ;
        item.rect.isVisible = distSq < 196 && dot > 0.5; // only render labels in front of camera within 14m
      }
    } else {
      for (let i = 0; i < gfLabels.length; i++) gfLabels[i].rect.isVisible = false;
    }

    if (showSf && camPos) {
      for (let i = 0; i < sfLabels.length; i++) {
        const item = sfLabels[i];
        const dx = item.x - camPos.x;
        const dz = item.z - camPos.z;
        const distSq = dx * dx + dz * dz;
        const dot = dx * fwdX + dz * fwdZ;
        item.rect.isVisible = distSq < 196 && dot > 0.5;
      }
    } else {
      for (let i = 0; i < sfLabels.length; i++) sfLabels[i].rect.isVisible = false;
    }

    // Update World Architect live coordinate HUD
    if (camPos) {
      const xEl = document.getElementById('arch-x');
      const yEl = document.getElementById('arch-y');
      const zEl = document.getElementById('arch-z');
      const yawEl = document.getElementById('arch-yaw');
      if (xEl) xEl.textContent = camPos.x.toFixed(2);
      if (yEl) yEl.textContent = camPos.y.toFixed(2);
      if (zEl) zEl.textContent = camPos.z.toFixed(2);
      if (yawEl && cam.rotation) {
        const deg = Math.round(((cam.rotation.y * 180 / Math.PI) % 360 + 360) % 360);
        yawEl.textContent = `${deg}°`;
      }
    }
  });

  // [ G ] key toggles world grid overlay on/off
  scene.actionManager = scene.actionManager || new BABYLON.ActionManager(scene);
  scene.actionManager.registerAction(
    new BABYLON.ExecuteCodeAction(
      { trigger: BABYLON.ActionManager.OnKeyUpTrigger, parameter: 'g' },
      () => {
        updateGridToggle(!gridMasterEnabled);
      }
    )
  );

  // Global keyboard listener as fallback
  window.addEventListener('keydown', (e) => {
    if (e.key === 'g' || e.key === 'G') {
      const activeEl = document.activeElement;
      if (activeEl && ['INPUT', 'TEXTAREA'].includes(activeEl.tagName)) return;
      updateGridToggle(!gridMasterEnabled);
    }
  });
}
