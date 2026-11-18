/**
 * minimap.js — 2D DOM canvas minimap with GF/2F floor tabs
 */

import { BW, WD, ED, BD_MAX, S5, S3, V1X, V3X, WEST_DOOR_Z, WEST_DOOR_W } from './layout/anchors.js';

const DOOR_H_HALF = WEST_DOOR_W / 2;

const W   = 140;
const H   = 140;
const PAD = 12;

const POLY = [
  [-BW / 2,  BD_MAX      ],
  [ BW / 2,  BD_MAX      ],
  [ BW / 2,  BD_MAX - ED ],
  [ V1X,     BD_MAX - ED ],
  [ V1X,     0           ],
  [ V3X,     0           ],
  [ V3X,     BD_MAX - WD ],
  [-BW / 2,  BD_MAX - WD ],
];

export class Minimap {
  constructor(canvas, player, sections, scene) {
    this._canvas   = canvas;
    this._ctx      = canvas.getContext('2d');
    this._player   = player;
    this._sections = sections;
    this._scene    = scene;
    this._floor    = 'gf';

    canvas.width  = W;
    canvas.height = H;

    this._setupTabs();
    this._draw();
    setInterval(() => this._draw(), 500);
  }

  _setupTabs() {
    const gfBtn = document.getElementById('mm-gf');
    const sfBtn = document.getElementById('mm-sf');
    if (!gfBtn || !sfBtn) return;
    gfBtn.addEventListener('click', () => this._setFloor('gf', gfBtn, sfBtn));
    sfBtn.addEventListener('click', () => this._setFloor('sf', sfBtn, gfBtn));
  }

  _setFloor(floor, active, inactive) {
    this._floor = floor;
    active.classList.add('active');
    inactive.classList.remove('active');
    this._draw();
  }

  _toCanvas(worldX, worldZ) {
    const cx = ((worldX + BW / 2) / BW)    * (W - PAD * 2) + PAD;
    const cy = ((BD_MAX - worldZ) / BD_MAX) * (H - PAD * 2) + PAD;
    return { cx, cy };
  }

  _drawBuilding() {
    const ctx = this._ctx;

    ctx.beginPath();
    const [x0, z0] = POLY[0];
    const s = this._toCanvas(x0, z0);
    ctx.moveTo(s.cx, s.cy);
    for (let i = 1; i < POLY.length; i++) {
      const { cx, cy } = this._toCanvas(POLY[i][0], POLY[i][1]);
      ctx.lineTo(cx, cy);
    }
    ctx.closePath();
    ctx.fillStyle   = 'rgba(126,184,255,0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(126,184,255,0.55)';
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    // Door gap on west wall
    const { cx: dx, cy: dy0 } = this._toCanvas(-BW / 2, WEST_DOOR_Z + DOOR_H_HALF);
    const {          cy: dy1 } = this._toCanvas(-BW / 2, WEST_DOOR_Z - DOOR_H_HALF);
    ctx.beginPath();
    ctx.moveTo(dx, dy0);
    ctx.lineTo(dx, dy1);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth   = 2.5;
    ctx.stroke();
  }

  _draw() {
    const ctx = this._ctx;
    ctx.clearRect(0, 0, W, H);

    const onSF = this._scene._onFloor === 1 || (this._player?.position?.y ?? 0) > 3.2;
    const activeFloor = onSF ? 'sf' : 'gf';
    if (activeFloor !== this._floor) {
      this._floor = activeFloor;
      document.getElementById('mm-gf')?.classList.toggle('active', !onSF);
      document.getElementById('mm-sf')?.classList.toggle('active', !!onSF);
    }

    ctx.fillStyle = 'rgba(8,12,28,0.88)';
    ctx.roundRect(0, 0, W, H, 6);
    ctx.fill();

    this._drawBuilding();

    const groundFloor = this._scene._groundFloor;
    for (const s of this._sections) {
      const isGF = s.floorNode === groundFloor;
      if (this._floor === 'gf' ? !isGF : isGF) continue;
      const { cx, cy } = this._toCanvas(s.x, s.z);
      ctx.beginPath();
      ctx.arc(cx, cy, s.visited ? 4 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = s.visited ? '#ffd97d' : 'rgba(200,200,200,0.4)';
      ctx.fill();
      if (!s.visited) {
        ctx.strokeStyle = '#ffd97d';
        ctx.lineWidth   = 1;
        ctx.stroke();
      }
    }

    const pp = this._player.position;
    const { cx: px, cy: py } = this._toCanvas(pp.x, pp.z);
    const rot = this._player.rotation?.y ?? 0;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.fillStyle = '#f5c542';
    ctx.strokeStyle = '#490714';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
