/**
 * anchorLabels.js - Debug overlay: floating room and partition labels.
 * Toggle with [ L ].
 */

import { ROOMS } from '../layout/roomDefs.js';
import {
  X_W_MID, V1X, BD_MAX, Z_PART_S, INTERNET_ROOM_DEPTH,
  WEST_DOOR_Z, WEST_DOOR_W,
} from '../layout/anchors.js';

const LABEL_Y  = 2.55;
const PLABEL_Y = 1.80;

// Room label: 512 x 256 texture, 2.2 x 1.1 m plane
const RW = 512, RH = 256, RPW = 2.2, RPH = 1.1;

// Partition label: 512 x 210 texture, 2.2 x 0.9 m plane
const PXW = 512, PXH = 210, PPW = 2.2, PPH = 0.9;

// -- Partition definitions ---------------------------------------------------
const _iRoomEnd    = Z_PART_S + INTERNET_ROOM_DEPTH;
const _doorCenterZ = WEST_DOOR_Z;
const _northEdge   = _doorCenterZ + WEST_DOOR_W / 2;
const _southEdge   = _doorCenterZ - WEST_DOOR_W / 2;
const _ewLen       = 11.8;
const _ewEnd       = X_W_MID + _ewLen;
const _ypZ         = BD_MAX - 4.8;

const PARTITIONS = [
  {
    id: 'gp_iroom_wall',
    varName: 'gp_iroom_wall',
    label: 'GP: Internet Room Wall',
    x: X_W_MID,
    z: Z_PART_S + INTERNET_ROOM_DEPTH / 2,
    length: INTERNET_ROOM_DEPTH,
    corners: [[X_W_MID, Z_PART_S], [X_W_MID, _iRoomEnd]],
  },
  {
    id: 'gp_south',
    varName: 'glass_partition_south',
    label: 'GP: South Panel',
    x: X_W_MID,
    z: _iRoomEnd + (_southEdge - _iRoomEnd) / 2,
    length: _southEdge - _iRoomEnd,
    corners: [[X_W_MID, _iRoomEnd], [X_W_MID, _southEdge]],
  },
  {
    id: 'gp_north',
    varName: 'glass_partition_north',
    label: 'GP: North Panel',
    x: X_W_MID,
    z: _northEdge + (BD_MAX - _northEdge) / 2,
    length: BD_MAX - _northEdge,
    corners: [[X_W_MID, _northEdge], [X_W_MID, BD_MAX]],
  },
  {
    id: 'gp_ew_wall',
    varName: 'buildGlassPartition (EW)',
    label: 'EW Glass Wall',
    x: (X_W_MID + _ewEnd) / 2,
    z: _iRoomEnd,
    length: _ewLen,
    corners: [[X_W_MID, _iRoomEnd], [_ewEnd, _iRoomEnd]],
  },
  {
    id: 'yellow_partition',
    varName: 'buildYellowPartition',
    label: 'Yellow Partition',
    x: (X_W_MID + V1X) / 2,
    z: _ypZ,
    length: V1X - X_W_MID,
    corners: [[X_W_MID, _ypZ], [V1X, _ypZ]],
  },
];

// ---------------------------------------------------------------------------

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

function coord(v) {
  // format a number with sign, 2dp, padded to 7 chars e.g. " -17.33"
  return (v >= 0 ? ' ' : '') + v.toFixed(2);
}

