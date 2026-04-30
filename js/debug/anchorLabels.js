/**
 * anchorLabels.js — Debug overlay: floating room labels.
 * Shows each room's name, dimensions, and centre position.
 *
 * Usage:  buildAnchorLabels(scene, groundFloor)
 * Toggle: press [ L ]  — or call scene.getTransformNodeByName('anchorLabelsRoot').setEnabled(false)
 */

import { ROOMS } from '../layout/roomDefs.js';

const LABEL_Y = 2.55;   // float below ceiling
const TW = 256, TH = 128;
const PW = 1.40, PH = 0.70;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y,     x + w, y + r,     r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x,      y + h, x,      y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x,      y,     x + r,  y,          r);
  ctx.closePath();
}

function makeRoomLabel(scene, parent, room) {
  const { id, label, x, z, width, depth } = room;
  const k = id.replace(/[^a-z0-9]/gi, '_');

  const dt = new BABYLON.DynamicTexture('dt_rl_' + k, { width: TW, height: TH }, scene, false);
  dt.hasAlpha = true;
  const ctx = dt.getContext();

  // dark pill background
  ctx.clearRect(0, 0, TW, TH);
  ctx.fillStyle = 'rgba(8,12,24,0.85)';
  roundRect(ctx, 3, 3, TW - 6, TH - 6, 10);
  ctx.fill();

  // yellow left bar
  ctx.fillStyle = '#FFD700';
  ctx.fillRect(3, 3, 6, TH - 6);

  // line 1 — room name
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(label, 16, 8);

  // line 2 — dimensions
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '21px monospace';
  ctx.fillText(`${width.toFixed(2)} × ${depth.toFixed(2)} m`, 16, 44);

  // line 3 — centre position
  ctx.fillStyle = '#AAAAAA';
  ctx.font = '18px monospace';
  ctx.fillText(`@ (${x.toFixed(2)}, ${z.toFixed(2)})`, 16, 80);

  dt.update();

  const mat = new BABYLON.StandardMaterial('mat_rl_' + k, scene);
  mat.diffuseTexture             = dt;
  mat.diffuseTexture.hasAlpha    = true;
  mat.useAlphaFromDiffuseTexture = true;
  mat.emissiveColor              = new BABYLON.Color3(1, 1, 1);
  mat.backFaceCulling            = false;
  mat.disableLighting            = true;

  const plane = BABYLON.MeshBuilder.CreatePlane('rl_' + k, { width: PW, height: PH }, scene);
  plane.parent        = parent;
  plane.position      = new BABYLON.Vector3(x, LABEL_Y, z);
  plane.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
  plane.isPickable    = false;
  plane.material      = mat;
  return plane;
}

export function buildAnchorLabels(scene, floorNode) {
  const root = new BABYLON.TransformNode('anchorLabelsRoot', scene);
  root.parent = floorNode;

  for (const room of ROOMS) {
    makeRoomLabel(scene, root, room);
  }

  // L key toggles all labels
  scene.actionManager = scene.actionManager || new BABYLON.ActionManager(scene);
  scene.actionManager.registerAction(
    new BABYLON.ExecuteCodeAction(
      { trigger: BABYLON.ActionManager.OnKeyUpTrigger, parameter: 'l' },
      () => root.setEnabled(!root.isEnabled())
    )
  );

  return root;
}
