// worldGridOverlay.js — Draws coordinate grid overlays with numbers for world editing
// Supports both Ground Floor and Second Floor with automatic floor-aware visibility.

export function addWorldGridOverlay(scene, options = {}) {
  // Guard against duplicate overlays if called more than once on the same scene
  if (scene._worldGridOverlayAdded) return;
  scene._worldGridOverlayAdded = true;

  const gridStep = options.gridStep || 2;
  const gridColor = options.gridColor || new BABYLON.Color3(0.7, 0.7, 0.7);
  const textColor = options.textColor || 'yellow';
  const fontSize = options.fontSize || 18;
  const BW = 29.01, BD = 34.66;
  const FLOOR_HEIGHT = 4.0;

  // Snap grid start to clean integer multiples of gridStep
  const xStart = Math.ceil(-BW / 2 / gridStep) * gridStep;  // -14
  const xEnd   = Math.floor( BW / 2 / gridStep) * gridStep; // 14
  const zStart = 0;
  const zEnd   = Math.floor(BD / gridStep) * gridStep;       // 34

  const advancedTexture = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI('gridOverlayUI');

  const gfMeshes = [];
  const gfRects  = [];
  const sfMeshes = [];
  const sfRects  = [];

  function buildGridForFloor(baseY, targetMeshes, targetRects, floorSuffix) {
    // Draw grid lines
    for (let xi = xStart; xi <= xEnd; xi += gridStep) {
      const points = [
        new BABYLON.Vector3(xi, baseY + 0.01, zStart),
        new BABYLON.Vector3(xi, baseY + 0.01, BD)
      ];
      const grid = BABYLON.MeshBuilder.CreateLines(`gridX_${floorSuffix}_${xi}`, { points }, scene);
      grid.color = gridColor;
      grid.isPickable = false;
      targetMeshes.push(grid);
    }
    for (let zi = zStart; zi <= zEnd; zi += gridStep) {
      const points = [
        new BABYLON.Vector3(xStart, baseY + 0.01, zi),
        new BABYLON.Vector3(xEnd,   baseY + 0.01, zi)
      ];
      const grid = BABYLON.MeshBuilder.CreateLines(`gridZ_${floorSuffix}_${zi}`, { points }, scene);
      grid.color = gridColor;
      grid.isPickable = false;
      targetMeshes.push(grid);
    }

    // Add coordinate labels at each intersection
    for (let xi = xStart; xi <= xEnd; xi += gridStep) {
      for (let zi = zStart; zi <= zEnd; zi += gridStep) {
        const rect = new BABYLON.GUI.Rectangle();
        rect.width = '48px';
        rect.height = '24px';
        rect.cornerRadius = 4;
        rect.color = 'black';
        rect.thickness = 0.5;
        rect.background = 'rgba(0,0,0,0.3)';

        const text = new BABYLON.GUI.TextBlock();
        text.text = `${xi},${zi}`;
        text.color = textColor;
        text.fontSize = fontSize;
        rect.addControl(text);
        advancedTexture.addControl(rect);
        targetRects.push(rect);

        const anchor = BABYLON.MeshBuilder.CreateBox(`gridLabel_${floorSuffix}_${xi}_${zi}`, { size: 0.1 }, scene);
        anchor.position = new BABYLON.Vector3(xi, baseY + 0.1, zi);
        anchor.isPickable = false;
        targetMeshes.push(anchor);

        rect.linkWithMesh(anchor);
        rect.linkOffsetY = -18;
      }
    }
  }

  // Build Ground Floor at Y=0 and Second Floor at Y=4.0
  buildGridForFloor(0, gfMeshes, gfRects, 'gf');
  buildGridForFloor(FLOOR_HEIGHT, sfMeshes, sfRects, 'sf');

  let gridMasterEnabled = true;

  // Synchronize visibility with whichever floor is currently active
  scene.onBeforeRenderObservable.add(() => {
    const gfActive = gridMasterEnabled && Boolean(scene._groundFloor && scene._groundFloor.isEnabled(true));
    const sfActive = gridMasterEnabled && Boolean(scene._secondFloor && scene._secondFloor.isEnabled(true));

    for (let i = 0; i < gfMeshes.length; i++) gfMeshes[i].setEnabled(gfActive);
    for (let i = 0; i < gfRects.length; i++) gfRects[i].isVisible = gfActive;

    for (let i = 0; i < sfMeshes.length; i++) sfMeshes[i].setEnabled(sfActive);
    for (let i = 0; i < sfRects.length; i++) sfRects[i].isVisible = sfActive;
  });

  // [ G ] key toggles world grid overlay on/off
  scene.actionManager = scene.actionManager || new BABYLON.ActionManager(scene);
  scene.actionManager.registerAction(
    new BABYLON.ExecuteCodeAction(
      { trigger: BABYLON.ActionManager.OnKeyUpTrigger, parameter: 'g' },
      () => {
        gridMasterEnabled = !gridMasterEnabled;
      }
    )
  );
}