function makeRoomLabel(scene, parent, room) {
  const { id, varName = id, label, x, z, width, depth } = room;
  const k  = id.replace(/[^a-z0-9]/gi, '_');
  const x1 = x - width / 2;
  const x2 = x + width / 2;
  const z1 = z - depth / 2;
  const z2 = z + depth / 2;

  const dt  = new BABYLON.DynamicTexture('dt_rl_' + k, { width: RW, height: RH }, scene, false);
  dt.hasAlpha = true;
  const ctx = dt.getContext();

  // background
  ctx.clearRect(0, 0, RW, RH);
  ctx.fillStyle = 'rgba(6, 10, 20, 0.92)';
  roundRect(ctx, 4, 4, RW - 8, RH - 8, 14);
  ctx.fill();

  // yellow accent bar
  ctx.fillStyle = '#FFD700';
  ctx.fillRect(4, 4, 8, RH - 8);

  const lx = 24;  // left margin after bar

  // room name
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(label, lx, 10);

  // variable name
  ctx.fillStyle = '#FF9944';
  ctx.font = '18px monospace';
  ctx.fillText(varName, lx, 50);

  // divider
  ctx.strokeStyle = 'rgba(255,215,0,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(lx, 78);
  ctx.lineTo(RW - 12, 78);
  ctx.stroke();

  // dimensions
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '22px monospace';
  ctx.fillText(width.toFixed(2) + ' x ' + depth.toFixed(2) + ' m', lx, 88);

  // centre
  ctx.fillStyle = '#999999';
  ctx.font = '19px monospace';
  ctx.fillText('ctr  x ' + coord(x) + '   z ' + coord(z), lx, 120);

  // SW corner
  ctx.fillStyle = '#88CCFF';
  ctx.font = '19px monospace';
  ctx.fillText(' SW  x ' + coord(x1) + '   z ' + coord(z1), lx, 152);

  // NE corner
  ctx.fillText(' NE  x ' + coord(x2) + '   z ' + coord(z2), lx, 184);

  dt.update();

  const mat = new BABYLON.StandardMaterial('mat_rl_' + k, scene);
  mat.diffuseTexture             = dt;
  mat.diffuseTexture.hasAlpha    = true;
  mat.useAlphaFromDiffuseTexture = true;
  mat.emissiveColor              = new BABYLON.Color3(1, 1, 1);
  mat.backFaceCulling            = false;
  mat.disableLighting            = true;

  const plane = BABYLON.MeshBuilder.CreatePlane('rl_' + k, { width: RPW, height: RPH }, scene);
  plane.parent        = parent;
  plane.position      = new BABYLON.Vector3(x, LABEL_Y, z);
  plane.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
  plane.isPickable    = false;
  plane.material      = mat;
  return plane;
}

function makePartitionLabel(scene, parent, partition) {
  const { id, varName = id, label, x, z, length, corners } = partition;
  const k  = id.replace(/[^a-z0-9]/gi, '_');
  const [c1, c2] = corners;

  const dt  = new BABYLON.DynamicTexture('dt_pl_' + k, { width: PXW, height: PXH }, scene, false);
  dt.hasAlpha = true;
  const ctx = dt.getContext();

  // background
  ctx.clearRect(0, 0, PXW, PXH);
  ctx.fillStyle = 'rgba(6, 20, 10, 0.92)';
  roundRect(ctx, 4, 4, PXW - 8, PXH - 8, 14);
  ctx.fill();

  // green accent bar
  ctx.fillStyle = '#44FF88';
  ctx.fillRect(4, 4, 8, PXH - 8);

  const lx = 24;

  // partition name
  ctx.fillStyle = '#44FF88';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(label, lx, 10);

  // variable name
  ctx.fillStyle = '#AAFFCC';
  ctx.font = '17px monospace';
  ctx.fillText(varName, lx, 48);

  // divider
  ctx.strokeStyle = 'rgba(68,255,136,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(lx, 74);
  ctx.lineTo(PXW - 12, 74);
  ctx.stroke();

  // length
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '21px monospace';
  ctx.fillText('length  ' + length.toFixed(2) + ' m', lx, 84);

  // start corner
  ctx.fillStyle = '#88CCFF';
  ctx.font = '19px monospace';
  ctx.fillText(' from  x ' + coord(c1[0]) + '   z ' + coord(c1[1]), lx, 118);

  // end corner
  ctx.fillText('   to  x ' + coord(c2[0]) + '   z ' + coord(c2[1]), lx, 148);

  dt.update();

  const mat = new BABYLON.StandardMaterial('mat_pl_' + k, scene);
  mat.diffuseTexture             = dt;
  mat.diffuseTexture.hasAlpha    = true;
  mat.useAlphaFromDiffuseTexture = true;
  mat.emissiveColor              = new BABYLON.Color3(1, 1, 1);
  mat.backFaceCulling            = false;
  mat.disableLighting            = true;

  const plane = BABYLON.MeshBuilder.CreatePlane('pl_' + k, { width: PPW, height: PPH }, scene);
  plane.parent        = parent;
  plane.position      = new BABYLON.Vector3(x, PLABEL_Y, z);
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

  for (const partition of PARTITIONS) {
    makePartitionLabel(scene, root, partition);
  }

  // Hidden by default; L key toggles all labels
  root.setEnabled(false);
  scene.actionManager = scene.actionManager || new BABYLON.ActionManager(scene);
  scene.actionManager.registerAction(
    new BABYLON.ExecuteCodeAction(
      { trigger: BABYLON.ActionManager.OnKeyUpTrigger, parameter: 'l' },
      () => root.setEnabled(!root.isEnabled())
    )
  );

  return root;
}
