// worldGridOverlay.js — Draws a coordinate grid overlay with numbers for world editing
export function addWorldGridOverlay(scene, options = {}) {
  // Guard against duplicate overlays if called more than once on the same scene
  if (scene._worldGridOverlayAdded) return;
  scene._worldGridOverlayAdded = true;

  const gridStep = options.gridStep || 2;
  const gridColor = options.gridColor || new BABYLON.Color3(0.7, 0.7, 0.7);
  const textColor = options.textColor || 'yellow';
  const fontSize = options.fontSize || 18;
  const BW = 29.01, BD = 34.66;

  // Snap grid start to clean integer multiples of gridStep
  const xStart = Math.ceil(-BW / 2 / gridStep) * gridStep;  // -14
  const xEnd   = Math.floor( BW / 2 / gridStep) * gridStep; // 14
  const zStart = 0;
  const zEnd   = Math.floor(BD / gridStep) * gridStep;       // 34

  // Draw grid lines (XZ plane)
  for (let xi = xStart; xi <= xEnd; xi += gridStep) {
    const points = [
      new BABYLON.Vector3(xi, 0.01, zStart),
      new BABYLON.Vector3(xi, 0.01, BD)
    ];
    const grid = BABYLON.MeshBuilder.CreateLines('gridX_' + xi, {points}, scene);
    grid.color = gridColor;
  }
  for (let zi = zStart; zi <= zEnd; zi += gridStep) {
    const points = [
      new BABYLON.Vector3(xStart, 0.01, zi),
      new BABYLON.Vector3(xEnd,   0.01, zi)
    ];
    const grid = BABYLON.MeshBuilder.CreateLines('gridZ_' + zi, {points}, scene);
    grid.color = gridColor;
  }

  // Add coordinate labels at each intersection
  const advancedTexture = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI('gridOverlayUI');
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
      const anchor = BABYLON.MeshBuilder.CreateBox('gridLabel_' + xi + '_' + zi, {size: 0.1}, scene);
      anchor.position = new BABYLON.Vector3(xi, 0.1, zi);
      anchor.isPickable = false;
      rect.linkWithMesh(anchor);
      rect.linkOffsetY = -18;
    }
  }
}
